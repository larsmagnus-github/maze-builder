# Draws the Christmas dot-to-dot pictures: every "dots" path is a polyline
# whose corners are the dots, flattened here from curves at an even spacing.
import math, re, sys
out = sys.argv[1]
BLACK, RED, BLUE, GREEN, ORANGE, PURPLE = "#111111", "#d62f3a", "#2f6fd0", "#1f8a55", "#e07a10", "#8a4fc7"

def flatten(d, spacing, maxline=150):
    t = re.findall(r"[MLCQZ]|-?\d+(?:\.\d+)?", d)
    pts, i, cur, closed = [], 0, None, False
    def num(n):
        nonlocal i
        v = [float(x) for x in t[i:i + n]]; i += n
        return [(v[k], v[k + 1]) for k in range(0, n, 2)]
    def curve(f):
        samples = [f(k / 60) for k in range(61)]
        length = sum(math.dist(samples[k], samples[k + 1]) for k in range(60))
        n = max(1, round(length / spacing))
        return [f(k / n) for k in range(1, n + 1)]
    cmd = None
    while i < len(t):
        if t[i] in "MLCQZ": cmd = t[i]; i += 1
        if cmd == "M": cur = num(2)[0]; pts.append(cur); cmd = "L"
        elif cmd == "L":
            p = num(2)[0]; n = max(1, math.ceil(math.dist(cur, p) / maxline))
            pts += [(cur[0] + (p[0] - cur[0]) * k / n, cur[1] + (p[1] - cur[1]) * k / n) for k in range(1, n + 1)]; cur = p
        elif cmd == "Q":
            c, p = num(4); a = cur
            pts += curve(lambda u: ((1-u)**2*a[0] + 2*(1-u)*u*c[0] + u*u*p[0], (1-u)**2*a[1] + 2*(1-u)*u*c[1] + u*u*p[1])); cur = p
        elif cmd == "C":
            c1, c2, p = num(6); a = cur
            pts += curve(lambda u: ((1-u)**3*a[0] + 3*(1-u)**2*u*c1[0] + 3*(1-u)*u*u*c2[0] + u**3*p[0], (1-u)**3*a[1] + 3*(1-u)**2*u*c1[1] + 3*(1-u)*u*u*c2[1] + u**3*p[1])); cur = p
        elif cmd == "Z": closed = True; cmd = None
    if closed and math.dist(pts[0], pts[-1]) < 1: pts.pop()
    return "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in pts) + (" Z" if closed else ""), len(pts)

def star(cx, cy, R, r):
    return " ".join(f"{cx + (R if k % 2 == 0 else r) * math.sin(k * math.pi / 5):.0f},{cy - (R if k % 2 == 0 else r) * math.cos(k * math.pi / 5):.0f}" for k in range(10))

def write(name, seqs, extra, box="0 0 500 500"):
    paths, counts = "", []
    for color, d, spacing, *rest in seqs:
        flat, n = flatten(d, spacing, *rest); counts.append(n)
        paths += f'  <path class="dots" data-color="{color}" fill="none" stroke="{color}" stroke-width="3" stroke-linejoin="round" d="{flat}"/>\n'
    open(f"{out}/{name}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="500px" height="500px" viewBox="{box}">\n{paths}  <g fill="none" stroke="#c9d3cf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{extra}</g>\n</svg>\n')
    print(name, counts, sum(counts))

write("hat", [(BLACK, "M90 400 Q90 370 120 370 L130 370 Q150 200 300 110 Q330 60 380 90 Q420 120 390 160 Q360 190 330 160 Q360 260 370 370 L380 370 Q410 370 410 400 Q410 430 380 430 L120 430 Q90 430 90 400 Z", 44, 110)],
      '<line x1="130" y1="370" x2="370" y2="370"/><circle cx="362" cy="124" r="34"/>')
write("bell", [(BLACK, "M250 50 Q280 50 280 80 Q380 110 380 250 Q380 330 430 380 L430 400 L300 400 Q300 450 250 450 Q200 450 200 400 L70 400 L70 380 Q120 330 120 250 Q120 110 220 80 Q220 50 250 50 Z", 44)],
      '<line x1="200" y1="400" x2="300" y2="400"/><polygon points="250,20 266,36 250,52 234,36"/>')
write("star", [(BLACK, "M" + " L".join(p.replace(",", " ") for p in star(250, 265, 200, 85).split()) + " Z", 40, 400)],
      '<circle cx="220" cy="250" r="9"/><circle cx="280" cy="250" r="9"/><polyline points="225,290 237,300 250,304 263,300 275,290"/>')
# tree: the outline of the tree, the star on top and the three garlands are
# dots (each its own run); only the baubles are drawn already
write("tree", [
    (BLACK, "M250 92 C262 122 315 150 348 150 Q330 175 302 172 C320 215 355 240 392 238 Q370 268 335 264 "
            "C355 310 395 335 432 330 Q405 365 365 360 C385 395 420 418 455 412 Q425 450 380 446 "
            "Q330 455 285 446 L285 482 L215 482 L215 446 Q170 455 120 446 Q75 450 45 412 "
            "C80 418 115 395 135 360 Q95 365 68 330 C105 335 145 310 165 264 Q130 268 108 238 "
            "C145 240 180 215 198 172 Q170 175 152 150 C185 150 238 122 250 92 Z", 44),
    (ORANGE, "M" + " L".join(q.replace(",", " ") for q in star(250, 22, 64, 27).split()) + " Z", 40, 400),
    (RED, "M200 178 Q250 212 300 178", 34),
    (BLUE, "M160 272 Q250 318 340 272", 36),
    (PURPLE, "M120 368 Q250 420 380 368", 38)],
    '<circle cx="250" cy="150" r="10"/><circle cx="215" cy="240" r="10"/><circle cx="290" cy="245" r="10"/>'
    '<circle cx="175" cy="335" r="10"/><circle cx="250" cy="345" r="10"/><circle cx="328" cy="335" r="10"/>'
    '<circle cx="140" cy="425" r="10"/><circle cx="360" cy="425" r="10"/>', box="-25 -50 550 550")
# gingerbread: the body, the bow tie and the icing on hands and feet are dots
write("gingerbread", [
    (BLACK, "M205 178 C150 160 150 40 250 40 C350 40 350 160 295 178 C330 185 380 150 400 110 C410 85 455 95 448 130 "
            "C440 185 390 240 325 250 L322 320 C345 360 385 400 395 430 C405 465 360 485 335 460 C315 435 285 395 250 370 "
            "C215 395 185 435 165 460 C140 485 95 465 105 430 C115 400 155 360 178 320 L175 250 "
            "C130 255 85 270 65 250 C40 225 60 185 95 190 C130 195 170 190 205 178 Z", 40),
    (RED, "M206 170 L250 187 L294 170 L294 226 L250 209 L206 226 Z", 40),
    (BLUE, "M388 152 L406 128 L424 152 L442 128", 40),
    (GREEN, "M68 234 L86 208 L104 234 L122 208", 40),
    (ORANGE, "M116 442 L135 418 L154 442 L173 418", 40),
    (PURPLE, "M327 418 L346 442 L365 418 L384 442", 40)],
    '<circle cx="222" cy="100" r="9"/><circle cx="278" cy="100" r="9"/><polyline points="215,130 230,143 250,148 270,143 285,130"/>'
    '<circle cx="198" cy="125" r="8"/><circle cx="302" cy="125" r="8"/>'
    '<circle cx="250" cy="250" r="10"/><circle cx="250" cy="288" r="10"/><circle cx="250" cy="326" r="10"/>')
# gift: the box, the bow and the two ribbons are dots; only the stars are drawn already
write("gift", [
    (BLACK, "M95 190 L405 190 L405 250 L385 250 L385 450 L115 450 L115 250 L95 250 Z", 40, 320),
    (RED, "M230 172 C185 192 110 165 118 112 C124 70 195 85 236 144 L264 144 C305 85 376 70 382 112 C390 165 315 192 270 172 "
          "L314 248 L284 240 L250 208 L216 240 L186 248 Z", 38),
    (BLUE, "M225 262 L275 262 L275 450 L225 450 L225 262 Z", 40, 70),
    (GREEN, "M115 330 L385 330 L385 372 L115 372 L115 330 Z", 40, 70)],
    f'<polygon points="{star(168, 292, 20, 9)}"/><polygon points="{star(332, 292, 20, 9)}"/>'
    f'<polygon points="{star(168, 412, 20, 9)}"/><polygon points="{star(332, 412, 20, 9)}"/>')
