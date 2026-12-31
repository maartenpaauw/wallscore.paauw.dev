const COLORS = ["blue", "yellow", "red", "black", "turquoise"];
const PENALTIES = [1, 1, 2, 2, 2, 3, 3];
const BONUS = { row: 2, column: 7, color: 10 };
const LINES = [0, 1, 2, 3, 4];
const RIVAL_START = 24;
const RIVAL_POINTS = [3, 5, 2, 4, 7, 1, 6, 3, 2, 5];
const OPENING = ["0,1", "1,1", "1,2", "2,2", "3,4", "0,2"];

const FINISHED = ["0,0", "0,1", "0,2", "0,3", "0,4", "1,1", "1,2", "1,3", "2,1", "2,2", "3,1", "4,1", "3,3"];

const WORDS = {
  en: {
    space: (row, column, color) => `Row ${row}, column ${column}, ${color}`,
    grab: (color) => `Place a ${color} tile`,
    floor: (points) => `Floor line, minus ${points}`,
    colors: { blue: "blue", yellow: "yellow", red: "red", black: "black", turquoise: "turquoise" },
  },
  nl: {
    space: (row, column, color) => `Rij ${row}, kolom ${column}, ${color}`,
    grab: (color) => `Plaats een tegel: ${color}`,
    floor: (points) => `Vloerlijn, min ${points}`,
    colors: { blue: "blauw", yellow: "geel", red: "rood", black: "zwart", turquoise: "turquoise" },
  },
}[document.documentElement.lang];

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const key = (row, column) => `${row},${column}`;
const place = (space) => space.split(",").map(Number);
const colorAt = (row, column) => COLORS[(column - row + 5) % 5];
const spaces = LINES.flatMap((row) => LINES.map((column) => key(row, column)));

const lines = [
  ...LINES.map((row) => ({ kind: "row", spaces: LINES.map((column) => key(row, column)) })),
  ...LINES.map((column) => ({ kind: "column", spaces: LINES.map((row) => key(row, column)) })),
  ...COLORS.map((color) => ({ kind: "color", spaces: spaces.filter((space) => colorAt(...place(space)) === color) })),
];

function run(wall, [row, column], [down, right]) {
  const reach = (step) => {
    let length = 0;
    while (wall.has(key(row + down * step * (length + 1), column + right * step * (length + 1)))) length += 1;
    return length;
  };
  return 1 + reach(1) + reach(-1);
}

function tilePoints(wall, space) {
  const runs = [run(wall, place(space), [0, 1]), run(wall, place(space), [1, 0])];
  return Math.max(1, runs.filter((length) => length > 1).reduce((sum, length) => sum + length, 0));
}

function count(order) {
  const wall = new Set();
  let score = 0;
  let last = 0;
  for (const space of order) {
    last = tilePoints(wall, space);
    wall.add(space);
    score += last;
  }
  const completed = lines.filter((line) => line.spaces.every((space) => wall.has(space)));
  const extra = completed.reduce((sum, line) => sum + BONUS[line.kind], 0);
  return { wall, score: score + extra, last, completed };
}

function element(tag, properties = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

function restart(node, animation) {
  node.classList.remove(animation);
  void node.offsetWidth;
  node.classList.add(animation);
}

function show(nodes, value) {
  for (const node of nodes) {
    if (node.textContent === String(value)) continue;
    node.textContent = value;
    restart(node, "bump");
  }
}

function wallButton(space, press) {
  const [row, column] = place(space);
  const color = colorAt(row, column);
  const face = element("span", { className: "face" });
  face.dataset.tile = color;
  const button = element("button", { type: "button" }, face);
  button.setAttribute("aria-label", WORDS.space(row + 1, column + 1, WORDS.colors[color]));
  button.addEventListener("click", press);
  return button;
}

function playableWall(phone) {
  const wallElement = phone.querySelector(".wall");
  const scores = phone.querySelectorAll("[data-score]");
  const rival = phone.querySelector("[data-rival]");
  const loose = document.querySelector(".loose");

  let order = [...OPENING];
  let fresh = null;
  let floor = 0;
  let rivalTurns = 0;

  const buttons = new Map(spaces.map((space) => [space, wallButton(space, () => toggle(space))]));
  wallElement.append(...buttons.values());

  const floorButtons = PENALTIES.map((penalty, index) => {
    const button = element("button", { type: "button", textContent: `−${penalty}` });
    button.setAttribute("aria-label", WORDS.floor(penalty));
    button.addEventListener("click", () => {
      floor = index < floor ? index : index + 1;
      render();
    });
    return button;
  });
  phone.querySelector(".spaces").append(...floorButtons);

  const looseTiles = COLORS.map((color) => {
    const button = element("button", { type: "button" });
    button.dataset.tile = color;
    button.setAttribute("aria-label", WORDS.grab(WORDS.colors[color]));
    button.addEventListener("click", () => throwTile(color, button));
    return button;
  });
  loose.append(...looseTiles);

  phone.querySelector(".again").addEventListener("click", () => {
    order = [...OPENING];
    fresh = null;
    floor = 0;
    rivalTurns = 0;
    render();
  });

  function free(color) {
    return spaces.filter((space) => colorAt(...place(space)) === color && !order.includes(space));
  }

  function toggle(space) {
    if (order.includes(space)) {
      order = order.filter((other) => other !== space);
      fresh = null;
    } else {
      order = [...order, space];
      fresh = space;
      rivalTurns += 1;
    }
    render();
  }

  function throwTile(color, source) {
    const best = free(color)
      .map((space) => ({ space, score: count([...order, space]).score }))
      .reduce((one, other) => (other.score > one.score ? other : one));
    const from = source.getBoundingClientRect();
    const to = buttons.get(best.space).getBoundingClientRect();
    if (calm.matches) return toggle(best.space);

    const tile = element("div", { className: "flying" });
    tile.dataset.tile = color;
    Object.assign(tile.style, {
      left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px`,
    });
    document.body.append(tile);
    const start = `translate(${from.left - to.left + (from.width - to.width) / 2}px, ${from.top - to.top + (from.height - to.height) / 2}px)`;
    tile.animate(
      [
        { transform: `${start} scale(${from.width / to.width})` },
        { transform: "translate(0, 0) scale(1) rotate(360deg)" },
      ],
      { duration: 480, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
    ).finished.finally(() => {
      tile.remove();
      if (!order.includes(best.space)) toggle(best.space);
    });
  }

  function outline(line) {
    if (line.kind === "color") return [];
    const first = buttons.get(line.spaces[0]);
    const last = buttons.get(line.spaces[4]);
    const box = element("div", { className: `complete ${line.kind}` },
      element("span", { className: "points bonus", textContent: `+${BONUS[line.kind]}` }));
    const percent = (value, total) => `calc(${(value / total) * 100}% - 7px)`;
    const { offsetWidth: width, offsetHeight: height } = wallElement;
    Object.assign(box.style, {
      left: percent(first.offsetLeft, width),
      top: percent(first.offsetTop, height),
      right: percent(width - last.offsetLeft - last.offsetWidth, width),
      bottom: percent(height - last.offsetTop - last.offsetHeight, height),
    });
    return [box];
  }

  function render() {
    const result = count(order);
    const penalty = PENALTIES.slice(0, floor).reduce((sum, points) => sum + points, 0);
    const turns = LINES.length * RIVAL_POINTS.length;
    const rivalScore = RIVAL_POINTS.concat(RIVAL_POINTS)
      .slice(0, Math.min(rivalTurns, turns))
      .reduce((sum, points) => sum + points, RIVAL_START);

    for (const [space, button] of buttons) {
      const isPlaced = result.wall.has(space);
      button.className = `${isPlaced ? "tile" : "hint"}${space === fresh ? " fresh" : ""}`;
      button.setAttribute("aria-pressed", isPlaced);
      button.querySelector(".points")?.remove();
      if (space === fresh) button.append(element("span", { className: "points", textContent: `+${result.last}` }));
    }
    wallElement.querySelectorAll(".complete").forEach((node) => node.remove());
    wallElement.append(...result.completed.flatMap(outline));
    floorButtons.forEach((button, index) => button.setAttribute("aria-pressed", index < floor));
    looseTiles.forEach((button, index) => { button.disabled = free(COLORS[index]).length === 0; });
    show(scores, Math.max(0, result.score - penalty));
    show([rival], rivalScore);
  }

  render();
}

function miniWall(container) {
  const cells = new Map(spaces.map((space) => [space, element("i")]));
  container.append(...cells.values());
  return {
    place(space, isLanding = false) {
      const cell = cells.get(space);
      cell.dataset.tile = colorAt(...place(space));
      if (isLanding) cell.classList.add("landing");
    },
  };
}

function shuffled(seed) {
  let state = seed;
  const next = () => {
    state = (state * 48271) % 2147483647;
    return state;
  };
  return spaces.map((space) => ({ space, rank: next() }))
    .sort((one, other) => one.rank - other.rank)
    .map(({ space }) => space);
}

function whenVisible(node, action) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    action();
  }, { threshold: 0.45 });
  observer.observe(node);
}

function tableOfPhones(table) {
  const opening = 7;
  const seats = [...table.querySelectorAll(".mini-phone")].map((phone, index) => {
    const wall = miniWall(phone.querySelector(".mini-wall"));
    const order = shuffled(97 + index * 31);
    order.slice(0, opening).forEach((space) => wall.place(space));
    const score = phone.querySelector("b");
    score.textContent = count(order.slice(0, opening)).score;
    return { wall, order, score, placed: opening };
  });

  const turn = (seat) => {
    seat.wall.place(seat.order[seat.placed], true);
    seat.placed += 1;
    show([seat.score], count(seat.order.slice(0, seat.placed)).score);
  };

  whenVisible(table, () => {
    if (calm.matches) return;
    seats.concat(seats).forEach((seat, index) => setTimeout(() => turn(seat), 400 + index * 520));
  });
}

function extraPoints(board) {
  const patterns = {
    row: LINES.map((column) => key(2, column)),
    column: LINES.map((row) => key(row, 2)),
    color: LINES.map((row) => key(row, (row + 4) % 5)),
  };
  const spacesInLine = patterns[board.dataset.line];
  const wall = miniWall(board);
  spacesInLine.forEach((space) => wall.place(space));
  spacesInLine.forEach((space, order) => board.children[spaces.indexOf(space)].style.setProperty("--order", order));
  whenVisible(board, () => spacesInLine.forEach((space) => wall.place(space, true)));
}

function calculator(section) {
  const board = section.querySelector(".wall");
  const track = section.querySelector("#track");
  const wall = new Set(FINISHED);

  const buttons = new Map(spaces.map((space) => {
    const button = wallButton(space, () => {
      if (!wall.delete(space)) wall.add(space);
      render();
    });
    return [space, button];
  }));
  board.append(...buttons.values());
  track.addEventListener("input", render);

  function render() {
    const completed = lines.filter((line) => line.spaces.every((space) => wall.has(space)));
    let total = Math.max(0, Math.trunc(Number(track.value)) || 0);
    for (const kind of Object.keys(BONUS)) {
      const amount = completed.filter((line) => line.kind === kind).length;
      total += amount * BONUS[kind];
      section.querySelector(`[data-count="${kind}"]`).textContent = amount;
    }
    for (const [space, button] of buttons) {
      button.className = wall.has(space) ? "tile" : "hint";
      button.setAttribute("aria-pressed", wall.has(space));
    }
    show([section.querySelector("[data-final]")], total);
  }

  render();
}

function example(board) {
  const wall = miniWall(board);
  board.dataset.tiles.split(" ").forEach((space) => wall.place(space));
  board.children[spaces.indexOf(board.dataset.fresh)].classList.add("fresh");
}

function fillDevice(container, index) {
  const wall = miniWall(container);
  shuffled(11 + index * 17).slice(0, Number(container.dataset.fill)).forEach((space) => wall.place(space));
}

const start = (selector, action) => document.querySelectorAll(selector).forEach(action);

start(".phone", playableWall);
start(".table", tableOfPhones);
start("[data-line]", extraPoints);
start("[data-fill]", fillDevice);
start(".calculator", calculator);
start("[data-tiles]", example);
