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
   - upright sprites that are never rotated: "start" and "goal", the ones
     listed in `walls` (scattered along the walls, on the grid corners and
     the middle of each wall) and in `deadEnds` (left in some dead ends).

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
    deadEnds: ["gift", "snowman", "candy"],
    deadEndRate: 0.5, // share of the dead ends that get a sprite
    deadEndSize: 0.5,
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
const tileNames = (set) => [...new Set([...Object.keys(PATH_TILES), "start", "goal", ...set.walls, ...set.deadEnds])];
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

// The ground, the path tiles and the sprites of a maze, as SVG.
const tileLayers = (M, id) => {
  const set = TILESETS[id], { uri, inline } = tileCache[id], { G } = M;
  const rnd = rngOf(M.seed + 7919); // the same maze always gets the same decorations
  const used = new Set();
  const put = (name, x, y, size, turns) => {
    used.add(name);
    return `<use href="#tl-${name}" transform="translate(${f2(x)} ${f2(y)})${turns ? ` rotate(${turns * 90} ${W / 2} ${W / 2})` : ""}${size !== 1 ? ` scale(${size})` : ""}"/>`;
  };
  const linked = (a, b) => a >= 0 && b >= 0 && M.links[a].has(b);
  const [sr, sc] = G.rc[G.start], [gr, gc] = G.rc[G.goal];

  // path tiles, one per cell, plus one outside each of the entrance and the exit
  let tiles = "";
  for (let i = 0; i < G.N; i++) {
    const [r, c] = G.rc[i];
    let m = 0;
    if (linked(i, G.idAt(r - 1, c)) || i === G.start) m |= 1;
    if (linked(i, G.idAt(r, c + 1))) m |= 2;
    if (linked(i, G.idAt(r + 1, c)) || i === G.goal) m |= 4;
    if (linked(i, G.idAt(r, c - 1))) m |= 8;
    const t = TILE_OF[m];
    if (t) tiles += put(t[0], c * W, r * W, 1, t[1]);
  }
  tiles += put("end", sc * W, (sr - 1) * W, 1, 2) + put("end", gc * W, (gr + 1) * W, 1, 0);

  // sprites in some of the dead ends
  let extras = "";
  const ds = set.deadEndSize;
  for (let i = 0; i < G.N; i++) {
    if (M.links[i].size !== 1 || i === G.start || i === G.goal || rnd() >= set.deadEndRate) continue;
    const [x, y] = G.center(i);
    extras += put(pick(set.deadEnds, rnd), x - (ds * W) / 2, y - (ds * W) / 2, ds);
  }

  // sprites along the walls: on the grid corners and in the middle of each
  // wall, where no path goes. Drawn from the top down so they overlap well.
  const spots = [];
  const spot = (x, y) => spots.push([x, y, pick(set.walls, rnd)]);
  for (let r = 0; r <= G.rows; r++) for (let c = 0; c <= G.cols; c++) {
    const a = G.idAt(r - 1, c - 1), b = G.idAt(r - 1, c), d = G.idAt(r, c - 1), e = G.idAt(r, c);
    if (a >= 0 || b >= 0 || d >= 0 || e >= 0) spot(c * W, r * W);
    // the wall above cell (r, c), and the one on its left
    if (c < G.cols && (b >= 0 || e >= 0) && !linked(b, e) && !(e === G.start && b < 0) && !(b === G.goal && e < 0)) spot((c + 0.5) * W, r * W);
    if (r < G.rows && (d >= 0 || e >= 0) && !linked(d, e)) spot(c * W, (r + 0.5) * W);
  }
  spots.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  const ws = set.wallSize;
  let walls = "";
  for (const [x, y, name] of spots) walls += put(name, x - (ws * W) / 2, y - (ws - 0.22) * W, ws);

  const ends = put("start", (sc + 0.05) * W, (sr - 1) * W, 0.9) + put("goal", (gc + 0.05) * W, (gr + 1.05) * W, 0.9);

  // path tiles overlap their neighbors by a hair, which hides the seams
  let defs = "";
  for (const name of used) {
    const o = PATH_TILES[name] ? 0.4 : 0;
    const box = `id="tl-${name}" x="${-o}" y="${-o}" width="${W + 2 * o}" height="${W + 2 * o}"`;
    defs += inline[name] ? `<svg ${box} viewBox="${inline[name].viewBox}">${inline[name].body}</svg>` : `<image ${box} href="${uri[name]}"/>`;
  }
  return { defs: `<defs>${defs}</defs>`, tiles: `<g class="tiles">${tiles}</g>`, sprites: `<g class="sprites">${extras}${walls}${ends}</g>` };
};
