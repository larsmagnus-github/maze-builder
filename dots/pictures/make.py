# Draws the Christmas dot-to-dot pictures. Each one is a single line (the path
# with the class "route") that the page turns into numbered dots, plus a few
# small things that are drawn already. Run: python3 make.py <folder>
import math, sys
out = sys.argv[1] if len(sys.argv) > 1 else "."

def star(cx, cy, R, r):
    return [(cx + (R if k % 2 == 0 else r) * math.sin(k * math.pi / 5), cy - (R if k % 2 == 0 else r) * math.cos(k * math.pi / 5)) for k in range(10)]
def poly(pts):
    return " ".join(f"{x:.0f},{y:.0f}" for x, y in pts)

def write(name, route, extra, box="0 0 500 500"):
    open(f"{out}/{name}.svg", "w").write(f'''<svg xmlns="http://www.w3.org/2000/svg" width="500px" height="500px" viewBox="{box}">
  <path class="route" fill="none" stroke="#F8B747" stroke-width="3" stroke-linejoin="round" d="{route}"/>
  <g fill="none" stroke="#c9d3cf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{extra}</g>
</svg>
''')

write("hat", "M90 400 Q90 370 120 370 L130 370 Q150 200 300 110 Q330 60 380 90 Q420 120 390 160 Q360 190 330 160 Q360 260 370 370 L380 370 Q410 370 410 400 Q410 430 380 430 L120 430 Q90 430 90 400 Z",
      '<line x1="130" y1="370" x2="370" y2="370"/><circle cx="362" cy="124" r="34"/>')
write("bell", "M250 50 Q280 50 280 80 Q380 110 380 250 Q380 330 430 380 L430 400 L300 400 Q300 450 250 450 Q200 450 200 400 L70 400 L70 380 Q120 330 120 250 Q120 110 220 80 Q220 50 250 50 Z",
      '<line x1="200" y1="400" x2="300" y2="400"/><polygon points="250,20 266,36 250,52 234,36"/>')
write("star", "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in star(250, 265, 200, 85)) + " Z",
      '<circle cx="220" cy="250" r="9"/><circle cx="280" cy="250" r="9"/><polyline points="225,290 237,300 250,304 263,300 275,290"/>')
# tree: one line round the branches and the trunk; the star, the garlands
# and the baubles are drawn already
write("tree",
      "M250 70 C262 105 292 150 322 158 Q305 178 284 176 C298 215 325 250 354 254 Q336 276 308 272 "
      "C322 310 355 345 386 348 Q366 372 334 368 C348 400 380 432 412 434 Q385 458 350 452 Q310 458 275 450 "
      "L275 486 L225 486 L225 450 Q190 458 150 452 Q115 458 88 434 C120 432 152 400 166 368 Q134 372 114 348 "
      "C145 345 178 310 192 272 Q164 276 146 254 C175 250 202 215 216 176 Q195 178 178 158 C208 150 238 105 250 70 Z",
      f'<polygon points="{poly(star(250, 40, 34, 14))}"/>'
      '<polyline points="222,172 236,180 250,183 264,180 278,172"/>'
      '<polyline points="198,268 222,280 250,285 278,280 302,268"/>'
      '<polyline points="172,364 208,378 250,384 292,378 328,364"/>'
      '<circle cx="250" cy="135" r="9"/><circle cx="225" cy="232" r="9"/><circle cx="278" cy="236" r="9"/>'
      '<circle cx="200" cy="326" r="9"/><circle cx="250" cy="334" r="9"/><circle cx="302" cy="326" r="9"/>'
      '<circle cx="165" cy="420" r="9"/><circle cx="250" cy="426" r="9"/><circle cx="335" cy="420" r="9"/>')
# gingerbread: one line. It starts with the bow tie, then goes round the body.
write("gingerbread",
      "M206 168 L250 187 L294 168 L294 226 L250 209 L206 226 L200 186 "
      "C150 165 150 40 250 40 C350 40 350 165 300 186 C332 190 380 150 400 110 C410 85 455 95 448 130 "
      "C440 185 390 240 325 250 L322 320 C345 360 385 400 395 430 C405 465 360 485 335 460 C315 435 285 395 250 370 "
      "C215 395 185 435 165 460 C140 485 95 465 105 430 C115 400 155 360 178 320 L175 250 "
      "C130 255 85 270 65 250 C40 225 60 185 95 190 C130 195 165 192 184 188",
      '<circle cx="222" cy="100" r="9"/><circle cx="278" cy="100" r="9"/><polyline points="215,130 230,143 250,148 270,143 285,130"/>'
      '<circle cx="198" cy="125" r="8"/><circle cx="302" cy="125" r="8"/>'
      '<circle cx="250" cy="255" r="10"/><circle cx="250" cy="292" r="10"/><circle cx="250" cy="329" r="10"/>'
      '<polyline points="388,152 406,128 424,152 442,128"/><polyline points="68,234 86,208 104,234 122,208"/>'
      '<polyline points="116,442 135,418 154,442 173,418"/><polyline points="327,418 346,442 365,418 384,442"/>')
# gift: one line round the box, its lid and the bow on top; the line under
# the lid, the ribbon cross and the stars are drawn already
write("gift",
      "M115 450 L115 250 L95 250 L95 190 L225 190 L236 172 C190 190 112 165 120 112 C126 72 196 86 240 148 "
      "L260 148 C304 86 374 72 380 112 C388 165 310 190 264 172 L275 190 L405 190 L405 250 L385 250 L385 450 Z",
      '<line x1="115" y1="250" x2="385" y2="250"/>'
      '<line x1="225" y1="190" x2="225" y2="450"/><line x1="275" y1="190" x2="275" y2="450"/>'
      '<line x1="115" y1="328" x2="225" y2="328"/><line x1="115" y1="372" x2="225" y2="372"/>'
      '<line x1="275" y1="328" x2="385" y2="328"/><line x1="275" y1="372" x2="385" y2="372"/>'
      f'<polygon points="{poly(star(170, 289, 20, 9))}"/><polygon points="{poly(star(330, 289, 20, 9))}"/>'
      f'<polygon points="{poly(star(170, 411, 20, 9))}"/><polygon points="{poly(star(330, 411, 20, 9))}"/>')
