import { DOCUMENTS } from './documents.mjs';
import { PRODUCTS, productHost } from './products.mjs';

/** The address every canonical names: prod's, on every stage, so pre's pages say prod. */
export const SITE_URL = 'https://codesense.dev';

/**
 * The customer portal's address, which follows the stage: `my-pre.codesense.dev` from pre, `my.codesense.dev` from
 * prod. A build on CI writes the placeholder, which the deploy fills for each stage (`.github/set-stage.sh`), so one
 * build goes to both. A local build links the local portal, as `codesense.local` serves `_site/` as it is built.
 */
export const PORTAL_URL = process.env.CI ? '__PORTAL_URL__' : 'https://my-local.codesense.dev';

/**
 * The site's own contact address. It is Codesense's, so it is in the Company column; a product site's footer has its
 * product's `license@` address under Licensing (`licensingLinks` in the portal's `sites.ts`).
 */
const CONTACT_EMAIL = 'support@codesense.dev';
const EXTERNAL = 'target="_blank" rel="noopener noreferrer"';

// The theme and open-in-new icons are Phosphor Icons (https://phosphoricons.com), regular weight: half-circle and
// arrow-up-right (user, 2026-12-04). Copyright (c) 2023 Phosphor Icons, MIT license: https://github.com/phosphor-icons/core/blob/main/LICENSE
const OPEN_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true"><path d="M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z"></path></svg>';
const THEME_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm8,16.37a86.4,86.4,0,0,1,16,3V212.67a86.4,86.4,0,0,1-16,3Zm32,9.26a87.81,87.81,0,0,1,16,10.54V195.83a87.81,87.81,0,0,1-16,10.54ZM40,128a88.11,88.11,0,0,1,80-87.63V215.63A88.11,88.11,0,0,1,40,128Zm160,50.54V77.46a87.82,87.82,0,0,1,0,101.08Z"></path></svg>';

/**
 * Escapes text for an HTML attribute or element.
 *
 * @param {string} text the text.
 * @returns {string} the text with `&`, `<`, `>` and `"` written as entities.
 */
function escapeHtml(text)
{
    return text
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

/**
 * The `<head>` of a page that search engines and link previews read.
 *
 * @param {{ title: string, description: string, path: string }} page the page's own title, description and folder address.
 * @returns {string} the tags that name the page: description, canonical and the Open Graph pair.
 */
function seoTags({ title, description, path })
{
    const url = `${SITE_URL}${path}`;
    return [
        `<meta name="description" content="${escapeHtml(description)}" />`,
        `<link rel="canonical" href="${url}" />`,
        `<meta property="og:title" content="${escapeHtml(title)}" />`,
        `<meta property="og:description" content="${escapeHtml(description)}" />`,
        `<meta property="og:url" content="${url}" />`,
        '<meta property="og:type" content="website" />',
    ].join('\n    ');
}

/**
 * The header: the mark and the name, and the theme button, as the portal's header has them (`wordmark.ts`), with the
 * name in two tones. Its one link is to the customer portal, where a customer manages their licenses, beside the theme
 * button as the footer's Company column has it, and like every link that leaves the site it opens in a new tab. It is a
 * pill with the open-in-new icon, which says so (user, 2026-12-04). On a narrow phone it shows "Portal" (home.css), and
 * its accessible name stays "Customer portal". The home page has no title of its own, so there the name is its `<h1>`.
 *
 * @param {boolean} home whether the page is the home page.
 * @returns {string} the `<nav>` element.
 */
function nav(home)
{
    const word = home ? 'h1' : 'span';

    return `<nav class="nav">
        <div class="nav-inner rl-row rl-nowrap rl-justify-between">
            <a href="/" class="nav-logo">
                <img src="/assets/images/codesense-mark.svg" alt="" class="nav-logo-mark" />
                <${word} class="nav-logo-word" translate="no"><span class="nav-logo-code">Code</span><span class="nav-logo-sense">sense</span></${word}>
            </a>
            <div class="rl-row rl-nowrap rl-gap-l rl-align-center">
                <a href="${PORTAL_URL}" class="nav-portal" aria-label="Customer portal" ${EXTERNAL}><span class="nav-link-long">Customer portal</span><span class="nav-link-short">Portal</span>${OPEN_ICON}</a>
                <button type="button" class="theme-btn" aria-label="Toggle theme" title="Toggle theme">
                    ${THEME_ICON}
                </button>
            </div>
        </div>
    </nav>`;
}

/**
 * The footer of the product sites, with other columns: the products, each at its site on the page's stage
 * (`productHost` in products.mjs), the legal documents and the company: the portal and the contact address.
 *
 * @returns {string} the `<footer>` element.
 */
function footer()
{
    const products = PRODUCTS
        .map((product) => `<a href="https://${productHost(product)}/" ${EXTERNAL}>${product.name}</a>`)
        .join('\n                        ');
    const legal = DOCUMENTS
        .map((document) => `<a href="/${document.slug}/">${document.label}</a>`)
        .join('\n                        ');

    return `<footer>
        <div class="footer-columns">
            <div class="rl-grid rl-grid-fit-m rl-gap-xl">
                <div class="rl-column rl-gap-s">
                    <a href="/" class="footer-logo">
                        <img src="/assets/images/codesense-mark.svg" alt="" class="footer-logo-mark" />
                        <span class="footer-logo-word" translate="no">Codesense</span>
                    </a>
                </div>
                <div class="rl-column rl-gap-s">
                    <span class="footer-heading">Products</span>
                    <div class="rl-column rl-gap-m footer-links">
                        ${products}
                    </div>
                </div>
                <div class="rl-column rl-gap-s">
                    <span class="footer-heading">Legal</span>
                    <div class="rl-column rl-gap-m footer-links">
                        ${legal}
                    </div>
                </div>
                <div class="rl-column rl-gap-s">
                    <span class="footer-heading">Company</span>
                    <div class="rl-column rl-gap-m footer-links">
                        <a href="${PORTAL_URL}" ${EXTERNAL}>Customer portal</a>
                        <a href="mailto:${CONTACT_EMAIL}">Contact us</a>
                    </div>
                </div>
            </div>
        </div>
        <div class="footer-baseline">
            <p class="footer-copy">© 2026 Codesense LLC</p>
        </div>
    </footer>`;
}

/**
 * One page: the head, the header, the page's own `<main>` and the footer.
 *
 * @param {object} page the page.
 * @param {string} page.title the `<title>`.
 * @param {string} page.description the description.
 * @param {string} [page.path] the page's folder address, with its slashes. Absent on a page that is not indexed.
 * @param {string} [page.bodyClass] the class of `<body>`, which the legal pages' rules hang on.
 * @param {string} page.main the page's `<main>` element.
 * @returns {string} the whole document.
 */
export function renderPage({ title, description, path, bodyClass, main })
{
    const tags = path === undefined
        ? `<meta name="robots" content="noindex" />\n    <meta name="description" content="${escapeHtml(description)}" />`
        : seoTags({ title, description, path });
    // A column, so the footer sits at the bottom of a short page (home.css)
    const bodyClasses = bodyClass ? `rl-column ${bodyClass}` : 'rl-column';

    return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
    <meta charset="UTF-8" />
    <script>
        // The theme choice, set before the page paints: the cs-theme cookie, then localStorage, and dark when neither
        // holds one. The cookie is scoped to .codesense.dev, so the portal and this site share it.
        try
        {
            const stored = document.cookie.split('; ').find(c => c.startsWith('cs-theme='))?.split('=')[1] ?? localStorage.getItem('cs-theme');
            if (stored === 'light') document.documentElement.dataset.theme = 'light';
        }
        catch
        {
            // Storage is blocked: the page stays dark
        }

        // The stage the page is served from, on pre and local only, which the header shows after the name
        // (pages-base.css). Pre and prod serve the same files, so the host tells them apart, as on the product sites
        // (stage.ts in the portal). No variables: a classic script's would be the page's globals.
        if (location.hostname.startsWith('pre.')) document.documentElement.dataset.stage = 'pre';
        else if (location.hostname.endsWith('.local')) document.documentElement.dataset.stage = 'local';
    </script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    ${tags}
    <link rel="icon" href="/assets/favicon.ico" />
    <link rel="preload" href="/assets/fonts/Audiowide-Regular.ttf" as="font" type="font/ttf" crossorigin />
    <link rel="stylesheet" href="/assets/css/relayout.css" />
    <link rel="stylesheet" href="/assets/css/pages-base.css" />
    <link rel="stylesheet" href="/assets/css/brand.css" />
    <link rel="stylesheet" href="/assets/css/home.css" />
    <script type="module" src="/assets/js/home.js"></script>
    <script defer src="/assets/js/analytics.js"></script>
</head>
<body class="${bodyClasses}">
    ${nav(path === '/')}

    ${main}

    ${footer()}
</body>
</html>
`;
}

/**
 * One product's card on the home page: its mark and name in one row, its hero's title, the hero's lines as one
 * paragraph, and a link to its site, a pill with the open-in-new icon as the header's link to the portal. The link
 * goes to the site on the page's stage and shows its host, so on pre it reads `pre.lpdf.dev` (`productHost` in
 * products.mjs).
 *
 * @param {import('./products.mjs').Product} product the product.
 * @returns {string} the card's `<article>`.
 */
function productCard(product)
{
    const host = productHost(product);

    return `<article class="doc-card product-card" data-product="${product.slug}">
                        <div class="product-head">
                            <div class="doc-card-icon">
                                <img src="/assets/images/${product.slug}-mark.svg" alt="" class="product-mark" width="32" height="32" />
                            </div>
                            <h2 class="doc-card-title" translate="no">${product.name}</h2>
                        </div>
                        <p class="product-title">${escapeHtml(product.title)}</p>
                        <p class="doc-card-body">${escapeHtml(product.hero.join(' '))}</p>
                        <a href="https://${host}/" class="product-link" ${EXTERNAL}>${host}${OPEN_ICON}</a>
                    </article>`;
}

/**
 * The home page's `<main>`: a card for each product, in one section, with no title above them. The section fills the
 * height between the header and the footer, and the cards sit in its middle (home.css). The container carries the
 * number of cards, which sets how many a row may hold, so the last row never has one card alone (home.css).
 *
 * @returns {string} the `<main>` element.
 */
export function homeMain()
{
    const cards = PRODUCTS.map(productCard).join('\n                ');

    return `<main class="rl-column">
        <section class="section section-hero home-products rl-column rl-justify-center">
            <div class="hero-glow"></div>
            <div class="container" data-cards="${PRODUCTS.length}">
                <div class="rl-row rl-justify-center rl-align-stretch rl-gap-l">
                    ${cards}
                </div>
            </div>
        </section>
    </main>`;
}

/**
 * A legal page's `<main>`. The rendered markdown sits in an element named `md-html`, with no script behind it, so
 * the `.page-legal md-html` rules of pages-base.css apply as they do on the pages that load the component.
 *
 * @param {string} html the rendered document.
 * @returns {string} the `<main>` element.
 */
export function documentMain(html)
{
    return `<main>
        <div class="container rl-column rl-gap-2xl rl-padding-2xl">
            <md-html>${html}</md-html>
        </div>
    </main>`;
}

/**
 * The 404 page's `<main>`. GitHub Pages serves it for every address it cannot find, at the address that was asked
 * for, so everything it loads is written from the site's root.
 *
 * @returns {string} the `<main>` element.
 */
export function notFoundMain()
{
    return `<main>
        <div class="container rl-column rl-gap-l rl-align-center rl-padding-2xl">
            <h1 class="fourohfour">Page not found</h1>
            <a href="/">Home</a>
        </div>
    </main>`;
}
