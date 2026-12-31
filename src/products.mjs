/**
 * Codesense's products, in the order the home page and the footer list them.
 *
 * A copy, on purpose: the names are the product sites' footers' (`SITES` in
 * codesense/portal/ui/src/sites.ts, and Relayout's own page), the title over a card's text is the title of that
 * site's hero, and the text is the lines under it, line for line, which the card runs together as one paragraph that
 * wraps (user, 2026-12-04). A product's site is the source, so a change there is made here too.
 *
 * @typedef {object} Product
 * @property {string} slug the product's slug, which names its mark in `assets/images/<slug>-mark.svg`.
 * @property {string} name the product's name.
 * @property {string} title its hero's title, which the card shows above the text.
 * @property {readonly string[]} hero the text under its hero's title, one entry for each line the hero shows, each a
 *     sentence with its full stop.
 * @property {boolean} live whether the product is public yet. One that isn't has no card and no footer link.
 */

/** @type {readonly Product[]} */
const ALL_PRODUCTS = [
    {
        slug: 'lpdf',
        name: 'Lpdf',
        title: 'PDF as code',
        hero: ['Render PDF documents from XML or from code.', 'Supports Markdown, data binding, charts and barcodes.', 'Standards built in: PDF/A, PDF/UA, PDF/X and Factur-X / ZUGFeRD.'],
        live: true,
    },
    {
        slug: 'authstack',
        name: 'AuthStack',
        title: 'Auth as config',
        hero: ['Configure your providers and add the web components to your UI.', 'AuthStack handles the redirects, callbacks, token exchange and sessions.', 'Supports OIDC and SAML providers, GitHub, passkeys and magic links.'],
        live: true,
    },
    {
        slug: 'paysignal',
        name: 'PaySignal',
        title: 'Payments as signals',
        hero: ['Configure your payment provider and add the web components to your UI.', 'PaySignal starts checkout and signals your handlers on each purchase, renewal and cancellation.'],
        live: true,
    },
    {
        slug: 'conseal',
        name: 'Conseal',
        title: 'Privacy as design',
        hero: ['Zero-knowledge sync for your web app.', 'Data and files are sealed on the device with a key only the user holds.', 'The server receives and stores ciphertext it can\'t open.'],
        live: true,
    },
    {
        slug: 'relayout',
        name: 'Relayout',
        title: 'Rethink the layout',
        hero: ['Four layouts set the direction: column, row, grid and frame.', 'Utilities adjust the positioning: gap, alignment, padding and size.', 'Extras add the fine touch: colors, fonts and shadows.'],
        live: true,
    },
];

/** The products that are public, which the home page shows a card for and the footer lists. */
export const PRODUCTS = ALL_PRODUCTS.filter((product) => product.live);

/**
 * The host of a product's site, which follows the stage as the portal's address does (`PORTAL_URL` in site.mjs), so
 * a visitor on pre stays on pre (user, 2026-12-04). A build on CI writes a placeholder named for the product,
 * `__LPDF_HOST__` and so on, which the deploy fills with the stage's host: `pre.lpdf.dev` from pre, `lpdf.dev` from prod
 * (`.github/set-stage.sh`, which holds every stage's hosts). A local build links the local site, `lpdf.local`, as
 * `codesense.local` serves `_site/` as it is built.
 *
 * @param {Product} product the product.
 * @returns {string} the host, without a scheme or a slash, which the card shows as it is.
 */
export function productHost(product)
{
    return process.env.CI ? `__${product.slug.toUpperCase()}_HOST__` : `${product.slug}.local`;
}
