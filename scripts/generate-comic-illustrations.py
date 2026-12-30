#!/usr/bin/env python3
"""Original SVG illustrations for the first kids' comic, "David Listens"
(האוזניים של דוד) — a Sipurei Dod original about really listening.

Consistent, modest family characters drawn for this story:
- Uncle David: kippah, beard, long-sleeved teal shirt, brown trousers.
- His niece Yael: long purple dress with long sleeves, braid, headband.
- Cousin Noa (panel 9): long teal dress, long sleeves, bun.

Speech bubbles and captions are HTML overlays in the comic reader (so
they switch language), therefore the top of every panel stays sky.
"""
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "stories", "david-listens-comic")
os.makedirs(OUT, exist_ok=True)

SKIN = "#F2C49B"
SKIN2 = "#E8B088"


def mouth(expr, cx, cy, s=1.0):
    if expr == "smile":
        return f'<path d="M{cx-14*s} {cy} q {14*s} {14*s} {28*s} 0" stroke="#7A4A21" stroke-width="{4*s}" fill="none"/>'
    if expr == "big":
        return f'<path d="M{cx-16*s} {cy-2*s} q {16*s} {22*s} {32*s} 0 z" fill="#8A4B2A"/>'
    if expr == "sad":
        return f'<path d="M{cx-13*s} {cy+10*s} q {13*s} {-12*s} {26*s} 0" stroke="#7A4A21" stroke-width="{4*s}" fill="none"/>'
    if expr == "o":
        return f'<ellipse cx="{cx}" cy="{cy+4*s}" rx="{8*s}" ry="{11*s}" fill="#8A4B2A"/>'
    return f'<line x1="{cx-11*s}" y1="{cy+4*s}" x2="{cx+11*s}" y2="{cy+4*s}" stroke="#7A4A21" stroke-width="{4*s}"/>'


def eyes(expr, cx, cy, s=1.0):
    if expr == "sad":
        return (f'<path d="M{cx-24*s} {cy-8*s} l {14*s} {6*s}" stroke="#5B3A1E" stroke-width="{3.5*s}"/>'
                f'<path d="M{cx+24*s} {cy-8*s} l {-14*s} {6*s}" stroke="#5B3A1E" stroke-width="{3.5*s}"/>'
                f'<circle cx="{cx-16*s}" cy="{cy+4*s}" r="{4*s}" fill="#3A2A1A"/>'
                f'<circle cx="{cx+16*s}" cy="{cy+4*s}" r="{4*s}" fill="#3A2A1A"/>')
    if expr == "closed":  # listening happily, eyes soft
        return (f'<path d="M{cx-24*s} {cy} q {8*s} {7*s} {16*s} 0" stroke="#3A2A1A" stroke-width="{4*s}" fill="none"/>'
                f'<path d="M{cx+8*s} {cy} q {8*s} {7*s} {16*s} 0" stroke="#3A2A1A" stroke-width="{4*s}" fill="none"/>')
    return (f'<circle cx="{cx-16*s}" cy="{cy}" r="{4.5*s}" fill="#3A2A1A"/>'
            f'<circle cx="{cx+16*s}" cy="{cy}" r="{4.5*s}" fill="#3A2A1A"/>')


def david(x, y, s=1.0, expr="smile", arm="down"):
    """Uncle David standing; (x, y) = ground point under his feet."""
    arms = {
        "down": f'<path d="M{x-52*s} {y-196*s} q {-26*s} {52*s} {-14*s} {96*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
                f'<path d="M{x+52*s} {y-196*s} q {26*s} {52*s} {14*s} {96*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
                f'<circle cx="{x-66*s}" cy="{y-96*s}" r="{13*s}" fill="{SKIN}"/>'
                f'<circle cx="{x+66*s}" cy="{y-96*s}" r="{13*s}" fill="{SKIN}"/>',
        "wave": f'<path d="M{x-52*s} {y-196*s} q {-26*s} {52*s} {-14*s} {96*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
                f'<path d="M{x+52*s} {y-200*s} q {44*s} {-30*s} {40*s} {-78*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
                f'<circle cx="{x-66*s}" cy="{y-96*s}" r="{13*s}" fill="{SKIN}"/>'
                f'<circle cx="{x+92*s}" cy="{y-282*s}" r="{13*s}" fill="{SKIN}"/>',
        "ear": f'<path d="M{x-52*s} {y-196*s} q {-26*s} {52*s} {-14*s} {96*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
               f'<path d="M{x+52*s} {y-200*s} q {40*s} {-16*s} {34*s} {-58*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
               f'<circle cx="{x-66*s}" cy="{y-96*s}" r="{13*s}" fill="{SKIN}"/>'
               f'<circle cx="{x+84*s}" cy="{y-262*s}" r="{13*s}" fill="{SKIN}"/>',
        "open": f'<path d="M{x-52*s} {y-196*s} q {-48*s} {10*s} {-64*s} {52*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
                f'<path d="M{x+52*s} {y-196*s} q {48*s} {10*s} {64*s} {52*s}" stroke="#0F766E" stroke-width="{26*s}" fill="none"/>'
                f'<circle cx="{x-118*s}" cy="{y-140*s}" r="{13*s}" fill="{SKIN}"/>'
                f'<circle cx="{x+118*s}" cy="{y-140*s}" r="{13*s}" fill="{SKIN}"/>',
    }[arm]
    return f'''<g>
<ellipse cx="{x}" cy="{y+6*s}" rx="{78*s}" ry="{13*s}" fill="#000" opacity="0.12"/>
<path d="M{x-34*s} {y-118*s} h{26*s} l{4*s} {112*s} h{-34*s} z" fill="#7C5A3A"/>
<path d="M{x+8*s} {y-118*s} h{26*s} l{4*s} {112*s} h{-34*s} z" fill="#7C5A3A"/>
<ellipse cx="{x-26*s}" cy="{y-2*s}" rx="{24*s}" ry="{9*s}" fill="#4A3220"/>
<ellipse cx="{x+26*s}" cy="{y-2*s}" rx="{24*s}" ry="{9*s}" fill="#4A3220"/>
{arms}
<path d="M{x-56*s} {y-112*s} q {-6*s} {-96*s} {16*s} {-112*s} h{80*s} q {22*s} {16*s} {16*s} {112*s} z" fill="#14B8A6"/>
<rect x="{x-56*s}" y="{y-128*s}" width="{112*s}" height="{14*s}" fill="#0F766E"/>
<circle cx="{x}" cy="{y-268*s}" r="{46*s}" fill="{SKIN}"/>
<path d="M{x-44*s} {y-252*s} q {6*s} {52*s} {44*s} {54*s} q {38*s} {-2*s} {44*s} {-54*s} q {-16*s} {26*s} {-44*s} {26*s} q {-28*s} {0} {-44*s} {-26*s} z" fill="#6B4A2F"/>
<path d="M{x-46*s} {y-292*s} a {46*s} {46*s} 0 0 1 {92*s} 0 l {-8*s} {10*s} a {40*s} {40*s} 0 0 0 {-76*s} 0 z" fill="#5B3A1E"/>
<path d="M{x-30*s} {y-306*s} a {34*s} {20*s} 0 0 1 {60*s} 0 z" fill="#1E3A5F"/>
{eyes(expr, x, y - 272 * s, s)}
{circle_cheeks(x, y - 254 * s, s)}
{mouth(expr, x, y - 248 * s, s)}
</g>'''


def circle_cheeks(cx, cy, s=1.0):
    return (f'<circle cx="{cx-30*s}" cy="{cy}" r="{8*s}" fill="#F4A261" opacity="0.55"/>'
            f'<circle cx="{cx+30*s}" cy="{cy}" r="{8*s}" fill="#F4A261" opacity="0.55"/>')


def girl(x, y, s=1.0, expr="smile", arm="down", dress="#8B5CF6", dark="#7C3AED", hair="#4A2C14", bun=False):
    """A young girl in a long dress with long sleeves; (x, y) = feet."""
    arms = {
        "down": f'<path d="M{x-38*s} {y-150*s} q {-22*s} {42*s} {-12*s} {78*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
                f'<path d="M{x+38*s} {y-150*s} q {22*s} {42*s} {12*s} {78*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
                f'<circle cx="{x-50*s}" cy="{y-68*s}" r="{10*s}" fill="{SKIN2}"/>'
                f'<circle cx="{x+50*s}" cy="{y-68*s}" r="{10*s}" fill="{SKIN2}"/>',
        "up": f'<path d="M{x-38*s} {y-154*s} q {-38*s} {-26*s} {-36*s} {-66*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
              f'<path d="M{x+38*s} {y-154*s} q {38*s} {-26*s} {36*s} {-66*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
              f'<circle cx="{x-74*s}" cy="{y-224*s}" r="{10*s}" fill="{SKIN2}"/>'
              f'<circle cx="{x+74*s}" cy="{y-224*s}" r="{10*s}" fill="{SKIN2}"/>',
        "tell": f'<path d="M{x-38*s} {y-150*s} q {-34*s} {6*s} {-48*s} {38*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
                f'<path d="M{x+38*s} {y-154*s} q {36*s} {-12*s} {44*s} {-48*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
                f'<circle cx="{x-88*s}" cy="{y-108*s}" r="{10*s}" fill="{SKIN2}"/>'
                f'<circle cx="{x+84*s}" cy="{y-206*s}" r="{10*s}" fill="{SKIN2}"/>',
        "water": f'<path d="M{x-38*s} {y-150*s} q {-22*s} {42*s} {-12*s} {78*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
                 f'<path d="M{x+38*s} {y-150*s} q {40*s} {18*s} {58*s} {52*s}" stroke="{dark}" stroke-width="{20*s}" fill="none"/>'
                 f'<circle cx="{x-50*s}" cy="{y-68*s}" r="{10*s}" fill="{SKIN2}"/>'
                 f'<circle cx="{x+98*s}" cy="{y-94*s}" r="{10*s}" fill="{SKIN2}"/>',
    }[arm]
    hair_shape = (
        f'<circle cx="{x}" cy="{y-248*s}" r="{17*s}" fill="{hair}"/>'
        f'<path d="M{x-38*s} {y-196*s} a {38*s} {38*s} 0 0 1 {76*s} 0 l {-6*s} {-16*s} a {34*s} {34*s} 0 0 0 {-64*s} 0 z" fill="{hair}"/>'
        if bun else
        f'<path d="M{x-40*s} {y-188*s} a {40*s} {40*s} 0 0 1 {80*s} 0 l {-8*s} {-20*s} a {34*s} {34*s} 0 0 0 {-64*s} 0 z" fill="{hair}"/>'
        f'<path d="M{x+34*s} {y-196*s} q {18*s} {44*s} {8*s} {86*s} l {-16*s} {-4*s} q {8*s} {-40*s} {-4*s} {-76*s} z" fill="{hair}"/>'
        f'<circle cx="{x+34*s}" cy="{y-106*s}" r="{8*s}" fill="#F59E0B"/>'
        f'<path d="M{x-36*s} {y-214*s} a {40*s} {40*s} 0 0 1 {72*s} 0 l {-4*s} {9*s} a {36*s} {36*s} 0 0 0 {-64*s} 0 z" fill="#F59E0B"/>'
    )
    return f'''<g>
<ellipse cx="{x}" cy="{y+5*s}" rx="{62*s}" ry="{11*s}" fill="#000" opacity="0.12"/>
{arms}
<path d="M{x-40*s} {y-164*s} h{80*s} l{22*s} {150*s} q {-62*s} {18*s} {-124*s} 0 z" fill="{dress}"/>
<path d="M{x-62*s} {y-24*s} q {62*s} {16*s} {124*s} 0 l {3*s} {12*s} q {-65*s} {18*s} {-130*s} 0 z" fill="{dark}"/>
<ellipse cx="{x-22*s}" cy="{y-1*s}" rx="{19*s}" ry="{8*s}" fill="#5B3A1E"/>
<ellipse cx="{x+22*s}" cy="{y-1*s}" rx="{19*s}" ry="{8*s}" fill="#5B3A1E"/>
<circle cx="{x}" cy="{y-202*s}" r="{38*s}" fill="{SKIN2}"/>
{hair_shape}
{eyes(expr, x, y - 206 * s, s * 0.9)}
{circle_cheeks(x, y - 190 * s, s * 0.9)}
{mouth(expr, x, y - 186 * s, s * 0.9)}
</g>'''


def bg(sky1="#BFE8FF", sky2="#FFF3D6", ground="#8ED081", sun=True, house=False, fence=False):
    parts = [f'''<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="{sky1}"/><stop offset="1" stop-color="{sky2}"/></linearGradient></defs>
<rect width="800" height="600" fill="url(#sky)"/>''']
    if sun:
        rays = "".join(
            f'<line x1="96" y1="26" x2="96" y2="44" stroke="#F6B73C" stroke-width="7" transform="rotate({a} 96 92)"/>'
            for a in range(0, 360, 45))
        parts.append(rays + '<circle cx="96" cy="92" r="42" fill="#FFD93D"/>'
                            '<circle cx="82" cy="88" r="4.5" fill="#8A5A00"/><circle cx="110" cy="88" r="4.5" fill="#8A5A00"/>'
                            '<path d="M83 102 q 13 12 26 0" stroke="#8A5A00" stroke-width="4" fill="none"/>')
    parts.append('<ellipse cx="620" cy="86" rx="74" ry="26" fill="#fff" opacity="0.9"/>'
                 '<ellipse cx="672" cy="70" rx="48" ry="22" fill="#fff" opacity="0.9"/>')
    if house:
        parts.append('''<g><rect x="596" y="250" width="170" height="150" fill="#FFF7E0"/>
<path d="M584 254 L681 182 L778 254 z" fill="#C0563B"/>
<rect x="656" y="316" width="50" height="84" rx="6" fill="#8A5A33"/>
<rect x="614" y="282" width="36" height="36" rx="5" fill="#BFE8FF" stroke="#8A5A33" stroke-width="5"/>
<rect x="716" y="282" width="36" height="36" rx="5" fill="#BFE8FF" stroke="#8A5A33" stroke-width="5"/></g>''')
    parts.append(f'<path d="M0 430 Q 220 392 430 424 T 800 418 V600 H0 z" fill="{ground}"/>'
                 f'<path d="M0 492 Q 260 462 520 488 T 800 484 V600 H0 z" fill="#6FBF5E"/>')
    if fence:
        posts = "".join(f'<rect x="{x}" y="392" width="14" height="66" rx="6" fill="#E8D9B8"/>' for x in range(24, 800, 64))
        parts.append(posts + '<rect x="0" y="408" width="800" height="10" fill="#DCC79C"/>'
                             '<rect x="0" y="434" width="800" height="10" fill="#DCC79C"/>')
    flowers = ""
    for (fx, fy, c) in [(70, 540, "#F472B6"), (150, 566, "#FACC15"), (700, 548, "#F472B6"),
                        (752, 574, "#A78BFA"), (330, 572, "#FB923C"), (520, 560, "#FACC15")]:
        flowers += (f'<line x1="{fx}" y1="{fy}" x2="{fx}" y2="{fy+22}" stroke="#3E8E41" stroke-width="4"/>'
                    f'<circle cx="{fx}" cy="{fy-8}" r="8" fill="{c}"/><circle cx="{fx-10}" cy="{fy}" r="7" fill="{c}"/>'
                    f'<circle cx="{fx+10}" cy="{fy}" r="7" fill="{c}"/><circle cx="{fx}" cy="{fy}" r="5" fill="#FFF7D6"/>')
    parts.append(flowers)
    return "".join(parts)


def pot(x, y, s=1.0, sprout=0):
    """Terracotta pot; sprout: 0 none, 1 tiny, 2 two leaves, 3 tall."""
    leaves = ""
    if sprout >= 1:
        h = {1: 26, 2: 46, 3: 74}[sprout]
        leaves = f'<path d="M{x} {y-58*s} q {4*s} {-h*0.6*s} {0} {-h*s}" stroke="#3E8E41" stroke-width="{6*s}" fill="none"/>'
        leaves += f'<ellipse cx="{x-16*s}" cy="{y-(58+h-8)*s}" rx="{17*s}" ry="{9*s}" fill="#57B24A" transform="rotate(-32 {x-16*s} {y-(58+h-8)*s})"/>'
        if sprout >= 2:
            leaves += f'<ellipse cx="{x+16*s}" cy="{y-(58+h-16)*s}" rx="{17*s}" ry="{9*s}" fill="#6FC95E" transform="rotate(32 {x+16*s} {y-(58+h-16)*s})"/>'
        if sprout >= 3:
            leaves += f'<circle cx="{x}" cy="{y-(58+h+12)*s}" r="{13*s}" fill="#F472B6"/><circle cx="{x}" cy="{y-(58+h+12)*s}" r="{6*s}" fill="#FFF7D6"/>'
    return f'''<g>{leaves}
<path d="M{x-42*s} {y-58*s} h{84*s} l{-10*s} {58*s} h{-64*s} z" fill="#C0563B"/>
<rect x="{x-48*s}" y="{y-70*s}" width="{96*s}" height="{16*s}" rx="{6*s}" fill="#A84A30"/>
<ellipse cx="{x}" cy="{y-62*s}" rx="{40*s}" ry="{7*s}" fill="#6B4A2F"/></g>'''


def table_clock(x, y):
    return f'''<g><rect x="{x-96}" y="{y-96}" width="192" height="16" rx="7" fill="#8A5A33"/>
<rect x="{x-82}" y="{y-80}" width="14" height="80" fill="#75502C"/><rect x="{x+68}" y="{y-80}" width="14" height="80" fill="#75502C"/>
<circle cx="{x-26}" cy="{y-140}" r="42" fill="#FFFDF5" stroke="#8A5A33" stroke-width="9"/>
<line x1="{x-26}" y1="{y-140}" x2="{x-26}" y2="{y-168}" stroke="#3A2A1A" stroke-width="6"/>
<line x1="{x-26}" y1="{y-140}" x2="{x-4}" y2="{y-128}" stroke="#3A2A1A" stroke-width="6"/>
<circle cx="{x-26}" cy="{y-140}" r="6" fill="#C0563B"/>
<path d="M{x+34} {y-104} l34 -22 l8 12 l-34 22 z" fill="#9CA3AF"/>
<circle cx="{x+52}" cy="{y-112}" r="7" fill="#6B7280"/></g>'''


def sparkles(points):
    out = ""
    for (x, y, s) in points:
        out += f'<path d="M{x} {y-16*s} L{x+4*s} {y-4*s} L{x+16*s} {y} L{x+4*s} {y+4*s} L{x} {y+16*s} L{x-4*s} {y+4*s} L{x-16*s} {y} L{x-4*s} {y-4*s} z" fill="#FACC15"/>'
    return out


def panel(name, label, body):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" '
           f'role="img" aria-label="{label}"><g stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(svg)
    print(name, len(svg))


# Cover: both smiling beside the tall sprout, big sun.
panel("cover.svg", "דוד ויעל מחייכים ליד עציץ עם נבט",
      bg(house=True, fence=True) + pot(400, 560, 1.5, 3) + david(238, 566, 1.05, "big", "wave")
      + girl(566, 566, 1.0, "big", "up") + sparkles([(400, 300, 1.4), (330, 360, 1), (478, 352, 1)]))

# 1 — Yael bursts in excited; David is fixing a clock at the table.
panel("panel-01.svg", "יעל נכנסת לגינה בהתרגשות ודוד מתקן שעון",
      bg(house=True, fence=True) + table_clock(560, 548) + david(660, 556, 0.95, "smile", "down")
      + girl(216, 560, 1.0, "big", "up"))

# 2 — David half-listens, hand up "wait wait", eyes on the clock.
panel("panel-02.svg", "דוד אומר רגע ומסתכל על השעון",
      bg(fence=True) + table_clock(520, 548) + david(622, 556, 0.98, "flat", "wave")
      + girl(238, 560, 1.0, "o", "tell"))

# 3 — David guesses wrong endings: flower? tree? fish?
guesses = ""
for (gx, gy) in [(300, 150), (430, 116), (556, 152)]:
    guesses += f'<circle cx="{gx}" cy="{gy}" r="52" fill="#fff" opacity="0.92"/><circle cx="{gx-40}" cy="{gy+44}" r="13" fill="#fff" opacity="0.92"/><circle cx="{gx-58}" cy="{gy+66}" r="8" fill="#fff" opacity="0.92"/>'
guesses += ('<circle cx="300" cy="142" r="17" fill="#F472B6"/><circle cx="300" cy="142" r="8" fill="#FFF7D6"/>'
            '<line x1="300" y1="160" x2="300" y2="186" stroke="#3E8E41" stroke-width="6"/>'
            '<path d="M430 78 L462 140 H398 z" fill="#3E8E41"/><rect x="422" y="140" width="16" height="26" fill="#8A5A33"/>'
            '<path d="M516 152 q 34 -30 68 0 q -34 30 -68 0 z" fill="#38BDF8"/><path d="M584 152 l26 -18 v36 z" fill="#0284C7"/>'
            '<circle cx="538" cy="146" r="5" fill="#123"/>')
panel("panel-03.svg", "דוד מנחש סופים מצחיקים לסיפור",
      bg(fence=True) + guesses + david(600, 560, 0.98, "o", "open") + girl(228, 560, 1.0, "flat", "down"))

# 4 — Yael goes quiet and sad; David notices.
panel("panel-04.svg", "יעל שותקת בעצב ודוד שם לב",
      bg(sky1="#A8C8E8", sky2="#E8EEF5", ground="#7FB573", fence=True)
      + david(586, 560, 0.98, "o", "down") + girl(252, 560, 1.0, "sad", "down"))

# 5 — David puts the tools down, sits at her height, apologizes.
panel("panel-05.svg", "דוד מניח את הכלים ומתנצל",
      bg(fence=True) + table_clock(664, 548) + david(470, 566, 0.88, "smile", "open")
      + girl(252, 560, 1.0, "smile", "down") + sparkles([(360, 300, 1)]))

# 6 — Yael tells from the beginning: a tiny seed in a pot at school.
panel("panel-06.svg", "יעל מספרת על הזרע הקטן ששתלה",
      bg(house=True, fence=True) + pot(400, 562, 1.25, 0)
      + david(612, 560, 0.98, "closed", "ear") + girl(196, 560, 1.0, "big", "tell"))

# 7 — Waiting: watering, sun and moon passing.
panel("panel-07.svg", "יעל משקה ומחכה בסבלנות",
      bg(fence=True)
      + '<path d="M668 70 a 40 40 0 1 0 26 66 a 32 32 0 1 1 -26 -66 z" fill="#FDE68A"/>'
      + pot(430, 562, 1.25, 1)
      + '<g><path d="M300 470 h64 l-8 52 h-48 z" fill="#38BDF8"/><path d="M364 482 l44 -26 l8 14 l-42 28 z" fill="#0284C7"/>'
        '<path d="M416 462 q 14 26 8 44" stroke="#7DD3FC" stroke-width="6" fill="none" stroke-dasharray="2 12"/></g>'
      + girl(238, 560, 1.0, "smile", "water") + david(624, 560, 0.98, "closed", "down"))

# 8 — The sprout appears! Amazement.
panel("panel-08.svg", "נבט ירוק צץ מהאדמה",
      bg(house=True, fence=True) + pot(400, 566, 1.5, 2)
      + sparkles([(400, 330, 1.6), (318, 392, 1.1), (488, 386, 1.1), (400, 252, 1)])
      + david(606, 560, 0.98, "o", "open") + girl(196, 560, 1.0, "big", "up"))

# 9 — Yael helped her cousin Noa water her pot too; David listens.
panel("panel-09.svg", "יעל עזרה לבת הדודה נועה להשקות",
      bg(fence=True) + pot(330, 562, 1.1, 2) + pot(520, 562, 1.1, 1)
      + girl(196, 560, 1.0, "smile", "water")
      + girl(646, 560, 0.95, "big", "down", dress="#2DD4BF", dark="#0D9488", hair="#2A1A0E", bun=True)
      + david(424, 452, 0.62, "closed", "ear"))

# 10 — Together at sunset, watering the tall sprout. The heart hears.
panel("panel-10.svg", "דוד ויעל משקים יחד את הנבט בשקיעה",
      bg(sky1="#FDBA74", sky2="#FDE68A", ground="#7FB573", sun=False, house=True, fence=True)
      + '<circle cx="400" cy="300" r="58" fill="#FB923C"/><circle cx="400" cy="300" r="74" fill="#FDBA74" opacity="0.45"/>'
      + pot(400, 566, 1.5, 3) + sparkles([(316, 350, 1), (492, 344, 1)])
      + david(224, 566, 1.0, "closed", "open") + girl(584, 566, 1.0, "big", "up"))
