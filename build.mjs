// Builds the site into _site/: the files of www/ as they are, then the pages written from src/ and content/.
//
//     node build.mjs
//
// The pages are not committed. The three legal documents are rendered from markdown here, with the settings the
// portal's <md-html> used (GFM, and no <hr>, since pages-base.css draws the rule on the heading that follows it),
// so their text is in the HTML and a reader needs no script. The canonical is always prod's. The links to the customer
// portal and to the product sites follow the stage: on CI they are placeholders the deploy fills, and a local build
// links the local portal and the local sites (PORTAL_URL in src/site.mjs, productHost in src/products.mjs).

import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { DOCUMENTS, HOME } from './src/documents.mjs';
import { documentMain, homeMain, notFoundMain, renderPage, SITE_URL } from './src/site.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT = join(ROOT, '_site');

/**
 * Renders one markdown document.
 *
 * @param {string} markdown the document, with either kind of line ending.
 * @returns {string} its HTML, without horizontal rules.
 */
function renderMarkdown(markdown)
{
    const html = marked.parse(markdown.replace(/\r\n/g, '\n'), { gfm: true, breaks: false, async: false });
    return html.replace(/<hr\s*\/?>/gi, '');
}

/**
 * Writes a file into _site/, making its folders.
 *
 * @param {string} relativeFile the file's path from the site's root.
 * @param {string} content what it holds.
 * @returns {Promise<void>}
 */
async function writeSiteFile(relativeFile, content)
{
    const file = join(OUTPUT, relativeFile);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content);
}

/**
 * The sitemap of the pages that are indexed, at their prod addresses.
 *
 * @param {readonly string[]} paths the pages' folder addresses.
 * @returns {string} the sitemap's XML.
 */
function renderSitemap(paths)
{
    const entries = paths.map((path) => `    <url><loc>${SITE_URL}${path}</loc></url>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

await rm(OUTPUT, { recursive: true, force: true });
await cp(join(ROOT, 'www'), OUTPUT, { recursive: true });

await writeSiteFile('index.html', renderPage({
    title: HOME.title,
    description: HOME.description,
    path: '/',
    main: homeMain(),
}));

for (const document of DOCUMENTS)
{
    const markdown = await readFile(join(ROOT, 'content', document.file), 'utf8');
    await writeSiteFile(`${document.slug}/index.html`, renderPage({
        title: document.title,
        description: document.description,
        path: `/${document.slug}/`,
        bodyClass: 'page-legal',
        main: documentMain(renderMarkdown(markdown)),
    }));
}

await writeSiteFile('404.html', renderPage({
    title: '404 — Codesense',
    description: 'Page not found — codesense.dev',
    main: notFoundMain(),
}));

await writeSiteFile('sitemap.xml', renderSitemap(['/', ...DOCUMENTS.map((document) => `/${document.slug}/`)]));

console.log(`${1 + DOCUMENTS.length + 1} pages and the sitemap -> ${OUTPUT}`);
