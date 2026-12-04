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
 * @property {string} url the address of its home page, with its slash.
 * @property {string} host the address as the card shows it.
 * @property {boolean} live whether the product is public yet. One that isn't has no card and no footer link.
 */

/** @type {readonly Product[]} */
const ALL_PRODUCTS = [
    {
        slug: 'lpdf',
        name: 'Lpdf',
        title: 'PDF as code',
        hero: ['Render PDF documents from XML or from code.', 'Supports Markdown, data binding, charts and barcodes.', 'Standards built in: PDF/A, PDF/UA, PDF/X and Factur-X / ZUGFeRD.'],
        url: 'https://lpdf.io/',
        host: 'lpdf.io',
        live: true,
    },
    {
        slug: 'authstack',
        name: 'AuthStack',
        title: 'Auth as config',
        hero: ['Configure your providers, and sign-in is ready.', 'AuthStack handles the redirects, callbacks, token exchange and sessions.', 'Supports any OIDC or SAML provider, GitHub, passkeys and magic links.'],
        url: 'https://authstack.id/',
        host: 'authstack.id',
        live: false,
    },
    {
        slug: 'paysignal',
        name: 'PaySignal',
        title: 'Payments as signals',
        hero: ['Verify the provider\'s webhook and handle one of seven neutral signals.', 'PaySignal makes the calls back to the provider too.'],
        url: 'https://paysignal.dev/',
        host: 'paysignal.dev',
        live: false,
    },
    {
        slug: 'conseal',
        name: 'Conseal',
        title: 'Privacy as design',
        hero: ['Zero-knowledge sync for your web app.', 'Data and files are sealed on the device with a key only the user holds.', 'The server receives and stores ciphertext it can\'t open.'],
        url: 'https://conseal.dev/',
        host: 'conseal.dev',
        live: true,
    },
    {
        slug: 'relayout',
        name: 'Relayout',
        title: 'Rethink the layout',
        hero: ['Four layouts set the direction: column, row, grid and frame.', 'Utilities adjust the positioning: gap, alignment, padding and size.', 'Extras add the fine touch: colors, fonts and shadows.'],
        url: 'https://relayout.net/',
        host: 'relayout.net',
        live: true,
    },
];

/** The products that are public, which the home page shows a card for and the footer lists. */
export const PRODUCTS = ALL_PRODUCTS.filter((product) => product.live);
