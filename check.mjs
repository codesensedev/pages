// Checks the built site in _site/ (run `node build.mjs` first), and exits 1 on the first kind of failure it finds.
//
//     node check.mjs
//
// What it holds the pages to, from the `web-pages` skill: one <h1> a page, a title of at most 60 characters and a
// description of 120 to 160, the prod canonical with its slash, every link on the site resolving to a file, a page's
// text in its HTML and not drawn by script, and a sitemap that lists exactly the pages that are indexed. Run on a CI
// build, the links to the portal and to the product sites are the placeholders the deploy fills, and those are the
// only placeholders a page may hold.

import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTS, productHost } from './src/products.mjs';
import { PORTAL_URL, SITE_URL } from './src/site.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT = join(ROOT, '_site');
const MAX_TITLE = 60;
const MIN_DESCRIPTION = 120;
const MAX_DESCRIPTION = 160;
const MIN_TEXT = 200;

/** The placeholders a CI build writes and the deploy fills: the portal's address and each product's host. */
const PLACEHOLDERS = new Set([PORTAL_URL, ...PRODUCTS.map(productHost)]);

/** @type {Set<string>} */
const failures = new Set();

/**
 * Records a failure.
 *
 * @param {string} page the page's path from the site's root.
 * @param {string} message what is wrong with it.
 */
function fail(page, message)
{
    failures.add(`${page}: ${message}`);
}

/**
 * Lists the HTML files under a folder.
 *
 * @param {string} directory the folder.
 * @returns {Promise<string[]>} the files' absolute paths.
 */
async function htmlFiles(directory)
{
    const files = [];
    for (const entry of await readdir(directory, { withFileTypes: true }))
    {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) files.push(...await htmlFiles(path));
        else if (entry.name.endsWith('.html')) files.push(path);
    }
    return files;
}

/**
 * Whether a file or folder exists.
 *
 * @param {string} path the path.
 * @returns {Promise<boolean>} true when it does.
 */
async function exists(path)
{
    try
    {
        await stat(path);
        return true;
    }
    catch (error)
    {
        if (error.code === 'ENOENT') return false;
        throw error;
    }
}

/**
 * Turns the entities a page writes in an attribute back into text, so its length is the reader's.
 *
 * @param {string} text the attribute's value.
 * @returns {string} the text.
 */
function decode(text)
{
    return text.replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
}

/**
 * The folder address a page file is served at.
 *
 * @param {string} file the file's absolute path.
 * @returns {string} `/` for the home page, `/terms/` for `terms/index.html`, and the file's own name for another.
 */
function addressOf(file)
{
    const path = `/${relative(OUTPUT, file).split('\\').join('/')}`;
    return path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path;
}

/**
 * Whether a link on a page lands on a file of the site.
 *
 * @param {string} page the page's address, for the message.
 * @param {string} link the `href` or `src`.
 * @param {string} html the page's HTML, for in-page anchors.
 * @returns {Promise<void>}
 */
async function checkLink(page, link, html)
{
    // The portal's address on a CI build is the placeholder the deploy fills (PORTAL_URL in site.mjs)
    if (/^(https?:|mailto:)/.test(link) || link.startsWith(PORTAL_URL)) return;

    if (link.startsWith('#'))
    {
        if (!html.includes(`id="${link.slice(1)}"`)) fail(page, `the link ${link} has no element with that id`);
        return;
    }

    if (!link.startsWith('/') || link.startsWith('//'))
    {
        fail(page, `the link ${link} is not written from the site's root`);
        return;
    }

    const path = link.split('#')[0].split('?')[0];
    const target = join(OUTPUT, path.endsWith('/') ? `${path}index.html` : path);
    if (!await exists(target)) fail(page, `the link ${link} resolves to no file`);
}

/**
 * Checks one page.
 *
 * @param {string} file the page's absolute path.
 * @returns {Promise<{ address: string, indexed: boolean }>} where it is served, and whether it is indexed.
 */
async function checkPage(file)
{
    const html = await readFile(file, 'utf8');
    const address = addressOf(file);
    const indexed = !html.includes('<meta name="robots" content="noindex" />');

    const headings = (html.match(/<h1[\s>]/g) ?? []).length;
    if (headings !== 1) fail(address, `has ${headings} <h1>, not one`);

    const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
    if (!title) fail(address, 'has no <title>');
    if (title.length > MAX_TITLE) fail(address, `its title is ${title.length} characters, over ${MAX_TITLE}`);

    if (indexed)
    {
        const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
        if (description.length < MIN_DESCRIPTION || description.length > MAX_DESCRIPTION)
        {
            fail(address, `its description is ${description.length} characters, not ${MIN_DESCRIPTION} to ${MAX_DESCRIPTION}`);
        }

        const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
        if (canonical !== `${SITE_URL}${address}`) fail(address, `its canonical is ${canonical}, not ${SITE_URL}${address}`);
    }

    const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
    const text = main.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (indexed && text.length < MIN_TEXT) fail(address, `has ${text.length} characters of text in its HTML, under ${MIN_TEXT}`);
    if (/<md-html[^>]*\ssrc=/.test(html)) fail(address, 'has an <md-html> that fetches its text, so the text is not in the HTML');
    for (const [placeholder] of html.matchAll(/__[A-Z]+_(?:URL|HOST)__/g))
    {
        if (!PLACEHOLDERS.has(placeholder)) fail(address, `has ${placeholder}, which the deploy does not fill`);
    }

    for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) await checkLink(address, link, html);

    return { address, indexed };
}

const pages = [];
for (const file of await htmlFiles(OUTPUT)) pages.push(await checkPage(file));

const sitemap = await readFile(join(OUTPUT, 'sitemap.xml'), 'utf8');
const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, location]) => location).sort();
const indexed = pages.filter((page) => page.indexed).map((page) => `${SITE_URL}${page.address}`).sort();
if (listed.join('\n') !== indexed.join('\n')) fail('sitemap.xml', `lists ${listed.join(', ')}, and the indexed pages are ${indexed.join(', ')}`);

if (failures.size > 0)
{
    console.error([...failures].join('\n'));
    process.exit(1);
}

console.log(`${pages.length} pages checked`);
