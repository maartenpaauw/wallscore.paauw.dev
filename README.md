# The Wallscore website

The site for Wallscore, in English and Dutch: plain HTML, one stylesheet and one script. There is no build step and nothing loads from other companies.

| File | What it is |
| --- | --- |
| `index.html`, `nl/index.html` | The home page, with a wall you can play on |
| `support.html`, `nl/support.html` | Help. The settings of the app link here |
| `privacy.html`, `nl/privacy.html` | The privacy policy. The settings of the app link here |
| `assets/style.css` | The look |
| `assets/wallscore.js` | The wall, the phones on the table and the scoring |
| `assets/tile-*.svg`, `assets/icon.svg` | The tiles and the icon, the same drawings as in the app |

## Preview

```sh
python3 -m http.server
```

## Change something

- There are no comments in the code. A better name says it.
- Change the English and the Dutch page together. The header and footer are repeated in every page.
- Use the words of the app. They are in `docs/domain.md` of the app.
- The scoring follows `ScoreDomain` in the app.

## Put it online

GitHub Pages serves the `main` branch as it is. `CNAME` holds the domain.

1. Add a DNS record for `wallscore.paauw.dev`: a `CNAME` to `maartenpaauw.github.io`.
2. In the repository, open Settings, Pages, choose the branch `main`, and turn on Enforce HTTPS.

For another domain, replace `wallscore.paauw.dev` everywhere, including `CNAME`, `robots.txt` and `sitemap.xml`.

## Before it goes live

- [ ] Make sure `wallscore@paauw.dev` receives mail. It is on the support and privacy pages
- [ ] Put the name of the publisher in the privacy policy, as it is in the App Store
- [ ] Read the privacy policy against the app that is released

## When the app is in the App Store

- [ ] Replace "Coming to the App Store" and "Binnenkort in de App Store" with Apple's badge and a link
