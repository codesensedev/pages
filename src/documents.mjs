/**
 * What each page says about itself in search results and link previews. A title is at most 60 characters and a
 * description 120 to 160, which `npm run check` holds the built pages to (`web-pages` skill, *What a page says in
 * search results*).
 */

/** The home page's. */
export const HOME = {
    title: 'Codesense — Developer tools',
    description: 'Codesense makes Lpdf, AuthStack, PaySignal, Conseal and Relayout: developer tools for PDFs, sign-in, payments, zero-knowledge sync and CSS layout in web apps.',
};

/**
 * The legal documents, each written as `content/<file>` and served at `/<slug>/`.
 *
 * @typedef {object} LegalDocument
 * @property {string} slug the page's folder address, and the key the footer links by.
 * @property {string} file the markdown source in `content/`.
 * @property {string} label how the footer names it.
 * @property {string} title the page's `<title>`.
 * @property {string} description the page's description.
 */

/** @type {readonly LegalDocument[]} */
export const DOCUMENTS = [
    {
        slug: 'terms',
        file: 'terms.md',
        label: 'Terms of Service',
        title: 'Terms of Service — Codesense',
        description: 'The terms for using the Codesense account portal and its checkout, and for the purchases you make through them, provided by Codesense LLC.',
    },
    {
        slug: 'privacy',
        file: 'privacy.md',
        label: 'Privacy Policy',
        title: 'Privacy Policy — Codesense',
        description: 'How Codesense LLC collects, uses and protects personal information in its account portal and checkout, on codesense.dev and on its product websites.',
    },
    {
        slug: 'refunds',
        file: 'refunds.md',
        label: 'Refund Policy',
        title: 'Refund Policy — Codesense',
        description: 'When a payment for a Codesense license can be refunded, and how to ask for it. It applies to every Codesense product bought in the portal.',
    },
];
