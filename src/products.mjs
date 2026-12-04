/**
 * Codesense's products, in the order the home page and the footer list them.
 *
 * A copy, on purpose: the names are the product sites' footers' (`SITES` in
 * codesense/portal/ui/src/sites.ts, and Relayout's own page), and the lines of a card are the text under the
 * title of that site's hero, broken where the hero breaks it. A product's site is the source, so a change there is
 * made here too.
 *
 * @typedef {object} Product
 * @property {string} slug the product's slug, which names its mark in `assets/images/<slug>-mark.svg`.
 * @property {string} name the product's name.
 * @property {readonly string[]} hero the text under its hero's title, one entry for each line the hero shows.
 * @property {string} url the address of its home page, with its slash.
 * @property {string} host the address as the card shows it.
 * @property {boolean} live whether the product is public yet. One that isn't has no card and no footer link.
 */

/** @type {readonly Product[]} */
const ALL_PRODUCTS = [
    {
        slug: 'lpdf',
        name: 'Lpdf',
        hero: ['Render PDF documents from XML or from code', 'With data binding, PDF/A, PDF/UA, PDF/X and Factur-X / ZUGFeRD'],
        url: 'https://lpdf.io/',
        host: 'lpdf.io',
        live: true,
    },
    {
        slug: 'authstack',
        name: 'AuthStack',
        hero: ['Configure your providers and add the web components to your UI.', 'AuthStack handles the redirects, callbacks, token exchange and sessions.'],
        url: 'https://authstack.id/',
        host: 'authstack.id',
        live: false,
    },
    {
        slug: 'paysignal',
        name: 'PaySignal',
        hero: ['Configure your payment provider and add the web components to your UI.', 'PaySignal starts checkout and signals your handlers on each purchase, renewal and cancellation.'],
        url: 'https://paysignal.dev/',
        host: 'paysignal.dev',
        live: false,
    },
    {
        slug: 'conseal',
        name: 'Conseal',
        hero: ['Zero-knowledge sync for your web app.', 'Data is sealed on the device with a key only the user holds.', 'The server stores ciphertext it can\'t open.'],
        url: 'https://conseal.dev/',
        host: 'conseal.dev',
        live: true,
    },
    {
        slug: 'relayout',
        name: 'Relayout',
        hero: ['Four layouts set the direction. Utilities adjust the positioning. Optional extras add the fine touch.'],
        url: 'https://relayout.net/',
        host: 'relayout.net',
        live: true,
    },
];

/** The products that are public, which the home page shows a card for and the footer lists. */
export const PRODUCTS = ALL_PRODUCTS.filter((product) => product.live);
