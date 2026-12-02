/* Tile rendering for Maze Maker: draws a square-grid maze (square or heart)
   from image tiles instead of lines, the way a 2D game draws a map.

   A tileset is a folder of images:

   - five path tiles, drawn from above so they can be rotated. Each one shows
     the ground with a path leaving through some of its sides:
       end       north
       straight  north and south
       corner    north and east
       tee       north, east and south
       cross     all four sides
     Every cell has a 4-bit mask of its open sides (N=1, E=2, S=4, W=8); the
     16 masks are these five tiles turned by quarter turns.
   - upright sprites that are never rotated: the characters ("hero-<id>",
     one of them walks the maze), the things to find ("goal-<id>", one of
     them waits in the last cell), the ones listed in `walls` (scattered
     along the walls, on the grid corners and the middle of each wall) and
     in `deadEnds` (left in some dead ends).

   To make a new theme, copy a folder, redraw the images (SVG or PNG, square,
   same names) and add an entry here and a look with `tiles: "<id>"` in
   maze.js. */

const TILESETS = {
  christmas: {
    dir: "img/tiles/christmas/",
    ext: ".svg",
    ground: "#2f6149", // shows around the maze; matches the ground of the tiles
    walls: ["tree1", "tree1", "tree2", "mound"], // repeated names are picked more often
    wallSize: 0.62, // sprite size, in cells
    // left in some dead ends; the page lets you choose which ones are used
    deadEnds: [
      { id: "gift", label: "Gift" },
      { id: "snowman", label: "Snowman" },
      { id: "candy", label: "Candy cane" },
      { id: "gingerbread", label: "Gingerbread" },
      { id: "bell", label: "Bell" },
      { id: "star", label: "Star" },
      { id: "lantern", label: "Lantern" },
      { id: "stocking", label: "Stocking" },
      { id: "wreath", label: "Wreath" },
      { id: "bauble", label: "Bauble" },
    ],
    deadEndRate: 0.5, // share of the dead ends that get a sprite
    deadEndSize: 0.5,
    heroes: [
      { id: "nisse", label: "Nisse" },
      { id: "elf", label: "Elf" },
      { id: "tomte", label: "Tomte" },
      { id: "nissa", label: "Nissa" },
      { id: "frost", label: "Frost elf" },
    ],
    heroSize: 0.8,
    goals: [
      { id: "sled", label: "Sled" },
      { id: "boots", label: "Boots" },
      { id: "hat", label: "Hat" },
      { id: "compass", label: "Compass" },
      { id: "map", label: "Map" },
    ],
    goalSize: 0.6,
  },
};

const PATH_TILES = { end: 1, straight: 5, corner: 3, tee: 7, cross: 15 };
// mask -> [tile, quarter turns clockwise]
const TILE_OF = (() => {
  const t = {};
  for (const [name, base] of Object.entries(PATH_TILES)) {
    let m = base;
    for (let k = 0; k < 4; k++) {
      if (!t[m]) t[m] = [name, k];
      m = ((m << 1) | (m >> 3)) & 15;
    }
  }
  return t;
})();

// The images are read once and embedded in the maze's SVG, since an exported
// SVG or PNG can't load files next to it. SVG tiles are embedded as SVG, which
// stays sharp and leaves no seams between tiles; other images as data URIs.
const tileCache = {};
const tileNames = (set) => [...new Set([...Object.keys(PATH_TILES), ...set.heroes.map((h) => "hero-" + h.id), ...set.goals.map((g) => "goal-" + g.id), ...set.walls, ...set.deadEnds.map((d) => d.id)])];
const tileFile = (id, name) => TILESETS[id].dir + name + TILESETS[id].ext;

// The start and the goal are marked the way a child would draw them, so
// they stand out on paper too: a dotted ring with a few stars around the
// start, and a sun of uneven triangles around the thing to find.
const startMark = (x, y) => {
  const r = 0.46 * W;
  let stars = "";
  for (let k = 0; k < 6; k++) {
    const a = (k + 0.5) * (Math.PI / 3), cx = x + 0.63 * W * Math.sin(a), cy = y - 0.63 * W * Math.cos(a), s = 0.09 * W, t = s * 0.3;
    stars += `M${f2(cx)} ${f2(cy - s)}L${f2(cx + t)} ${f2(cy - t)}L${f2(cx + s)} ${f2(cy)}L${f2(cx + t)} ${f2(cy + t)}L${f2(cx)} ${f2(cy + s)}L${f2(cx - t)} ${f2(cy + t)}L${f2(cx - s)} ${f2(cy)}L${f2(cx - t)} ${f2(cy - t)}Z`;
  }
  return `<g class="start-mark"><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="#e6f6ea" stroke="#d62f3a" stroke-width="0.9" stroke-linecap="round" stroke-dasharray="0.1 1.9"/><path d="${stars}" fill="#ffd34d" stroke="#e8891c" stroke-width="0.3" stroke-linejoin="round"/></g>`;
};
const goalMark = (x, y, rnd) => {
  const n = 12, r0 = 0.4 * W, r1 = 0.62 * W;
  const at = (a, r) => `${f2(x + r * Math.sin(a))} ${f2(y - r * Math.cos(a))}`;
  let d = "";
  for (let k = 0; k < n; k++) {
    const a = ((k + (rnd() - 0.5) * 0.3) * 2 * Math.PI) / n;
    const half = (Math.PI / n) * (0.55 + rnd() * 0.25);
    d += `M${at(a - half, r0 * (0.94 + rnd() * 0.1))}L${at(a + (rnd() - 0.5) * 0.2, r1 * (0.88 + rnd() * 0.24))}L${at(a + half, r0 * (0.94 + rnd() * 0.1))}Z`;
  }
  return `<g class="goal-mark"><path d="${d}" fill="#ffd34d" stroke="#e8891c" stroke-width="0.6" stroke-linejoin="round"/><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r0)}" fill="#fff6c9" stroke="#e8891c" stroke-width="0.6"/></g>`;
};
const loadTiles = (id, done) => {
  const set = TILESETS[id];
  if (!set || tileCache[id]) return;
  const entry = (tileCache[id] = { ready: false, uri: {}, inline: {} });
  const read = (name) => {
    const url = set.dir + name + set.ext;
    return fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status))))
      .then((b) => {
        if (set.ext === ".svg") return b.text().then((t) => {
          const m = /<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>/.exec(t);
          if (m) entry.inline[name] = { viewBox: m[1], body: m[2] };
          else entry.uri[name] = url;
        });
        return new Promise((ok, no) => {
          const fr = new FileReader();
          fr.onload = () => ok(fr.result);
          fr.onerror = no;
          fr.readAsDataURL(b);
        }).then((uri) => { entry.uri[name] = uri; });
      })
      .catch(() => { entry.uri[name] = url; }); // e.g. opened from a file: the maze still shows, but exports lose the images
  };
  Promise.all(tileNames(set).map(read)).then(() => { entry.ready = true; done(); });
};
const tilesReady = (id) => !!(tileCache[id] && tileCache[id].ready);

// The ground, the path tiles and the sprites of a maze, as SVG. `hero` and
// `goal` are the ids of the character and of the thing to find, `decor` the
// ids of the sprites that may be left in dead ends.
const tileLayers = (M, id, hero, goal, decor) => {
  const set = TILESETS[id], { uri, inline } = tileCache[id], { G } = M;
  const rnd = rngOf(M.seed + 7919); // the same maze always gets the same decorations
  const used = new Set();
  const put = (name, x, y, size, turns) => {
    used.add(name);
    return `<use href="#tl-${name}" transform="translate(${f2(x)} ${f2(y)})${turns ? ` rotate(${turns * 90} ${W / 2} ${W / 2})` : ""}${size !== 1 ? ` scale(${size})` : ""}"/>`;
  };
  const linked = (a, b) => a >= 0 && b >= 0 && M.links[a].has(b);

  // path tiles, one per cell
  let tiles = "";
  for (let i = 0; i < G.N; i++) {
    const [r, c] = G.rc[i];
    let m = 0;
    if (linked(i, G.idAt(r - 1, c))) m |= 1;
    if (linked(i, G.idAt(r, c + 1))) m |= 2;
    if (linked(i, G.idAt(r + 1, c))) m |= 4;
    if (linked(i, G.idAt(r, c - 1))) m |= 8;
    const t = TILE_OF[m];
    if (t) tiles += put(t[0], c * W, r * W, 1, t[1]);
  }

  // sprites in some of the dead ends
  let extras = "";
  const ds = set.deadEndSize;
  for (let i = 0; i < G.N; i++) {
    if (M.links[i].size !== 1 || i === G.start || i === G.goal) continue;
    // two numbers per dead end whatever is chosen, so the trees stay put when the choice changes
    const lucky = rnd() < set.deadEndRate, which = rnd();
    if (!lucky || !decor.length) continue;
    const [x, y] = G.center(i);
    extras += put(decor[Math.floor(which * decor.length)], x - (ds * W) / 2, y - (ds * W) / 2, ds);
  }

  // sprites along the walls: on the grid corners and in the middle of each
  // wall, where no path goes. Drawn from the top down so they overlap well.
  const spots = [];
  const spot = (x, y) => spots.push([x, y, pick(set.walls, rnd)]);
  for (let r = 0; r <= G.rows; r++) for (let c = 0; c <= G.cols; c++) {
    const a = G.idAt(r - 1, c - 1), b = G.idAt(r - 1, c), d = G.idAt(r, c - 1), e = G.idAt(r, c);
    if (a >= 0 || b >= 0 || d >= 0 || e >= 0) spot(c * W, r * W);
    // the wall above cell (r, c), and the one on its left
    if (c < G.cols && (b >= 0 || e >= 0) && !linked(b, e)) spot((c + 0.5) * W, r * W);
    if (r < G.rows && (d >= 0 || e >= 0) && !linked(d, e)) spot(c * W, (r + 0.5) * W);
  }
  spots.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  const ws = set.wallSize;
  let walls = "";
  for (const [x, y, name] of spots) walls += put(name, x - (ws * W) / 2, y - (ws - 0.22) * W, ws);

  // the marks of the start and of the goal go over the trees; the character
  // itself is the player, drawn by the maze on top of everything
  const [sx, sy] = G.center(G.start), [gx, gy] = G.center(G.goal), gs = set.goalSize;
  const ends = startMark(sx, sy) + goalMark(gx, gy, rnd) + put("goal-" + goal, gx - (gs * W) / 2, gy - (gs * W) / 2, gs);
  used.add("hero-" + hero);

  // path tiles overlap their neighbors by a hair, which hides the seams
  let defs = "";
  for (const name of used) {
    const o = PATH_TILES[name] ? 0.4 : 0;
    const box = `id="tl-${name}" x="${-o}" y="${-o}" width="${W + 2 * o}" height="${W + 2 * o}"`;
    defs += inline[name] ? `<svg ${box} viewBox="${inline[name].viewBox}">${inline[name].body}</svg>` : `<image ${box} href="${uri[name]}"/>`;
  }
  return { defs: `<defs>${defs}</defs>`, tiles: `<g class="tiles">${tiles}</g>`, sprites: `<g class="sprites">${extras}${walls}${ends}</g>` };
};
