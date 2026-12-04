// The pages' behaviour: the theme toggle in the header and keyboard scrolling. Plain JS, served as it is: the site has
// no bundle, and everything a page says is in its HTML without this.

// The key the portal and the docs use. The cookie is read first, and a cookie scoped to .codesense.dev is what would
// carry a choice between this site and the portal; here it is set for this host.
const THEME_STORAGE_KEY = 'cs-theme';

/**
 * Flips the page between dark and light, and stores the choice where the head's script reads it.
 */
function toggleTheme()
{
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try
    {
        localStorage.setItem(THEME_STORAGE_KEY, next);
        document.cookie = `${THEME_STORAGE_KEY}=${next}; max-age=31536000; path=/${cookieDomain()}; SameSite=Lax`;
    }
    catch
    {
        // Storage is blocked: the choice lasts for this page
    }
}

/**
 * The cookie's domain attribute. On codesense.dev, or a name under it, the cookie is scoped to the whole domain, so
 * the portal at my.codesense.dev reads it too. Anywhere else, such as codesense.local, it is for the host alone.
 *
 * @returns {string} `; domain=.codesense.dev`, or nothing.
 */
function cookieDomain()
{
    return /(^|\.)codesense\.dev$/.test(location.hostname) ? '; domain=.codesense.dev' : '';
}

/**
 * Gives <body> focus, so Space, PageDown and the arrow keys scroll the page before it has been clicked. <body> is
 * the scroll container under the fixed header (pages-base.css). A link to a heading sets its own starting point, so
 * it is left alone.
 */
function focusBodyForKeyboardScroll()
{
    if (location.hash) return;

    document.body.tabIndex = -1;
    document.body.focus({ preventScroll: true });
}

document.querySelector('.theme-btn')?.addEventListener('click', toggleTheme);

focusBodyForKeyboardScroll();
