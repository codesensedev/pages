// Counts visits to codesense.dev with OpenPanel, in the portal's OpenPanel project, so the site and the portal are
// counted together (user, 2026-12-04). Every page loads this one file. Plain JS, served as it is.
//
// It sends what the portal sends (`analytics.ts` in the portal), which is what the Privacy Policy describes: the
// page's address without its query or fragment, as a page view of its own. No trackScreenViews, trackOutgoingLinks
// or trackAttributes, each of which would send an address or a link that is not chosen here. No one is identified.
//
// It is a classic script, so its names are wrapped in a function and stay out of the page's global scope.

(function countVisits()
{
    // The one host that is counted. The same files go to the pre site and to prod, and codesense.local serves them
    // too, so the check is made here, in the browser, and nothing is loaded or sent anywhere else.
    const COUNTED_HOST = 'codesense.dev';

    // The client id of the portal's OpenPanel project. It is public by design: it is in the page of every site that
    // uses OpenPanel.
    const OPENPANEL_CLIENT_ID = '7cf05a1c-7796-4018-b0be-5caefe810d54';

    const OPENPANEL_SCRIPT_URL = 'https://openpanel.dev/op1.js';

    /**
     * Defines window.op as OpenPanel's install page does: a queue that holds the calls made before op1.js has
     * loaded, which op1.js then runs.
     */
    function defineQueue()
    {
        if (window.op) return;

        const queue = [];
        window.op = new Proxy(
            function (...args)
            {
                if (args.length) queue.push(args);
            },
            {
                get: (target, name) => name === 'q' ? queue : (...args) =>
                {
                    queue.push([name, ...args]);
                },
                has: (target, name) => name === 'q',
            });
    }

    if (location.hostname !== COUNTED_HOST) return;

    defineQueue();
    window.op('init', { clientId: OPENPANEL_CLIENT_ID });
    window.op('screenView', location.origin + location.pathname);

    const script = document.createElement('script');
    script.src = OPENPANEL_SCRIPT_URL;
    script.async = true;
    document.head.append(script);
})();
