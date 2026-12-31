# The Wallscore website

The site for Wallscore, in English and Dutch: plain HTML, one stylesheet and one script. There is no build step and nothing loads from other companies.

| File | What it is |
| --- | --- |
| `index.html`, `nl/index.html` | The home page, with a wall you can play on |
| `scoring.html`, `nl/puntentelling.html` | How the scoring works, with a calculator for the final score |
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

1. Make the repository public, and `main` the default branch.
2. Add a DNS record for `wallscore.paauw.dev`: a `CNAME` to `maartenpaauw.github.io`.
3. In the repository, open Settings, Pages, and choose the branch `main`. Turn on Enforce HTTPS when GitHub allows it. A `.dev` address only opens with HTTPS, so the site appears once the certificate is ready.

For another domain, replace `wallscore.paauw.dev` everywhere, including `CNAME`, `robots.txt` and `sitemap.xml`.

## Before it goes live

- [ ] Read the privacy policy against the app that is released

## To be found

- Every page has its own title, description, canonical address, translation links and structured data. A new page also goes in `sitemap.xml`.
- All text is in the HTML, because most crawlers of AI assistants do not run scripts.
- There is no `llms.txt`. Google ignores it and studies find no effect on citations.
- The name of the board game is used only to say what the app is for, in the text, titles and descriptions, next to the word independent. Never in the name, the logo or the address. It is a trademark of its publisher.
- `googleacae2b15571371c9.html` proves to Google Search Console who owns the site. Keep it.
- [ ] Add the site to Bing Webmaster Tools and submit `sitemap.xml`

## When the app is in the App Store

- [ ] Add `<meta name="apple-itunes-app" content="app-id=…">` to every page, and `downloadUrl` and `offers` to the structured data of the home pages
- [ ] Every page has the same button, `<span class="store">`. Replace all of them at once with a link: `perl -pi -e 's|<span class="store">[^<]*</span>|<a class="store" href="LINK">Download on the App Store</a>|g' *.html`, and the same with `Download in de App Store` for `nl/*.html`
- [ ] Check that the price in the section with the id `price`, on every page, is the price set in App Store Connect
