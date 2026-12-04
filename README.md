# Signal — IP address lookup

A small, static GitHub Pages site that shows a visitor's public IP address and
the approximate network details returned by [ipinfo.io](https://ipinfo.io/).
If that service is unavailable, [ipify](https://www.ipify.org/) is used as an
IP-only fallback.

The page makes a lookup when opened and again when **Refresh** is selected. The
lookup provider receives the visitor's public IP to return these details. This
repository does not store lookup results.

## Run locally

Open `site/index.html` in a browser, or serve the `site/` directory with any
static file server. The page uses no build step or third-party JavaScript.

## Deploy

The `Deploy GitHub Pages` workflow publishes `site/` on pushes to `main` and
supports manual runs from the Actions tab.
