#!/usr/bin/env bash
#
# Points a built site at one stage: pre (pre.codesense.dev) or prod (codesense.dev).
#
# One build goes to pre and then to prod, so what was looked at on pre is what ships. Its canonical addresses and
# the sitemap name codesense.dev on both. Its links to the customer portal are a placeholder, __PORTAL_URL__ (PORTAL_URL
# in src/site.mjs), and its links to the product sites one for each product's host, __LPDF_HOST__ and so on
# (productHost in src/products.mjs). This fills them with the stage's portal and sites, so a visitor on pre stays on
# pre:
#
#   pre    the portal at my-pre.codesense.dev and the sites at pre.lpdf.dev, pre.authstack.id, pre.paysignal.dev,
#          pre.conseal.dev and pre.relayout.net. Beside the pages, a CNAME of pre.codesense.dev, which GitHub Pages
#          reads from the gh-pages branch of codesensedev/pages-pre, and a robots.txt that disallows everything, so
#          pre stays out of search results.
#   prod   the portal at my.codesense.dev and the sites at lpdf.dev, authstack.id, paysignal.dev, conseal.dev and
#          relayout.net. No CNAME: the custom domain of codesense.dev is set in the Pages settings of
#          codesensedev/pages, which a workflow deploy reads in place of a file. Its robots.txt (www/robots.txt)
#          allows everything and names the sitemap; a prod robots.txt that disallows everything fails here.
#
# Then it checks what it wrote, so a stage never ships with a placeholder left in, another stage's host or
# robots.txt.
#
# Usage: set-stage.sh <site-dir> pre|prod
set -euo pipefail

site=${1:?usage: set-stage.sh <site-dir> pre|prod}
stage=${2:?usage: set-stage.sh <site-dir> pre|prod}

if [ ! -f "$site/index.html" ]; then
    echo "::error::$site/index.html is missing: build the site first (npm run build)"
    exit 1
fi

# Each product's site on each stage, by the name its placeholder carries. A product the pages don't show yet has no
# placeholder to fill.
pre_hosts=(
    LPDF=pre.lpdf.dev
    AUTHSTACK=pre.authstack.id
    PAYSIGNAL=pre.paysignal.dev
    CONSEAL=pre.conseal.dev
    RELAYOUT=pre.relayout.net
)
prod_hosts=(
    LPDF=lpdf.dev
    AUTHSTACK=authstack.id
    PAYSIGNAL=paysignal.dev
    CONSEAL=conseal.dev
    RELAYOUT=relayout.net
)

case "$stage" in
    pre)
        portal=https://my-pre.codesense.dev
        hosts=("${pre_hosts[@]}")
        echo "pre.codesense.dev" > "$site/CNAME"
        printf 'User-agent: *\nDisallow: /\n' > "$site/robots.txt"
        ;;
    prod)
        # Beside the pages, the site as built is prod's: nothing to write there, only to check
        portal=https://my.codesense.dev
        hosts=("${prod_hosts[@]}")
        ;;
    *)
        echo "::error::unknown stage '$stage': expected pre or prod"
        exit 1
        ;;
esac

fills=(-e "s|__PORTAL_URL__|$portal|g")
for entry in "${hosts[@]}"; do
    fills+=(-e "s|__${entry%%=*}_HOST__|${entry#*=}|g")
done
find "$site" -name '*.html' -exec sed -i "${fills[@]}" {} +

# Text files only (-I skips binaries), here and below
left=$(grep -rIl -E '__[A-Z]+_(URL|HOST)__' "$site" || true)
if [ -n "$left" ]; then
    echo "::error::a placeholder is still in:"
    echo "$left"
    exit 1
fi
if grep -rIq 'my-local\.codesense\.dev' "$site"; then
    echo "::error::the site links the local portal, my-local.codesense.dev: it was built outside CI (PORTAL_URL in src/site.mjs)"
    exit 1
fi
local_sites=$(grep -rIl --include='*.html' -E 'https?://[a-z-]+\.local/' "$site" || true)
if [ -n "$local_sites" ]; then
    echo "::error::the site links a local site, such as lpdf.local: it was built outside CI (productHost in src/products.mjs), in:"
    echo "$local_sites"
    exit 1
fi
if ! grep -q "href=\"$portal\"" "$site/index.html"; then
    echo "::error file=$site/index.html::the home page does not link the $stage portal, $portal"
    exit 1
fi

if [ "$stage" = pre ]; then
    if [ "$(tr -d '[:space:]' < "$site/CNAME")" != "pre.codesense.dev" ]; then
        echo "::error file=$site/CNAME::CNAME is not pre.codesense.dev"
        exit 1
    fi
    if ! grep -qx 'Disallow: /' "$site/robots.txt"; then
        echo "::error file=$site/robots.txt::pre's robots.txt does not disallow everything"
        exit 1
    fi
else
    if [ -e "$site/CNAME" ]; then
        echo "::error file=$site/CNAME::prod has a CNAME: codesense.dev is set in the repository's Pages settings, and a file here would only be a second place to say it"
        exit 1
    fi
    if [ -f "$site/robots.txt" ] && grep -qx 'Disallow: /' "$site/robots.txt"; then
        echo "::error file=$site/robots.txt::prod's robots.txt disallows everything"
        exit 1
    fi
    # No page, sitemap or script of prod may name a pre host: pre.codesense.dev, which the pattern finds in
    # my-pre.codesense.dev too, and the product sites' pre hosts
    pre_only='pre\.codesense\.dev'
    for entry in "${pre_hosts[@]}"; do
        host=${entry#*=}
        if [[ $host == pre.* ]]; then pre_only+="|${host//./\\.}"; fi
    done
    refs=$(grep -rIl -E "$pre_only" "$site" || true)
    if [ -n "$refs" ]; then
        echo "::error::prod refers to a pre host ($pre_only) in:"
        echo "$refs"
        exit 1
    fi
fi

echo "Set $site to $stage, the portal at $portal and the product sites at ${hosts[*]#*=}"
