# NekoSuneProjects donation website

A static, responsive donation page for GitHub Pages or Cloudflare Pages. No npm install, build command, backend, database or API credentials required. The page fetches `docs/donations.json` from the same site, so the wallet list has one source of truth. All scripts are local; a pinned Tailwind CSS 2.2.19 stylesheet is loaded from jsDelivr and local CSS supplies the entire core layout and styling if that CDN is blocked.

## Publish on GitHub Pages

1. Review and merge the `feat/donation-website` branch into `main` (or publish directly from the feature branch for testing).
2. Open [repository Pages settings](https://github.com/NekoSuneProjects/.github/settings/pages).
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` (or the feature branch for testing), then `/docs`, then **Save**.
5. Wait for the Pages deployment; copy the actual site URL shown in Settings. The default project URL is expected to be `https://nekosuneprojects.github.io/.github/`, unless a custom domain or different configuration is in use.

If Pages settings already use a different source, review that setup before changing it. The included `docs/.nojekyll` tells Pages to serve the static files without Jekyll preprocessing.

## Reuse across GitHub READMEs

After confirming the site URL, add this to any repository:

```markdown
[![Support NekoSuneProjects — view donation methods](https://nekosuneprojects.github.io/.github/card.svg)](https://nekosuneprojects.github.io/.github/)
```

Or use a centred card:

```html
<p align="center">
  <a href="https://nekosuneprojects.github.io/.github/">
    <img src="https://nekosuneprojects.github.io/.github/card.svg" width="800" alt="Support NekoSuneProjects — view donation methods">
  </a>
</p>
```

Replace the example URL if Pages shows a different one. The entire card links to the interactive page; embedded GitHub README images cannot run scripts or copy wallet values. The card intentionally contains no addresses, so it never conflicts with the current JSON data. Every wallet address/account is selectable and copyable on the actual web page. GitHub may cache images.

## Cloudflare Pages

Create a Pages project from this repository (or upload the contents of `docs/` as static assets). For Git integration select the desired production branch, no framework, no build command, and output directory `docs`. Use your actual Cloudflare Pages domain instead of the GitHub example when embedding the card.

## Edit donation methods

Edit `docs/donations.json` and commit to the publishing branch. Each method has:

- `name`, `symbol`, `value`: displayed currency and exact copyable account/address.
- `icon`, `color`: text symbol and six-digit accent colour.
- `type`: `address`, `account`, or `handle`.
- `network`: confirmed network name or `null` if not confirmed.

The Solana address is included as provided. BAT is marked Ethereum and ZBD as Bitcoin Lightning based on the supplied descriptions. USDC, USDT and BNB networks are not specified; confirm those before making or accepting donations. Other unspecified networks remain `null`. Data was provided by the project owner; wallet ownership and network compatibility have not been independently verified.

The JSON is public. Never put private keys, seed phrases or secrets in it.

## Preview locally

From the repository root, run `python -m http.server 8000 --directory docs` and visit `http://localhost:8000`. Do not double-click index.html: browser restrictions can prevent fetching JSON over file://. GitHub Pages uses HTTPS, which supports the clipboard API; the page also includes a fallback and manual selection.

## Verification checklist

- All 14 currency entries load.
- Search Solana, BTC, and an unmatched query; clear the search.
- Copy each wallet and compare it against the JSON, including the case-sensitive Solana address.
- Check USDC, USDT and BNB display an unconfirmed-network notice.
- Check the sponsor links, resize to mobile width, and check there is no horizontal overflow.
- Confirm the embedded SVG opens the correct donation page.

No wallet connection or transaction initiation is implemented.
