# Maze-Maker

Make a maze right in your browser: square, round, triangular, hexagonal, star or heart-shaped, with long winding corridors or a thicket of short dead ends. Then find your way through it with the arrow keys or a finger, or watch the solution draw itself, and save it as an SVG or a PNG, or print it. No sign-up and no libraries.

- [Make a maze](https://evoluteur.github.io/maze-maker/)

![Maze](maze.png)

## What it does

A maze is a puzzle: it has branches and dead ends, and a way through. (A labyrinth has a single path and no choices; for those, see [Labyrinth-Maker](https://github.com/evoluteur/labyrinth-maker).)

- **Shapes**:
  - **Square**: a grid, entered at the top left and left at the bottom right.
  - **Circle**: rings of cells, entered from the outside with the goal at the center.
  - **Triangle**: a big triangle cut into small triangular cells, entered and left at the bottom corners.
  - **Hexagon**: a honeycomb of hexagonal cells, each with up to six neighbors, entered on the left corner and left on the right one.
  - **Star**: a six-pointed star cut from the triangle grid, so its edges stay straight, entered at the top of the upper left point and left under the lower right point.
  - **Heart**: a square grid cut to the shape of a heart, entered at the top of the left lobe and left at the tip.

<p>
  <img src="img/maze-square.png" alt="Square maze" width="32%" />
  <img src="img/maze-circle.png" alt="Circular maze" width="32%" />
  <img src="img/maze-triangle.png" alt="Triangular maze" width="32%" />
  <img src="img/maze-hexagon.png" alt="Hexagonal maze" width="32%" />
  <img src="img/maze-star.png" alt="Star-shaped maze" width="32%" />
  <img src="img/maze-heart.png" alt="Heart-shaped maze" width="32%" />
</p>

- **Algorithms**: recursive backtracker, Prim, Kruskal, Wilson, Hunt & Kill, Growing Tree and Aldous-Broder. Each one gives mazes of a different texture.
- **Size and loops**: from 6 to 60 cells across. **Loops** opens a share of the dead ends, so there is more than one way through.
- **Solution length**: Any, Short, Medium or Long. The app makes a dozen mazes from the seeds that follow and keeps the one with the shortest, the middle or the longest way through.
- **Seed**: every maze comes from a number. The same settings and seed always give the same maze, and the page address keeps them, so a link brings back the same maze.
- **Solve it**: move with the arrow keys or WASD, or drag the dot. Backing up erases your trail. **Show solution** draws the shortest way through.
- **Look**: five color schemes (paper, blueprint, hedge, stone, night), wall thickness, and coloring by distance from the entrance.
- **Save**: **Download PNG** (2000 pixels square), **Download SVG**, or **Print** (black on white, maze only).

## How the mazes are made

Start with every wall standing, and knock walls down until every cell can be reached, but never so many that a loop appears: in graph terms, a spanning tree of the grid. The result is a perfect maze, with exactly one path between any two cells. The algorithms differ in the order they pick walls:

- **Backtracker** (depth-first search) carves as far as it can before backing up: long corridors, few dead ends.
- **Prim** grows the maze out from one cell: many short dead ends.
- **Kruskal** joins random regions anywhere on the grid: an even texture.
- **Wilson** uses loop-erased random walks, so every possible maze is equally likely.
- **Hunt & Kill** walks like the backtracker, but when stuck it hunts for a new cell next to the maze instead of backing up.
- **Growing Tree** grows from the newest cell half of the time and a random one otherwise: between the backtracker and Prim.
- **Aldous-Broder** is a pure random walk: the simplest, the slowest, and unbiased like Wilson.

The solution is found with a breadth-first search, which also gives each cell's distance from the entrance.

## How it is built

The pages are plain HTML, CSS and JavaScript, with no dependencies and no build step. Just open `index.html`. It is also a small installable web app: add it to your home screen or desktop and it works offline.

- The maze is one SVG, and all the geometry, the algorithms and the app logic are in [js/maze.js](https://github.com/evoluteur/maze-maker/blob/main/js/maze.js).
- Three color themes (dark, light and blue) are shared with my other projects.
- Your settings are kept in the browser's local storage.

Maze-Maker is open source at [GitHub](https://github.com/evoluteur/maze-maker) with MIT license.

Had fun browsing the app? [Buy me a coffee by becoming a sponsor](https://github.com/sponsors/evoluteur).

You may also be interested in my other projects [Labyrinth-Maker](https://github.com/evoluteur/labyrinth-maker) ([demo](https://evoluteur.github.io/labyrinth-maker/)), [Mandala-Maker](https://github.com/evoluteur/mandala-maker) ([demo](https://evoluteur.github.io/mandala-maker/)), [Harmonograph-Maker](https://github.com/evoluteur/harmonograph-maker) ([demo](https://evoluteur.github.io/harmonograph-maker/)) and [Sacred-Geometry](https://github.com/evoluteur/sacred-geometry) ([demo](https://evoluteur.github.io/sacred-geometry/)). See them all on [Generative Art](https://evoluteur.github.io/generative-art.html).

Copyright (c) 2026 [Olivier Giulieri](https://evoluteur.github.io/).

## Christmas maze builder

This fork draws the mazes from image tiles instead of lines (`js/tiles.js`), as snowy paths through a forest, and keeps the square and heart shapes.

- **Who is lost**: one of five characters (nisse, elf, tomte, nissa, frost elf) stands at the start, inside a dotted ring with stars, and is the piece you move.
- **What to find**: a sled, boots, a hat, a compass or a map waits at the goal, inside a hand-drawn sun.
- **Along the way**: ten Christmas things (gift, snowman, candy cane, gingerbread, bell, star, lantern, stocking, wreath, bauble) are left at random in dead ends; switch each one on or off, and set how many of the dead ends get one.
- **Print**: prints the maze alone on one page, with the character at the start. PNG and SVG downloads include the tiles too.

### Sections

- **Maze** (`index.html`): the Christmas maze builder described above.
- **Dot-to-dot** (`dots/`): the generator from [Connect-The-Dots-Generator](https://github.com/cuSTEMized/Connect-The-Dots-Generator) by cuSTEMized (MIT), with its controls laid out in this project's style (see `dots/UPSTREAM.md`).
- **Word search** (`wordsearch/`): the [word-search](https://github.com/blex41/word-search) library by blex41 (MIT) in `wordsearch/lib/`, with a page around it in the same style.

The dot-to-dot and word search sheets have a Christmas frame (`js/frame.js`): trees around a field of snow, with the character chosen on the maze page in the corner. Dot-to-dot comes with six Christmas drawings in `dots/pictures/`. It also takes your own picture: an SVG, or a PNG or JPG whose outline is traced into dots (`dots/trace.js`); the photo can stay faintly behind the dots while you adjust them and is never printed.

All three share the stylesheets in `css/` and the theme switch, and print their puzzle alone on one page (the box with the class `print-me`).

### Run it locally

There is nothing to install or build. Serve the folder with any static web server, for example the one that comes with Python, and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

### Tiles

The images are in `img/tiles/christmas/`: five path tiles (`end`, `straight`, `corner`, `tee`, `cross`) that are rotated to fit each cell, and upright sprites for the characters (`hero-*`), the things to find (`goal-*`), the walls and some dead ends. Redraw them under the same names to change the look; the lists of characters and things to find are in `TILESETS` in `js/tiles.js`.
