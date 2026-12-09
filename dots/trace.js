/* Finds the outline of the main shape in a photo or drawing (PNG, JPG...),
   for the dot-to-dot page. Written for this project.

   The background is taken to be what is along the edges of the picture: the
   see-through part of a PNG, or else the average color of the edge pixels.
   Every pixel that differs enough from it belongs to the shape; the biggest
   connected piece is kept and its outer edge is followed all the way round.

   traceOutline(img, tolerance) returns { d, image: { x, y, width, height } }:
   the outline as an SVG path in a 500 x 500 box, and where the picture goes
   in that box so that it lines up with the outline. It returns null when no
   shape is found. tolerance is 1 to 100: higher takes more colors as
   background. */
const traceOutline = (img, tolerance) => {
  const max = 320; // work on a small copy: plenty for a dot-to-dot
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.max(2, Math.round(img.naturalWidth * s)), H = Math.max(2, Math.round(img.naturalHeight * s));
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data;

  // the background, from the edge pixels
  let n = 0, clear = 0, r = 0, gr = 0, b = 0;
  const edge = (x, y) => {
    const i = (y * W + x) * 4;
    n++;
    if (px[i + 3] < 128) return clear++;
    r += px[i]; gr += px[i + 1]; b += px[i + 2];
  };
  for (let x = 0; x < W; x++) { edge(x, 0); edge(x, H - 1); }
  for (let y = 1; y < H - 1; y++) { edge(0, y); edge(W - 1, y); }
  const seeThrough = clear > n / 2, solid = n - clear;
  const bg = solid ? [r / solid, gr / solid, b / solid] : [255, 255, 255];
  const limit = (tolerance * 2.2) ** 2; // squared distance in RGB

  // the shape, in a grid one pixel bigger on every side, so the edge of the
  // grid is always background
  const MW = W + 2, MH = H + 2, mask = new Uint8Array(MW * MH);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (px[i + 3] < 128) continue;
    const dr = px[i] - bg[0], dg = px[i + 1] - bg[1], db = px[i + 2] - bg[2];
    if (seeThrough || dr * dr + dg * dg + db * db > limit) mask[(y + 1) * MW + x + 1] = 1;
  }

  // keep only the biggest connected piece
  const group = new Int32Array(MW * MH);
  let best = 0, bestSize = 0, id = 0;
  const queue = new Int32Array(MW * MH);
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || group[i]) continue;
    id++;
    let head = 0, tail = 0, size = 0;
    queue[tail++] = i;
    group[i] = id;
    while (head < tail) {
      const c = queue[head++];
      size++;
      for (const o of [-1, 1, -MW, MW]) if (mask[c + o] && !group[c + o]) { group[c + o] = id; queue[tail++] = c + o; }
    }
    if (size > bestSize) { bestSize = size; best = id; }
  }
  if (bestSize < 30) return null;
  for (let i = 0; i < mask.length; i++) mask[i] = group[i] === best ? 1 : 0;

  // follow the outer edge clockwise (Moore neighbor tracing), from the top left pixel
  const off = [-1, -MW - 1, -MW, -MW + 1, 1, MW + 1, MW, MW - 1]; // W NW N NE E SE S SW
  const start = mask.indexOf(1);
  const pts = [];
  let cur = start, d = 4, first = -1;
  for (let step = 0; step < 4 * MW * MH; step++) {
    pts.push(cur);
    let next = -1;
    for (let k = 0; k < 8; k++) {
      const nd = (d + 5 + k) % 8;
      if (mask[cur + off[nd]]) { next = nd; break; }
    }
    if (next < 0) break;
    if (first < 0) first = next;
    else if (cur === start && next === first) break;
    cur += off[next];
    d = next;
  }
  if (pts.length > 1 && pts[pts.length - 1] === start) pts.pop();
  if (pts.length < 12) return null;

  // smooth out the pixel steps, then keep every other point
  let xy = pts.map((i) => [(i % MW) - 1 + 0.5, Math.floor(i / MW) - 1 + 0.5]);
  for (let pass = 0; pass < 3; pass++) {
    const m = xy.length, k = 3;
    xy = xy.map((_, i) => {
      let sx = 0, sy = 0;
      for (let j = -k; j <= k; j++) { const p = xy[(i + j + m) % m]; sx += p[0]; sy += p[1]; }
      return [sx / (2 * k + 1), sy / (2 * k + 1)];
    });
  }
  xy = xy.filter((_, i) => i % 2 === 0);

  // fit the outline into the box, with a margin, and the picture with it
  const xs = xy.map((p) => p[0]), ys = xy.map((p) => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys), bw = Math.max(...xs) - minX, bh = Math.max(...ys) - minY;
  const sc = 430 / Math.max(bw, bh, 1), ox = 250 - (bw * sc) / 2, oy = 250 - (bh * sc) / 2;
  const at = (p) => `${(ox + (p[0] - minX) * sc).toFixed(1)} ${(oy + (p[1] - minY) * sc).toFixed(1)}`;
  return {
    d: "M" + xy.map(at).join(" L") + " Z",
    image: { x: ox - minX * sc, y: oy - minY * sc, width: W * sc, height: H * sc },
  };
};
