#!/usr/bin/env python3
"""Generator: Sipurei Dod 'האורח של דוד' eps 1-3 illustrations (SVG, no text)."""
import os, math

BASE = os.path.expanduser("~/workspace/projects/sipurei-dod/public/stories")

# ---------- palette (matched to noas-red-ball / pip-learns-to-fly) ----------
SKY1, SKY2 = "#BFE8FF", "#FFF3D6"
SUN, SUNRAY, SUNDARK = "#FFD93D", "#F6B73C", "#8A5A00"
GROUND, GROUND_D = "#8FD694", "#57B87E"
CREAM, ROOF, WOOD, WOOD_D = "#FFF6E3", "#D9534F", "#9A6B4F", "#7A5138"
CHEEK = "#FFB3A7"

CHARS = {
    "david": dict(skin="#FFD9B3", hair="#7A4A21", top="#F08A24", bottom="#3E6FB0", kind="pants"),
    "omar":  dict(skin="#C68863", hair="#3B2A20", top="#1FA8A0", bottom="#5B4A3A", kind="pants"),  # cousin Omar, modest
    "sam":   dict(skin="#FFE0BD", hair="#F2C94C", top="#4CAF50", bottom="#8A6D4B", kind="pants"),
    "salma": dict(skin="#A9714B", hair="#2E211C", top="#8E5BB5", bottom="#8E5BB5", kind="dress", scarf="#E9D8F5"),  # aunt Salma
}

POSES = {  # (left hand, right hand) in local coords, feet at origin, head cy=-188
    "stand":    ((-58, -88), (58, -88)),
    "wave":     ((-58, -88), (68, -200)),
    "both_wave":((-68, -200), (68, -200)),
    "hold":     ((-54, -104), (54, -104)),
    "point":    ((-58, -88), (80, -152)),
    "intro":    ((-58, -88), (6, -126)),
    "laugh":    ((-64, -112), (64, -112)),
    "listen":   ((-58, -88), (40, -184)),
    "paint":    ((-58, -88), (82, -164)),
    "carry":    ((-58, -88), (58, -94)),
    "taste":    ((-58, -88), (26, -174)),
    "stir":     ((-58, -88), (72, -118)),
    "surprise": ((-66, -172), (66, -172)),
    "reach":    ((-58, -88), (74, -128)),
}

def person(name, x, base, s=1.0, pose="stand", mouth="smile", flip=False):
    c = CHARS[name]
    (lx, ly), (rx, ry) = POSES[pose]
    if mouth == "auto":
        mouth = "laugh" if pose == "laugh" else "smile"
    p = []
    # arms (behind torso)
    for sx, hx, hy in ((-32, lx, ly), (32, rx, ry)):
        mx, my = (sx + hx) / 2, ( -142 + hy) / 2 + 10
        p.append(f'<path d="M{sx} -142 Q{mx} {my} {hx} {hy}" stroke="{c["top"]}" stroke-width="17" fill="none"/>')
        p.append(f'<circle cx="{hx}" cy="{hy}" r="11" fill="{c["skin"]}"/>')
    # legs + shoes
    if c["kind"] == "pants":
        p.append(f'<rect x="-27" y="-98" width="22" height="92" rx="8" fill="{c["bottom"]}"/>')
        p.append(f'<rect x="5" y="-98" width="22" height="92" rx="8" fill="{c["bottom"]}"/>')
    else:
        p.append(f'<rect x="-24" y="-72" width="17" height="66" rx="7" fill="{c["skin"]}"/>')
        p.append(f'<rect x="7" y="-72" width="17" height="66" rx="7" fill="{c["skin"]}"/>')
    p.append('<ellipse cx="-17" cy="-6" rx="18" ry="8" fill="#5B4030"/>')
    p.append('<ellipse cx="17" cy="-6" rx="18" ry="8" fill="#5B4030"/>')
    # torso / dress
    if c["kind"] == "pants":
        p.append(f'<rect x="-39" y="-160" width="78" height="82" rx="20" fill="{c["top"]}"/>')
        p.append(f'<rect x="-39" y="-96" width="78" height="12" fill="{c["top"]}" opacity="0.75"/>')
    else:
        p.append(f'<path d="M-31 -160 L31 -160 L50 -14 Q0 -4 -50 -14 Z" fill="{c["top"]}"/>')
        p.append('<rect x="-33" y="-118" width="66" height="10" rx="5" fill="#FFFFFF" opacity="0.55"/>')
    # neck + head
    p.append(f'<rect x="-10" y="-168" width="20" height="20" rx="6" fill="{c["skin"]}"/>')
    p.append(f'<circle cx="0" cy="-188" r="37" fill="{c["skin"]}"/>')
    p.append(f'<circle cx="-37" cy="-186" r="8" fill="{c["skin"]}"/><circle cx="37" cy="-186" r="8" fill="{c["skin"]}"/>')
    # hair / head covering (conservative dress: adult women wear a headscarf)
    if c.get("scarf"):
        sc = c["scarf"]
        # side drapes beside the face + covering over hair, face open
        p.append(f'<path d="M-42 -204 Q-50 -150 -44 -124 L-28 -132 Q-34 -170 -30 -200 Z" fill="{sc}"/>')
        p.append(f'<path d="M42 -204 Q50 -150 44 -124 L28 -132 Q34 -170 30 -200 Z" fill="{sc}"/>')
        p.append(f'<path d="M-40 -192 A40 40 0 0 1 40 -192 Q22 -216 0 -214 Q-22 -216 -40 -192 Z" fill="{sc}"/>')
        p.append('<circle cx="30" cy="-208" r="6" fill="#FFD93D"/>')  # scarf pin
    else:
        p.append(f'<path d="M-37 -190 A37 37 0 0 1 37 -190 Q19 -210 0 -207 Q-19 -210 -37 -190 Z" fill="{c["hair"]}"/>')
        if name == "sam":
            p.append(f'<circle cx="-14" cy="-220" r="11" fill="{c["hair"]}"/><circle cx="8" cy="-224" r="12" fill="{c["hair"]}"/>')
        if name == "david":
            p.append('<path d="M-20 -216 A21 15 0 0 1 20 -216 Q0 -206 -20 -216 Z" fill="#3E6FB0"/>')  # kippah
    # face
    if mouth == "laugh":
        p.append('<path d="M-20 -192 q6 -7 12 0 M8 -192 q6 -7 12 0" stroke="#3B2A20" stroke-width="4" fill="none"/>')
        p.append('<ellipse cx="0" cy="-168" rx="13" ry="11" fill="#7A2E2E"/><ellipse cx="0" cy="-162" rx="8" ry="5" fill="#FF8FA3"/>')
    elif mouth == "o":
        p.append('<circle cx="-14" cy="-190" r="4.5" fill="#3B2A20"/><circle cx="14" cy="-190" r="4.5" fill="#3B2A20"/>')
        p.append('<circle cx="0" cy="-168" r="8" fill="#7A2E2E"/>')
    else:
        p.append('<circle cx="-14" cy="-190" r="4.5" fill="#3B2A20"/><circle cx="14" cy="-190" r="4.5" fill="#3B2A20"/>')
        p.append('<path d="M-13 -172 q13 12 26 0" stroke="#3B2A20" stroke-width="4" fill="none"/>')
    p.append(f'<circle cx="-24" cy="-176" r="7" fill="{CHEEK}" opacity="0.8"/><circle cx="24" cy="-176" r="7" fill="{CHEEK}" opacity="0.8"/>')
    sx = -s if flip else s
    return f'<g transform="translate({x} {base}) scale({sx} {s})">' + "".join(p) + "</g>"

# ---------- scenery helpers ----------
def sun(x, y, r=42):
    rays = "".join(
        f'<line x1="{x}" y1="{y-r-22}" x2="{x}" y2="{y-r-6}" stroke="{SUNRAY}" stroke-width="7" transform="rotate({a} {x} {y})"/>'
        for a in range(0, 360, 45))
    return (rays + f'<circle cx="{x}" cy="{y}" r="{r}" fill="{SUN}"/>'
            f'<circle cx="{x-14}" cy="{y-4}" r="4.5" fill="{SUNDARK}"/><circle cx="{x+14}" cy="{y-4}" r="4.5" fill="{SUNDARK}"/>'
            f'<path d="M{x-13} {y+10} q13 12 26 0" stroke="{SUNDARK}" stroke-width="4" fill="none"/>'
            f'<circle cx="{x-26}" cy="{y+8}" r="7" fill="{CHEEK}" opacity="0.8"/><circle cx="{x+26}" cy="{y+8}" r="7" fill="{CHEEK}" opacity="0.8"/>')

def cloud(x, y, s=1.0, fill="#FFFFFF"):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="{fill}" opacity="0.95">'
            '<ellipse cx="0" cy="0" rx="58" ry="26"/><ellipse cx="-34" cy="-14" rx="34" ry="24"/>'
            '<ellipse cx="20" cy="-20" rx="40" ry="28"/></g>')

def flower(x, y, color="#FF8FA3", s=1.0):
    petals = "".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{7*s}" fill="{color}"/>'
                     for dx, dy in ((0,-9),(9,0),(0,9),(-9,0)))
    return (f'<line x1="{x}" y1="{y+8*s}" x2="{x}" y2="{y+30*s}" stroke="#4E9B5F" stroke-width="{4*s}"/>'
            + petals + f'<circle cx="{x}" cy="{y}" r="{5*s}" fill="{SUNRAY}"/>')

def tree(x, base, s=1.0):
    return (f'<g transform="translate({x} {base}) scale({s})">'
            f'<path d="M-16 0 q6 -90 2 -150 l26 0 q-2 70 8 150 Z" fill="{WOOD}"/>'
            '<circle cx="-58" cy="-178" r="58" fill="#6FCF97"/><circle cx="52" cy="-190" r="64" fill="#57B87E"/>'
            '<circle cx="0" cy="-232" r="70" fill="#7EDBA4"/>'
            '<circle cx="-30" cy="-210" r="8" fill="#FF8FA3"/><circle cx="38" cy="-168" r="8" fill="#FF8FA3"/>'
            '<circle cx="6" cy="-252" r="8" fill="#FFD93D"/></g>')

def outdoor(w, h, ground_y, sun_xy=(96, 104), clouds=((430, 96, 0.9), (210, 170, 0.65)), flowers=True):
    parts = [f'<rect width="{w}" height="{h}" fill="url(#sky)"/>', sun(*sun_xy)]
    parts += [cloud(x, y, s) for x, y, s in clouds]
    parts.append(f'<rect x="0" y="{ground_y}" width="{w}" height="{h-ground_y}" fill="{GROUND}"/>')
    parts.append(f'<ellipse cx="{w*0.25}" cy="{ground_y+6}" rx="{w*0.42}" ry="26" fill="#A5E3AC"/>')
    if flowers:
        cols = ["#FF8FA3", "#FFD93D", "#C39BD3", "#FF8FA3", "#FFFFFF"]
        for i, fx in enumerate(range(50, w - 30, 105)):
            parts.append(flower(fx, ground_y + 62 + (i % 3) * 34, cols[i % len(cols)]))
    return "".join(parts)

def indoor(w, h, floor_y=470, window=True):
    parts = [f'<rect width="{w}" height="{h}" fill="#FFF1D6"/>',
             f'<rect x="0" y="{floor_y}" width="{w}" height="{h-floor_y}" fill="#E8B98A"/>']
    for fx in range(0, w, 100):
        parts.append(f'<line x1="{fx}" y1="{floor_y}" x2="{fx-40}" y2="{h}" stroke="#D9A26E" stroke-width="4"/>')
    parts.append(f'<ellipse cx="{w/2}" cy="{h-52}" rx="{w*0.36}" ry="40" fill="#F6C6C6"/>')
    parts.append(f'<ellipse cx="{w/2}" cy="{h-52}" rx="{w*0.27}" ry="29" fill="#F9DCDC"/>')
    if window:
        parts.append(f'<g transform="translate({w-150} 128)"><rect x="-72" y="-82" width="144" height="164" rx="14" fill="#BFE8FF"/>'
                     '<circle cx="-34" cy="-42" r="22" fill="#FFD93D"/>'
                     '<ellipse cx="30" cy="18" rx="40" ry="17" fill="#FFFFFF"/><ellipse cx="-18" cy="52" rx="46" ry="16" fill="#FFFFFF" opacity="0.9"/>'
                     f'<rect x="-72" y="-82" width="144" height="164" rx="14" fill="none" stroke="{WOOD}" stroke-width="10"/>'
                     f'<line x1="0" y1="-82" x2="0" y2="82" stroke="{WOOD}" stroke-width="8"/>'
                     f'<line x1="-72" y1="0" x2="72" y2="0" stroke="{WOOD}" stroke-width="8"/></g>')
    # bunting
    bunt = "".join(f'<path d="M{60+i*86} {44+((i%2)*10)} l40 0 l-20 34 Z" fill="{c}"/>'
                   for i, c in enumerate(["#FF8FA3", "#FFD93D", "#6FCF97", "#7FB3E8", "#C39BD3", "#FF8FA3"]))
    parts.append(f'<path d="M40 36 Q{w/2} 92 {w-40} 36" stroke="{WOOD_D}" stroke-width="4" fill="none"/>' + bunt)
    return "".join(parts)

def house(cx, base, s=1.0, door="closed"):
    p = [f'<rect x="72" y="-322" width="38" height="80" rx="6" fill="#C97B63"/>',
         f'<rect x="-130" y="-212" width="260" height="212" rx="12" fill="{CREAM}"/>',
         f'<polygon points="-158,-204 0,-322 158,-204" fill="{ROOF}"/>',
         f'<polygon points="-158,-204 0,-322 158,-204 132,-204 0,-296 -132,-204" fill="#C2433F"/>',
         # round window
         '<circle cx="-66" cy="-148" r="36" fill="#FFFFFF"/><circle cx="-66" cy="-148" r="28" fill="#BFE8FF"/>',
         f'<line x1="-94" y1="-148" x2="-38" y2="-148" stroke="{WOOD}" stroke-width="6"/>'
         f'<line x1="-66" y1="-176" x2="-66" y2="-120" stroke="{WOOD}" stroke-width="6"/>',
         # flower box
         f'<rect x="-100" y="-106" width="68" height="16" rx="6" fill="{WOOD}"/>']
    for fx, fc in ((-88, "#FF8FA3"), (-66, "#FFD93D"), (-44, "#FF8FA3")):
        p.append(f'<circle cx="{fx}" cy="-112" r="9" fill="{fc}"/>')
    door_shape = 'M34 0 L34 -118 Q34 -156 68 -156 Q102 -156 102 -118 L102 0 Z'
    if door == "open":
        p.append(f'<path d="{door_shape}" fill="#5B4030"/>')
        p.append(f'<polygon points="102,0 102,-140 148,-118 148,8" fill="{WOOD}"/>')
        p.append('<circle cx="112" cy="-66" r="6" fill="#F6B73C"/>')
        p.append('<ellipse cx="68" cy="-4" rx="52" ry="10" fill="#FFE9B8" opacity="0.85"/>')
    elif door == "closed":
        p.append(f'<path d="{door_shape}" fill="{WOOD}"/>')
        p.append(f'<line x1="57" y1="-148" x2="57" y2="0" stroke="{WOOD_D}" stroke-width="4"/>'
                 f'<line x1="80" y1="-148" x2="80" y2="0" stroke="{WOOD_D}" stroke-width="4"/>')
        p.append('<circle cx="90" cy="-72" r="7" fill="#F6B73C"/>')
        p.append('<circle cx="68" cy="-118" r="15" fill="#BFE8FF"/><circle cx="68" cy="-118" r="15" fill="none" stroke="#FFFFFF" stroke-width="5"/>')
    # step + bushes
    p.append('<ellipse cx="68" cy="4" rx="56" ry="11" fill="#D9C7A7"/>')
    p.append('<circle cx="-122" cy="-16" r="30" fill="#6FCF97"/><circle cx="-92" cy="-8" r="24" fill="#57B87E"/>')
    p.append('<circle cx="128" cy="-14" r="28" fill="#6FCF97"/><circle cx="-122" cy="-30" r="7" fill="#FF8FA3"/>'
             '<circle cx="128" cy="-28" r="7" fill="#FFD93D"/>')
    return f'<g transform="translate({cx} {base}) scale({s})">' + "".join(p) + "</g>"

# ---------- props ----------
def heart(x, y, s=1.0, color="#FF6B81"):
    return (f'<path d="M{x} {y+16*s} C{x-26*s} {y-4*s} {x-16*s} {y-24*s} {x} {y-10*s} '
            f'C{x+16*s} {y-24*s} {x+26*s} {y-4*s} {x} {y+16*s} Z" fill="{color}"/>')

def bubble(x, y, kind="heart"):
    tail = f'<polygon points="{x-14},{y+34} {x+16},{y+34} {x-2},{y+62}" fill="#FFFFFF"/>'
    body = f'<rect x="{x-52}" y="{y-40}" width="104" height="76" rx="34" fill="#FFFFFF"/>'
    if kind == "heart":
        inner = heart(x, y - 2, 1.15)
    elif kind == "sun":
        inner = sun(x, y - 2, 17)
    else:  # dots
        inner = "".join(f'<circle cx="{x+dx}" cy="{y-2}" r="8" fill="{c}"/>'
                        for dx, c in ((-26, "#FF8FA3"), (0, "#F6B73C"), (26, "#6FCF97")))
    return tail + body + inner

def knock(x, y):
    p = []
    for r in (26, 46, 66):
        p.append(f'<path d="M{x+r*0.7} {y-r*0.7} A{r} {r} 0 0 1 {x+r*0.7} {y+r*0.7}" stroke="#E67E22" stroke-width="8" fill="none"/>')
    for dx, dy in ((-6, -64), (34, -52), (44, 44)):
        p.append(f'<path d="M{x+dx} {y+dy-12} L{x+dx+4} {y+dy-3} L{x+dx+13} {y+dy} L{x+dx+4} {y+dy+3} '
                 f'L{x+dx} {y+dy+12} L{x+dx-4} {y+dy+3} L{x+dx-13} {y+dy} L{x+dx-4} {y+dy-3} Z" fill="{SUNRAY}"/>')
    return "".join(p)

def apple(x, y, s=1.0, color="#E94F4F"):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<circle cx="-11" cy="4" r="17" fill="{color}"/><circle cx="11" cy="4" r="17" fill="{color}"/>'
            f'<path d="M0 -8 q2 -14 10 -20" stroke="{WOOD_D}" stroke-width="5" fill="none"/>'
            '<ellipse cx="16" cy="-20" rx="12" ry="7" fill="#57B87E" transform="rotate(-24 16 -20)"/>'
            '<circle cx="-12" cy="-4" r="6" fill="#FFFFFF" opacity="0.45"/></g>')

def bread(x, y, s=1.0, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            '<ellipse cx="0" cy="0" rx="42" ry="24" fill="#E8A94E"/>'
            '<ellipse cx="0" cy="-6" rx="38" ry="19" fill="#F2BE6B"/>'
            '<path d="M-24 -14 q6 8 0 14 M0 -18 q6 8 0 14 M24 -14 q6 8 0 14" stroke="#C9822E" stroke-width="5" fill="none"/></g>')

def cheese(x, y, s=1.0, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            '<polygon points="-42,20 42,20 42,-22" fill="#FFD93D"/>'
            '<polygon points="-42,20 42,20 42,6 -20,6" fill="#F6B73C"/>'
            '<circle cx="18" cy="2" r="8" fill="#E8A94E"/><circle cx="-8" cy="12" r="6" fill="#E8A94E"/>'
            '<circle cx="30" cy="-10" r="5" fill="#E8A94E"/></g>')

def basket(cx, base, s=1.0, contents=""):
    return (f'<g transform="translate({cx} {base}) scale({s})">'
            f'<path d="M-62 -78 A62 62 0 0 1 62 -78" stroke="{WOOD_D}" stroke-width="9" fill="none"/>'
            + contents +
            '<path d="M-72 -78 L72 -78 L56 0 L-56 0 Z" fill="#C98F52"/>'
            '<path d="M-66 -52 L66 -52 M-61 -26 L61 -26" stroke="#A96F35" stroke-width="6"/>'
            '<path d="M-36 -78 L-30 0 M0 -78 L0 0 M36 -78 L30 0" stroke="#A96F35" stroke-width="6"/>'
            '<rect x="-76" y="-90" width="152" height="16" rx="8" fill="#A96F35"/></g>')

def crate(x, y, w=150, h=64):
    return (f'<g transform="translate({x} {y})"><rect x="{-w/2}" y="{-h}" width="{w}" height="{h}" rx="8" fill="#C98F52"/>'
            f'<line x1="{-w/2}" y1="{-h*0.55}" x2="{w/2}" y2="{-h*0.55}" stroke="#A96F35" stroke-width="6"/>'
            f'<line x1="{-w/6}" y1="{-h}" x2="{-w/6}" y2="0" stroke="#A96F35" stroke-width="6"/>'
            f'<line x1="{w/6}" y1="{-h}" x2="{w/6}" y2="0" stroke="#A96F35" stroke-width="6"/></g>')

def stall(cx, base, s, kind):
    p = [f'<rect x="-150" y="-250" width="14" height="250" fill="{WOOD}"/>',
         f'<rect x="136" y="-250" width="14" height="250" fill="{WOOD}"/>']
    # striped awning
    cols = ["#E94F4F", "#FFFFFF"] if kind == "apples" else ["#1FA8A0", "#FFFFFF"]
    for i in range(8):
        x0 = -176 + i * 44
        p.append(f'<polygon points="{x0},-246 {x0+44},-246 {x0+52},-196 {x0-8},-196" fill="{cols[i%2]}"/>')
        p.append(f'<circle cx="{x0+22}" cy="-196" r="15" fill="{cols[i%2]}"/>')
    # goods on counter
    if kind == "apples":
        for i, gx in enumerate(range(-120, 130, 48)):
            p.append(apple(gx, -128 - (i % 2) * 8, 1.05))
        for gx in range(-96, 110, 48):
            p.append(apple(gx, -162, 1.0, "#F2784B" if gx % 96 == 0 else "#E94F4F"))
    else:
        p.append(bread(-96, -140, 1.05, -6)); p.append(bread(-30, -146, 1.05, 5)); p.append(bread(-64, -176, 1.0, 0))
        p.append(cheese(62, -138, 1.1)); p.append(cheese(112, -134, 0.95)); p.append(cheese(86, -172, 0.95))
    p.append(f'<rect x="-168" y="-116" width="336" height="22" rx="8" fill="{WOOD}"/>')
    p.append(f'<rect x="-150" y="-94" width="300" height="94" fill="#F2D8AE"/>')
    p.append(f'<rect x="-150" y="-94" width="300" height="20" fill="{cols[0]}" opacity="0.85"/>')
    return f'<g transform="translate({cx} {base}) scale({s})">' + "".join(p) + "</g>"

def table(cx, top_y, w=380):
    return (f'<rect x="{cx-w/2-14}" y="{top_y}" width="{w+28}" height="24" rx="12" fill="{WOOD}"/>'
            f'<rect x="{cx-w/2+16}" y="{top_y+24}" width="20" height="104" fill="{WOOD_D}"/>'
            f'<rect x="{cx+w/2-36}" y="{top_y+24}" width="20" height="104" fill="{WOOD_D}"/>'
            f'<path d="M{cx-w/2} {top_y+24} L{cx+w/2} {top_y+24} L{cx+w/2-26} {top_y+66} '
            f'Q{cx} {top_y+84} {cx-w/2+26} {top_y+66} Z" fill="#FFFFFF" opacity="0.9"/>')

def cup(x, y, color="#7FB3E8", s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            '<path d="M-10 -52 q6 -12 0 -24 M12 -52 q6 -12 0 -24" stroke="#C9D6DF" stroke-width="5" fill="none"/>'
            f'<path d="M-30 -44 L30 -44 L24 0 L-24 0 Z" fill="{color}"/>'
            f'<path d="M30 -36 q26 4 0 28" stroke="{color}" stroke-width="8" fill="none"/>'
            '<ellipse cx="0" cy="-44" rx="30" ry="7" fill="#B06A2E"/></g>')

def teapot(x, y, s=1.0, rot=0, color="#E94F4F"):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<path d="M44 -18 q40 -6 34 26" stroke="{color}" stroke-width="13" fill="none"/>'
            f'<path d="M-46 -26 L-84 -52 L-76 -14 Z" fill="{color}"/>'
            f'<ellipse cx="0" cy="0" rx="54" ry="42" fill="{color}"/>'
            '<ellipse cx="-16" cy="-14" rx="16" ry="10" fill="#FFFFFF" opacity="0.35"/>'
            f'<path d="M-24 -38 Q0 -58 24 -38 Z" fill="{color}"/><circle cx="0" cy="-54" r="9" fill="{SUNRAY}"/></g>')

def drops(x, y):
    return "".join(f'<path d="M{x+dx} {y+dy} q8 14 0 20 q-8 -6 0 -20" fill="#7FB3E8"/>'
                   for dx, dy in ((-30, 0), (0, 26), (32, 4), (-8, 58)))

def pot(cx, base, s=1.0):
    steam = "".join(f'<path d="M{cx+dx*s} {base-128*s} q12 {-26*s} 0 {-48*s}" stroke="#C9D6DF" stroke-width="{7*s}" fill="none"/>'
                    for dx in (-44, 0, 44))
    return (steam + f'<g transform="translate({cx} {base}) scale({s})">'
            '<path d="M-84 -96 L84 -96 L72 0 L-72 0 Z" fill="#5B7C99"/>'
            '<ellipse cx="0" cy="-96" rx="84" ry="16" fill="#F2A65A"/>'
            '<circle cx="-38" cy="-98" r="11" fill="#E94F4F"/><circle cx="8" cy="-102" r="12" fill="#6FCF97"/>'
            '<circle cx="44" cy="-97" r="10" fill="#FFD93D"/>'
            '<path d="M-84 -78 q-30 6 -24 30 M84 -78 q30 6 24 30" stroke="#47657F" stroke-width="11" fill="none"/>'
            '<rect x="-88" y="-110" width="176" height="15" rx="7" fill="#47657F"/></g>')

def paint_pot(x, y, color, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M-24 -38 L24 -38 L19 0 L-19 0 Z" fill="#FFFFFF"/>'
            f'<ellipse cx="0" cy="-38" rx="24" ry="7" fill="{color}"/>'
            f'<rect x="-22" y="-24" width="44" height="13" fill="{color}" opacity="0.75"/></g>')

def brush(x, y, rot=40, tip="#E94F4F", s=1.0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<rect x="-6" y="-64" width="12" height="58" rx="6" fill="{WOOD}"/>'
            '<rect x="-8" y="-12" width="16" height="14" fill="#B9C4CC"/>'
            f'<path d="M-8 2 L8 2 L0 30 Z" fill="{tip}"/></g>')

def palette(x, y, s=1.0):
    blobs = "".join(f'<circle cx="{dx}" cy="{dy}" r="11" fill="{c}"/>'
                    for dx, dy, c in ((-30,-14,"#E94F4F"),(0,-24,"#FFD93D"),(30,-14,"#57B87E"),
                                      (36,14,"#4A90D9"),(-36,12,"#8E5BB5")))
    return (f'<g transform="translate({x} {y}) scale({s})">'
            '<ellipse cx="0" cy="0" rx="58" ry="44" fill="#E8C48F"/>' + blobs +
            '<circle cx="12" cy="18" r="9" fill="#FFF1D6"/></g>')

def cat(x, y, s=1.0, color="#33302E"):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M34 6 q44 -6 38 -44" stroke="{color}" stroke-width="13" fill="none"/>'
            f'<ellipse cx="0" cy="0" rx="42" ry="30" fill="{color}"/>'
            f'<circle cx="-34" cy="-26" r="25" fill="{color}"/>'
            f'<polygon points="-54,-40 -50,-64 -34,-48" fill="{color}"/>'
            f'<polygon points="-30,-48 -16,-64 -12,-40" fill="{color}"/>'
            '<circle cx="-42" cy="-28" r="4" fill="#FFD93D"/><circle cx="-26" cy="-28" r="4" fill="#FFD93D"/>'
            '<path d="M-38 -16 q4 4 8 0" stroke="#FFB3A7" stroke-width="3" fill="none"/></g>')

def rainbow(cx, base_y, r=190):
    cols = ["#E94F4F", "#F2784B", "#FFD93D", "#57B87E", "#4A90D9", "#8E5BB5"]
    return "".join(f'<path d="M{cx-r+i*17} {base_y} A{r-i*17} {r-i*17} 0 0 1 {cx+r-i*17} {base_y}" '
                   f'stroke="{c}" stroke-width="17" fill="none"/>' for i, c in enumerate(cols))

def sparkles(points):
    out = []
    for x, y in points:
        out.append(f'<path d="M{x} {y-14} L{x+4} {y-4} L{x+14} {y} L{x+4} {y+4} L{x} {y+14} '
                   f'L{x-4} {y+4} L{x-14} {y} L{x-4} {y-4} Z" fill="{SUNRAY}"/>')
    return "".join(out)

# ---------- painting (paper on easel / framed) ----------
def painting_scene(x, y, w, h, stage, uid):
    """stage flags: roof, sky, tree, suncloud, cat, greensky, rainbow"""
    inner = []
    sky = "#BFE8FF" if stage.get("sky") else "#FFFFFF"
    if stage.get("greensky"):
        sky = "#7EDBA4"
    inner.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{sky}"/>')
    if stage.get("rainbow"):
        inner.append(rainbow(x + w/2, y + h*0.78, min(w, h) * 0.46))
    if stage.get("suncloud"):
        inner.append(sun(x + w*0.135, y + h*0.17, 27))
        inner.append(cloud(x + w*0.78, y + h*0.18, 0.62))
    inner.append(f'<rect x="{x}" y="{y+h*0.78}" width="{w}" height="{h*0.22}" fill="#8FD694"/>')
    if stage.get("tree"):
        inner.append(tree(x + w*0.85, y + h*0.86, 0.52))
    # the painted house
    roof = ROOF if stage.get("roof") else "#D9C7A7"
    hs = w / 485
    hx, hb = x + w*0.45, y + h*0.9
    inner.append(f'<g transform="translate({hx} {hb}) scale({hs})">'
                 f'<rect x="-130" y="-212" width="260" height="212" rx="12" fill="{CREAM}"/>'
                 f'<polygon points="-158,-204 0,-322 158,-204" fill="{roof}"/>'
                 '<circle cx="-66" cy="-148" r="34" fill="#FFFFFF"/><circle cx="-66" cy="-148" r="26" fill="#BFE8FF"/>'
                 f'<path d="M34 0 L34 -118 Q34 -156 68 -156 Q102 -156 102 -118 L102 0 Z" fill="{WOOD}"/>'
                 '<circle cx="90" cy="-72" r="7" fill="#F6B73C"/></g>')
    if stage.get("cat"):
        inner.append(cat(x + w*0.16, y + h*0.84, 0.85))
    for i, fx in enumerate(range(int(x+26), int(x+w-10), 62)):
        inner.append(flower(fx, y + h*0.9, ["#FF8FA3", "#FFD93D", "#C39BD3"][i % 3], 0.75))
    return (f'<clipPath id="pc{uid}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath>'
            f'<g clip-path="url(#pc{uid})">' + "".join(inner) + "</g>")

def easel_paper(cx, top, w, h, stage, uid):
    x, y = cx - w/2, top
    legs = (f'<path d="M{cx-w*0.32} {y+h} L{cx-w*0.44} {y+h+96} M{cx+w*0.32} {y+h} L{cx+w*0.44} {y+h+96} '
            f'M{cx} {y+h} L{cx} {y+h+96}" stroke="{WOOD_D}" stroke-width="13"/>'
            f'<rect x="{x-8}" y="{y+h+2}" width="{w+16}" height="16" rx="8" fill="{WOOD}"/>')
    paper = (f'<rect x="{x-10}" y="{y-10}" width="{w+20}" height="{h+20}" rx="10" fill="#FFFFFF"/>'
             + painting_scene(x, y, w, h, stage, uid)
             + f'<rect x="{x-10}" y="{y-10}" width="{w+20}" height="{h+20}" rx="10" fill="none" stroke="#E8D9B8" stroke-width="5"/>')
    return legs + paper

# ---------- document ----------
def doc(w, h, label, inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-label="{label}"><g stroke-linecap="round" stroke-linejoin="round">'
            f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{SKY1}"/><stop offset="1" stop-color="{SKY2}"/></linearGradient></defs>'
            + inner + "</g></svg>\n")

def page(label, inner):
    return doc(800, 600, label, inner)

def cover(label, inner):
    return doc(600, 800, label, inner)

# =====================================================================
# EPISODE 1 — Layla, greetings
# =====================================================================
def ep1():
    out = {}
    # cover: house + David + Layla + door/heart
    out["cover"] = cover("דוד ובן דוד עומר מנופפים לפני הבית עם גג אדום וניצוצות מעל הדלת",
        outdoor(600, 800, 600, (88, 100), ((452, 104, 0.85), (300, 176, 0.6)))
        + house(300, 618, 1.18, "open") + sparkles([(300, 196)])
        + person("david", 168, 748, 1.12, "wave") + person("omar", 428, 748, 1.12, "wave", flip=True)
        + sparkles([(96, 330), (508, 320), (300, 170)]))
    # 1 knock at door
    out["page-01"] = page("דוד שומע דפיקה בדלת הבית",
        outdoor(800, 600, 462, (92, 96), ((640, 92, 0.8),))
        + tree(96, 500, 0.72) + house(500, 548, 1.28, "closed")
        + knock(588, 438)
        + person("david", 238, 548, 1.12, "listen", mouth="o"))
    # 2 Layla at open door waving
    out["page-02"] = page("בן דוד עומר עומדת בדלת הפתוחה ומנופפת לדוד",
        outdoor(800, 600, 462, (92, 96), ((660, 88, 0.75),))
        + house(478, 548, 1.28, "open")
        + person("omar", 566, 548, 1.1, "wave")
        + person("david", 222, 548, 1.12, "wave", flip=True)
        + sparkles([(338, 196), (394, 130)]))
    # 3 introducing herself
    out["page-03"] = page("בן דוד עומר מציג את עצמו ודוד מחייך",
        outdoor(800, 600, 462, (706, 92), ((150, 96, 0.8),))
        + house(196, 520, 0.92, "open")
        + person("omar", 430, 552, 1.18, "intro")
        + person("david", 622, 552, 1.18, "stand", flip=True)
        + bubble(430, 196, "dots"))
    # 4 bubbles hearts/sun morning
    out["page-04"] = page("דוד ובן דוד עומר מברכים זה את זה בבוקר שמשי",
        outdoor(800, 600, 462, (400, 110), ((128, 110, 0.75), (672, 110, 0.75)))
        + person("david", 272, 552, 1.18, "wave", flip=True)
        + person("omar", 528, 552, 1.18, "wave")
        + bubble(212, 252, "sun") + bubble(592, 252, "dots"))
    # 5 tea cups on table
    out["page-05"] = page("דוד ובן דוד עומר שותים תה ליד השולחן",
        indoor(800, 600)
        + person("david", 196, 548, 1.12, "hold")
        + person("omar", 604, 548, 1.12, "hold", flip=True)
        + table(400, 428, 360)
        + teapot(400, 392, 0.95) + cup(296, 428, "#7FB3E8") + cup(504, 428, "#FF8FA3")
        + sparkles([(400, 196)]))
    # 6 mix-up: teapot upside down, laughing
    out["page-06"] = page("דוד מחזיק את הקומקום הפוך ושניהם צוחקים",
        indoor(800, 600)
        + person("david", 252, 548, 1.14, "laugh", mouth="laugh")
        + person("omar", 566, 548, 1.14, "laugh", mouth="laugh", flip=True)
        + table(408, 452, 320)
        + teapot(392, 300, 1.05, rot=168) + drops(392, 356)
        + cup(300, 452, "#7FB3E8") + cup(516, 452, "#FF8FA3")
        + sparkles([(150, 210), (660, 200), (408, 150)]))
    # 7 waving, sun, flowers
    garden = "".join(flower(x, 512 + (i % 2) * 36, c, 1.25)
                     for i, (x, c) in enumerate(zip(range(60, 770, 72),
                     ["#FF8FA3", "#FFD93D", "#C39BD3", "#FFFFFF"] * 3)))
    out["page-07"] = page("דוד ובן דוד עומר מנופפים בגינה מלאת פרחים",
        outdoor(800, 600, 448, (706, 96), ((170, 100, 0.85),), flowers=False)
        + tree(96, 500, 0.78)
        + person("david", 318, 540, 1.16, "both_wave")
        + person("omar", 512, 540, 1.16, "both_wave")
        + garden + sparkles([(415, 196), (330, 140), (502, 140)]))
    # 8 goodbye on path
    out["page-08"] = page("בן דוד עומר הולך בשביל ומנופפת להתראות לדוד",
        outdoor(800, 600, 462, (92, 96), ((520, 92, 0.8),))
        + '<path d="M252 548 Q430 520 800 600 L800 600 L300 600 Q268 572 252 548 Z" fill="#EBD9AE"/>'
        + house(210, 528, 1.02, "open")
        + person("david", 330, 548, 1.1, "wave")
        + person("omar", 622, 566, 1.14, "wave", flip=True)
        + sparkles([(478, 252), (540, 196)]))
    return out

# =====================================================================
# EPISODE 2 — cousin Sam, market
# =====================================================================
def ep2():
    out = {}
    basket_goods = apple(-38, -96, 1.0) + apple(4, -106, 1.05) + apple(42, -94, 0.95) + bread(0, -84, 0.8)
    out["cover"] = cover("דוד וסאם עם סל שוק מלא תפוחים ולחם לפני הבית",
        outdoor(600, 800, 600, (88, 100), ((452, 104, 0.85), (300, 176, 0.6)))
        + house(300, 618, 1.18, "closed")
        + person("david", 158, 742, 1.12, "wave")
        + person("sam", 442, 742, 1.12, "wave", flip=True)
        + basket(300, 778, 1.25, basket_goods))
    # 1 leaving house with basket
    out["page-01"] = page("דוד וסאם יוצאים מהבית עם סל לשוק",
        outdoor(800, 600, 462, (706, 92), ((150, 96, 0.8),))
        + '<path d="M240 548 Q470 522 800 592 L800 600 L280 600 Q256 574 240 548 Z" fill="#EBD9AE"/>'
        + house(208, 528, 1.0, "open")
        + person("david", 452, 552, 1.14, "carry")
        + person("sam", 642, 552, 1.14, "wave")
        + basket(528, 540, 0.95))
    # 2 apple stall, 3 apples counted
    out["page-02"] = page("דוכן תפוחים בשוק ושלושה תפוחים בארגז",
        outdoor(800, 600, 470, (92, 92), ((400, 84, 0.7),), flowers=False)
        + stall(540, 522, 1.06, "apples")
        + crate(540, 586, 210, 58)
        + apple(468, 522, 1.15) + apple(540, 514, 1.2) + apple(612, 522, 1.15)
        + person("david", 140, 552, 1.14, "wave")
        + person("sam", 268, 552, 1.14, "point"))
    # 3 bread + cheese stall
    out["page-03"] = page("דוכן לחם וגבינה בשוק",
        outdoor(800, 600, 470, (706, 92), ((300, 84, 0.7),), flowers=False)
        + stall(268, 522, 1.06, "bread")
        + crate(150, 586, 170, 54) + bread(118, 528, 0.95, -8) + bread(186, 530, 0.95, 8)
        + crate(392, 586, 170, 54) + cheese(356, 530, 0.95) + cheese(428, 532, 0.9)
        + person("david", 572, 552, 1.14, "point", flip=True)
        + person("sam", 694, 552, 1.14, "stand", flip=True))
    # 4 counting 5 apples into basket
    five = "".join(apple(x, y, 1.12) for x, y in
                   ((296, 300), (362, 268), (430, 258), (498, 268), (560, 302)))
    out["page-04"] = page("סופרים חמישה תפוחים לתוך הסל",
        outdoor(800, 600, 462, (92, 92), ((640, 92, 0.8),), flowers=False)
        + five + sparkles([(262, 238), (596, 232)])
        + basket(430, 566, 1.35, apple(-40, -96, 1.0) + apple(38, -96, 1.0))
        + person("david", 172, 552, 1.14, "point")
        + person("sam", 678, 552, 1.14, "reach", flip=True))
    # 5 tasting cheese/apple
    out["page-05"] = page("דוד טועם תפוח וסאם טועם גבינה ושניהם שמחים",
        outdoor(800, 600, 462, (400, 100), ((128, 104, 0.75), (672, 104, 0.75)))
        + person("david", 268, 552, 1.18, "taste")
        + person("sam", 532, 552, 1.18, "taste", flip=True)
        + apple(306, 372, 1.05) + cheese(494, 376, 1.0, -14)
        + sparkles([(400, 212)]) + sparkles([(168, 250), (634, 250), (400, 300)]))
    # 6 mix-up: basket full of 5 breads
    breads = (bread(-34, -136, 0.82, -14) + bread(34, -136, 0.82, 14) + bread(0, -148, 0.85, 0)
              + bread(-66, -106, 0.82, -30) + bread(66, -106, 0.82, 30))
    out["page-06"] = page("הסל מלא בחמישה לחמים ודוד וסאם צוחקים",
        outdoor(800, 600, 462, (92, 92), ((640, 92, 0.8),), flowers=False)
        + person("david", 176, 552, 1.14, "laugh", mouth="laugh")
        + person("sam", 632, 552, 1.14, "laugh", mouth="laugh", flip=True)
        + basket(404, 566, 1.4, breads)
        + sparkles([(404, 210), (292, 268), (518, 268)]))
    # 7 cooking pot at home
    out["page-07"] = page("דוד וסאם מבשלים בסיר גדול בבית",
        indoor(800, 600)
        + person("david", 196, 548, 1.12, "stir")
        + person("sam", 612, 548, 1.12, "hold", flip=True)
        + table(404, 470, 360)
        + pot(404, 470, 1.12)
        + '<line x1="268" y1="428" x2="356" y2="356" stroke="#7A5138" stroke-width="11"/>'
        + cheese(548, 446, 0.9) + apple(262, 448, 0.95))
    # 8 meal table waving
    out["page-08"] = page("דוד וסאם ליד שולחן הארוחה מנופפים",
        indoor(800, 600)
        + person("david", 178, 548, 1.12, "wave")
        + person("sam", 622, 548, 1.12, "wave", flip=True)
        + table(400, 436, 380)
        + '<ellipse cx="300" cy="432" rx="46" ry="13" fill="#FFFFFF"/>' + bread(300, 416, 0.85)
        + '<ellipse cx="400" cy="436" rx="46" ry="13" fill="#FFFFFF"/>' + cheese(400, 420, 0.9)
        + '<ellipse cx="500" cy="432" rx="46" ry="13" fill="#FFFFFF"/>' + apple(500, 414, 0.95)
        + sparkles([(400, 190)]))
    return out

# =====================================================================
# EPISODE 3 — Nur, colors
# =====================================================================
def ep3():
    out = {}
    full = dict(roof=True, sky=True, tree=True, suncloud=True, rainbow=True)
    out["cover"] = cover("דוד ודודה סלמה לפני הבית עם קשת בענן וצבעים",
        outdoor(600, 800, 600, (88, 100), ((470, 110, 0.7),))
        + rainbow(300, 470, 248)
        + house(300, 618, 1.18, "open")
        + person("david", 158, 748, 1.12, "wave")
        + person("salma", 442, 748, 1.12, "wave", flip=True)
        + paint_pot(252, 782, "#E94F4F", 1.05) + paint_pot(306, 786, "#FFD93D", 1.05)
        + paint_pot(360, 782, "#4A90D9", 1.05) + palette(442, 668, 0.8))
    # 1 Nur with bag of paints at door
    bag = ('<g transform="translate(648 520)"><path d="M-52 -96 L52 -96 L42 26 L-42 26 Z" fill="#F2784B"/>'
           '<path d="M-52 -96 L52 -96 L48 -58 L-48 -58 Z" fill="#E94F4F"/>'
           '<path d="M-30 -96 Q0 -140 30 -96" stroke="#7A5138" stroke-width="9" fill="none"/>'
           + paint_pot(-27, -116, "#4A90D9", 0.95) + paint_pot(25, -116, "#FFD93D", 0.95)
            + brush(0, -138, 18, "#57B87E", 0.95) + '</g>')
    out["page-01"] = page("דודה סלמה מגיעה לדלת עם תיק צבעים",
        outdoor(800, 600, 462, (92, 96), ((660, 88, 0.75),))
        + house(400, 548, 1.28, "open")
        + person("david", 168, 548, 1.12, "wave")
        + person("salma", 560, 552, 1.12, "carry")
        + bag + sparkles([(296, 142)]))
    # 2 painting red roof on big paper
    out["page-02"] = page("דודה סלמה צובעת את גג הבית באדום על נייר גדול",
        outdoor(800, 600, 470, (92, 92), ((676, 92, 0.7),), flowers=False)
        + easel_paper(392, 96, 380, 320, dict(roof=True), 2)
        + person("salma", 648, 556, 1.14, "paint", flip=True)
        + brush(522, 322, 125, "#E94F4F", 0.95)
        + person("david", 140, 556, 1.14, "point")
        + paint_pot(392, 540, "#E94F4F", 1.1) + paint_pot(452, 540, "#4A90D9", 1.1))
    # 3 blue sky + green tree
    out["page-03"] = page("בציור שמיים כחולים ועץ ירוק",
        outdoor(800, 600, 470, (706, 92), ((130, 92, 0.7),), flowers=False)
        + easel_paper(392, 96, 380, 320, dict(roof=True, sky=True, tree=True), 3)
        + person("salma", 648, 556, 1.14, "paint", flip=True)
        + brush(528, 328, 125, "#57B87E", 0.95)
        + person("david", 140, 556, 1.14, "point")
        + paint_pot(362, 540, "#4A90D9", 1.1) + paint_pot(424, 540, "#57B87E", 1.1))
    # 4 yellow sun + white cloud
    out["page-04"] = page("בציור שמש צהובה וענן לבן",
        outdoor(800, 600, 470, (92, 92), ((676, 92, 0.7),), flowers=False)
        + easel_paper(392, 96, 380, 320, dict(roof=True, sky=True, tree=True, suncloud=True), 4)
        + person("salma", 150, 556, 1.14, "paint")
        + brush(254, 336, -150, "#FFD93D", 1.0)
        + person("david", 650, 556, 1.14, "point", flip=True)
        + paint_pot(362, 540, "#FFD93D", 1.1) + paint_pot(424, 540, "#FFFFFF", 1.1))
    # 5 black cat hiding in painting
    out["page-05"] = page("חתול שחור מתחבא בציור",
        outdoor(800, 600, 470, (706, 92), ((130, 92, 0.7),), flowers=False)
        + easel_paper(392, 96, 380, 320, dict(roof=True, sky=True, tree=True, suncloud=True, cat=True), 5)
        + person("david", 140, 556, 1.14, "surprise", mouth="o")
        + person("salma", 650, 556, 1.14, "point", flip=True)
        + sparkles([(262, 330), (392, 120)]))
    # 6 green sky mix-up, laughing
    out["page-06"] = page("השמיים בציור נצבעו בירוק ושניהם צוחקים",
        outdoor(800, 600, 470, (92, 92), ((676, 92, 0.7),), flowers=False)
        + easel_paper(392, 96, 380, 320, dict(roof=True, sky=True, tree=True, suncloud=True, cat=True, greensky=True), 6)
        + person("david", 140, 556, 1.14, "laugh", mouth="laugh")
        + person("salma", 650, 556, 1.14, "laugh", mouth="laugh", flip=True)
        + paint_pot(392, 542, "#57B87E", 1.2)
        + '<ellipse cx="392" cy="548" rx="58" ry="12" fill="#57B87E" opacity="0.65"/>')
    # 7 rainbow over house painting
    out["page-07"] = page("קשת בענן מעל הבית בציור",
        outdoor(800, 600, 470, (706, 92), ((130, 92, 0.7),), flowers=False)
        + easel_paper(392, 96, 380, 320, dict(full, cat=True), 7)
        + person("david", 140, 556, 1.14, "both_wave")
        + person("salma", 650, 556, 1.14, "paint", flip=True)
        + brush(528, 328, 125, "#8E5BB5", 0.95)
        + sparkles([(216, 140), (574, 130)]))
    # 8 painting hung on wall, waving
    framed = (f'<rect x="238" y="86" width="324" height="264" rx="12" fill="{WOOD}"/>'
              f'<rect x="252" y="100" width="296" height="236" fill="#FFFFFF"/>'
              + painting_scene(252, 100, 296, 236, dict(full, cat=True), 8))
    out["page-08"] = page("הציור תלוי על הקיר ודוד ודודה סלמה מנופפים",
        indoor(800, 600, window=False)
        + framed
        + person("david", 150, 552, 1.14, "wave")
        + person("salma", 650, 552, 1.14, "wave", flip=True)
        + sparkles([(400, 404)]))
    return out

EPISODES = {
    "davids-guest-1-hello": ep1(),
    "davids-guest-2-market": ep2(),
    "davids-guest-3-colors": ep3(),
}

if __name__ == "__main__":
    for slug, files in EPISODES.items():
        d = os.path.join(BASE, slug)
        os.makedirs(d, exist_ok=True)
        for name, svg in files.items():
            with open(os.path.join(d, name + ".svg"), "w", encoding="utf-8") as f:
                f.write(svg)
            print(slug, name + ".svg", len(svg.encode("utf-8")))
