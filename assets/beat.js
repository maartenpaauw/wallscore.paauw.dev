const COLORS = ["blue", "yellow", "red", "black", "turquoise"];
const LONGEST_NAME = 20;
const SHAPE = /^1\.([cg])\.([0-5]{25})(?:\.(.*))?$/s;
const INVISIBLE = /[\p{Cc}\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu;

const challenger = document.querySelector(".challenger");
const trophy = document.querySelector(".trophy");
const loot = document.querySelector(".loot");
const share = document.querySelector(".share");
const translations = document.querySelectorAll("a[hreflang]");

function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return "";
  }
}

const printedColor = (index) => ((index % 5) - Math.floor(index / 5) + 5) % 5 + 1;

function readChallenge(fragment) {
  const [, kind, digits, name = ""] = fragment.match(SHAPE) ?? [];
  if (!digits) return { name: "", tiles: [] };
  const tiles = [...digits].map(Number);
  const isPossible = kind === "g" || tiles.every((tile, index) => tile === 0 || tile === printedColor(index));
  if (!isPossible) return { name: "", tiles: [] };
  const readable = decode(name).replace(INVISIBLE, "").trim();
  return { name: [...readable].slice(0, LONGEST_NAME).join(""), tiles };
}

function drawTile(tile, index) {
  const space = document.createElement("i");
  if (tile) space.dataset.tile = COLORS[tile - 1];
  space.style.setProperty("--order", index);
  return space;
}

function showChallenge() {
  const { name, tiles } = readChallenge(location.hash.slice(1));
  const hasWall = tiles.some(Boolean);
  challenger.hidden = !name;
  challenger.firstElementChild.textContent = name;
  trophy.hidden = !hasWall;
  loot.hidden = hasWall;
  trophy.replaceChildren(...tiles.map(drawTile));
  for (const link of translations) link.hash = location.hash;
  if (tiles.length) document.querySelector("link[rel=canonical]")?.remove();
}

async function sharePage() {
  try {
    await navigator.share({ url: location.href });
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  }
}

share.hidden = !navigator.share;
share.addEventListener("click", sharePage);
addEventListener("hashchange", showChallenge);
showChallenge();
