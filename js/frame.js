/* The Christmas frame around a printable sheet (word search, dot-to-dot):
   a row of trees above and below a white field of snow, with the character
   chosen on the maze page standing in the corner.

     <div class="canvas-box sheet xmas print-me">
       <div class="xmas-row"></div>
       <div class="xmas-snow">the puzzle</div>
       <div class="xmas-row bottom"></div>
     </div>

   xmasFrame(base) fills the rows; `base` is the path to the site root. */
const xmasFrame = (base = "") => {
  const dir = base + "img/tiles/christmas/";
  const img = (name, cls) => `<img class="${cls || ""}" src="${dir}${name}.svg" alt="" />`;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const trees = ["tree1", "tree1", "tree2", "tree1", "mound"];
  const things = ["gift", "snowman", "candy", "lantern", "bell", "star", "stocking", "bauble"];
  let hero = "nisse";
  try {
    const h = JSON.parse(localStorage.getItem("maze-settings") || "{}").hero;
    if (["nisse", "elf", "tomte", "nissa", "frost"].includes(h)) hero = h;
  } catch (e) {}
  document.querySelectorAll(".xmas-row").forEach((row) => {
    const bottom = row.classList.contains("bottom");
    let h = bottom ? img("hero-" + hero, "hero") : "";
    for (let k = 0; k < (bottom ? 11 : 13); k++) h += img(bottom && k % 4 === 1 ? pick(things) : pick(trees));
    row.innerHTML = h;
  });
};
