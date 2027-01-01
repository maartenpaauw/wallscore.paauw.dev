const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = "https://wallscore.paauw.dev";
const HIGHEST_SCORE = 240;
const COLORS = ["yellow", "red", "black", "turquoise"];

const LANGUAGES = {
  en: {
    locale: "en_US",
    other: "nl",
    home: "/",
    support: "support.html",
    folder: "/beat/",
    challenge: "Beat me",
    points: (score) => (score === 1 ? "1 point" : `${score} points`),
    lead: "Play with the real tiles. Wallscore keeps the score.",
    wall: "The wall",
    share: "Share",
    overviewTitle: "Beat me: challenge somebody with your score | Wallscore",
    overviewDescription: "Share your final score and your wall, and see who beats you. Wallscore is an independent score keeper for the board game Azul on iPhone and iPad.",
    skip: "Skip to the content",
    brand: "Wallscore, home",
    menu: "Main",
    links: [["/scoring.html", "Scoring"], ["/support.html", "Support"]],
    translation: "Nederlands",
  },
  nl: {
    locale: "nl_NL",
    other: "en",
    home: "/nl/",
    support: "nl/support.html",
    folder: "/nl/versla/",
    challenge: "Versla mij",
    points: (score) => (score === 1 ? "1 punt" : `${score} punten`),
    lead: "Speel met de echte tegels. Wallscore telt de punten.",
    wall: "De muur",
    share: "Deel",
    overviewTitle: "Versla mij: daag iemand uit met je score | Wallscore",
    overviewDescription: "Deel je eindscore en je muur, en kijk wie jou verslaat. Wallscore is een onafhankelijke scoreteller voor het bordspel Azul op iPhone en iPad.",
    skip: "Naar de inhoud",
    brand: "Wallscore, startpagina",
    menu: "Hoofdmenu",
    links: [["/nl/puntentelling.html", "Puntentelling"], ["/nl/support.html", "Hulp"]],
    translation: "English",
  },
};

const OVERVIEW = null;
const scores = [OVERVIEW, ...Array.from({ length: HIGHEST_SCORE + 1 }, (_, score) => score)];

const address = (language, score) => LANGUAGES[language].folder + (score === OVERVIEW ? "" : `${score}/`);
const image = (language, score) => `/assets/beat/${language}/${score === OVERVIEW ? "index" : score}.png`;
const tile = (color) => `<i data-tile="${color}"></i>`;
const colorsFrom = (start, count) => Array.from({ length: count }, (_, index) => COLORS[(start + index) % COLORS.length]);

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function sharedEnding(language, score) {
  const { home, support, other } = LANGUAGES[language];
  const page = fs.readFileSync(path.join(ROOT, support), "utf8");
  const offer = page.slice(page.indexOf('<section class="offer"'), page.indexOf("</main>"));
  const footer = page.slice(page.indexOf("<footer"), page.indexOf("</footer>") + "</footer>".length);
  const store = offer.match(/<(span|a) class="store".*?<\/\1>/)[0];
  const absolute = footer
    .replaceAll(' aria-current="page"', "")
    .replace(/href="(?!https:)([^"]+)"( lang="[^"]+")?/g, (_, target, translated) =>
      translated
        ? `href="${address(other, score)}"${translated}`
        : `href="${new URL(target, SITE + home).pathname.replace(/index\.html$/, "")}"`
    );
  return { offer, store, footer: absolute };
}

function html(language, score) {
  const words = LANGUAGES[language];
  const { offer, store, footer } = sharedEnding(language, score);
  const isOverview = score === OVERVIEW;
  const challenge = `${words.challenge}.`;
  const title = isOverview ? words.overviewTitle : `${words.points(score)}. ${challenge}`;
  const description = isOverview ? words.overviewDescription : words.lead;
  const alternate = (hreflang, target) => `<link rel="alternate" hreflang="${hreflang}" href="${SITE}${address(target, OVERVIEW)}">\n`;
  const canonical = `<link rel="canonical" href="${SITE}${words.folder}">\n`;
  const indexing = isOverview
    ? canonical + alternate("en", "en") + alternate("nl", "nl") + alternate("x-default", "en")
    : `<meta name="robots" content="noindex, follow">\n`;
  return `<!DOCTYPE html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Wallscore">
<meta property="og:title" content="${isOverview ? challenge : title}">
<meta property="og:description" content="${words.lead}">
<meta property="og:url" content="${SITE}${address(language, score)}">
<meta property="og:image" content="${SITE}${image(language, score)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${isOverview ? challenge : title}">
<meta property="og:locale" content="${words.locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2a5596">
${indexing}<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/rubik.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/beat.js" defer></script>
<script src="/assets/footer.js" defer></script>
</head>
<body class="beat">
<a class="skip" href="#main">${words.skip}</a>
<header class="top">
  <a class="brand" href="${words.home}" aria-label="${words.brand}"><img src="/assets/icon.svg" width="40" height="40" alt="">Wallscore</a>
  <nav aria-label="${words.menu}">
${words.links.map(([target, name]) => `    <a href="${target}">${name}</a>`).join("\n")}
    <a href="${address(words.other, score)}" lang="${words.other}" hreflang="${words.other}">${words.translation}</a>
  </nav>
</header>
<main id="main">
<section class="hero">
  <div class="wrap">
    <div class="pitch">
      <p class="challenger" hidden><bdi></bdi></p>
      <h1>${isOverview ? "" : `${words.points(score)}.<br>`}${challenge}</h1>
      <p class="lead">${words.lead}</p>
      <div class="actions">
        ${store}
        <button type="button" class="share" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M6.5 11H5v9.5h14V11h-1.5"/></svg>${words.share}</button>
      </div>
    </div>
    <div class="loot" aria-hidden="true">${colorsFrom(score ?? 0, 9).map(tile).join("")}</div>
    <div class="trophy" role="img" aria-label="${words.wall}" hidden></div>
  </div>
</section>

${offer}</main>
${footer}
</body>
</html>
`;
}

function poster(language, score) {
  const words = LANGUAGES[language];
  const side = (name, start) => `<div class="${name}">${colorsFrom(start, 6).map(tile).join("")}</div>`;
  const start = score ?? 0;
  return `<link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/tools/poster.css">
${side("left", start)}<div class="middle">${score === OVERVIEW ? `<b>${words.challenge}</b>` : `<b class="score">${score}</b><p>${words.challenge}</p>`}<small>Wallscore</small></div>${side("right", start + 2)}`;
}

function writePages() {
  for (const language of Object.keys(LANGUAGES))
    for (const score of scores) write(path.join(ROOT, address(language, score), "index.html"), html(language, score));
}

async function writePosters(chosen) {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.route("http://site.test/**", (route) => {
    const { pathname } = new URL(route.request().url());
    return pathname === "/" ? route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><body>" }) : route.fulfill({ path: path.join(ROOT, pathname) });
  });
  await page.goto("http://site.test/");
  for (const language of Object.keys(LANGUAGES))
    for (const score of chosen) {
      await page.setContent(`<!DOCTYPE html><html lang="${language}"><body>${poster(language, score)}</body></html>`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const file = path.join(ROOT, image(language, score));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await page.screenshot({ path: file });
    }
  await browser.close();
}

const [, , command, ...chosen] = process.argv;
if (command === "posters") writePosters(chosen.length ? chosen.map(Number) : scores);
else writePages();
