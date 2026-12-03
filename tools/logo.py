"""Logo for «مصحف جامع القراءات العشر الميسر»: open mushaf on a rehal under an 8-point star holding ١٠."""
import math, subprocess, os, sys
OUT = '/home/claude/logo'
os.makedirs(OUT, exist_ok=True)
G1, G2, GOLD, GOLD2, CREAM, INK = '#0d4a37', '#1f7356', '#d9b45f', '#b8903f', '#fbf3df', '#174f3c'

def star_pts(cx, cy, r, rot=0):
    pts = []
    for sq in (0, 45):
        a0 = math.radians(sq + rot)
        pts.append(' '.join(f'{cx + r * math.cos(a0 + k * math.pi / 2 + math.pi / 4):.1f},{cy + r * math.sin(a0 + k * math.pi / 2 + math.pi / 4):.1f}' for k in range(4)))
    return pts

def emblem(scale=1.0, cx=512, cy=512):
    """The emblem, drawn in a 1024 box, scaled about its centre."""
    s = []
    s.append(f'<g transform="translate({cx},{cy}) scale({scale}) translate(-512,-512)">')
    # rehal (stand)
    s.append(f'<g stroke="{GOLD2}" stroke-width="30" stroke-linecap="round">'
             '<line x1="350" y1="770" x2="690" y2="930"/><line x1="674" y1="770" x2="334" y2="930"/></g>')
    s.append(f'<g stroke="{GOLD}" stroke-width="18" stroke-linecap="round">'
             '<line x1="350" y1="770" x2="690" y2="930"/><line x1="674" y1="770" x2="334" y2="930"/></g>')
    # cover
    s.append(f'<path d="M512,600 C430,552 320,546 214,574 L214,800 C320,774 430,782 512,830 C594,782 704,774 810,800 L810,574 C704,546 594,552 512,600 Z" fill="{GOLD}"/>')
    # pages
    s.append(f'<path d="M512,588 C440,540 336,532 240,556 L240,772 C336,750 440,756 512,800 Z" fill="{CREAM}"/>')
    s.append(f'<path d="M512,588 C584,540 688,532 784,556 L784,772 C688,750 584,756 512,800 Z" fill="#f4e8c8"/>')
    # lines of script on the pages
    for i in range(5):
        y = 600 + i * 34
        s.append(f'<path d="M490,{y + 10} C430,{y - 22} 350,{y - 28} 268,{y - 10}" fill="none" stroke="{INK}" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>')
        s.append(f'<path d="M534,{y + 10} C594,{y - 22} 674,{y - 28} 756,{y - 10}" fill="none" stroke="{INK}" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>')
    s.append(f'<line x1="512" y1="588" x2="512" y2="800" stroke="{GOLD2}" stroke-width="6"/>')
    # star with ١٠
    a, b = star_pts(512, 318, 205)
    s.append(f'<polygon points="{a}" fill="{GOLD}"/><polygon points="{b}" fill="{GOLD}"/>')
    a, b = star_pts(512, 318, 178)
    s.append(f'<polygon points="{a}" fill="{G1}"/><polygon points="{b}" fill="{G1}"/>')
    a, b = star_pts(512, 318, 160)
    s.append(f'<polygon points="{a}" fill="none" stroke="{GOLD}" stroke-width="5"/><polygon points="{b}" fill="none" stroke="{GOLD}" stroke-width="5"/>')
    s.append(f'<text x="512" y="388" text-anchor="middle" font-family="Reem Kufi" font-weight="700" font-size="190" fill="{CREAM}">١٠</text>')
    s.append('</g>')
    return '\n'.join(s)

def bg_pattern(op=0.07):
    p = ['<g opacity="%s">' % op]
    for y in range(-64, 1100, 128):
        for x in range(-64 + (64 if (y // 128) % 2 else 0), 1100, 128):
            a, b = star_pts(x, y, 30)
            p.append(f'<polygon points="{a}" fill="none" stroke="{GOLD}" stroke-width="3"/><polygon points="{b}" fill="none" stroke="{GOLD}" stroke-width="3"/>')
    p.append('</g>')
    return '\n'.join(p)

DEFS = f'''<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{G2}"/><stop offset="1" stop-color="{G1}"/></linearGradient>
<clipPath id="rr"><rect x="24" y="24" width="976" height="976" rx="210"/></clipPath></defs>'''

def svg(body, w=1024, h=1024):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEFS}{body}</svg>'

# 1) app icon: rounded square
icon = svg(f'<g clip-path="url(#rr)"><rect width="1024" height="1024" fill="url(#g)"/>{bg_pattern()}</g>'
           f'<rect x="24" y="24" width="976" height="976" rx="210" fill="none" stroke="{GOLD}" stroke-width="22"/>'
           f'<rect x="56" y="56" width="912" height="912" rx="182" fill="none" stroke="{GOLD}" stroke-opacity=".45" stroke-width="5"/>'
           + emblem(0.86, 512, 520))
# 2) full-bleed square (maskable / iOS / adaptive background+foreground)
square = svg(f'<rect width="1024" height="1024" fill="url(#g)"/>{bg_pattern()}' + emblem(0.68, 512, 520))
fg = svg(emblem(0.62, 512, 520))
bgsq = svg(f'<rect width="1024" height="1024" fill="url(#g)"/>{bg_pattern()}')
# 3) wordmark logo (horizontal) and splash
def word(cx, y, size_main, size_sub, color_main=G1, color_sub=GOLD2):
    return (f'<text x="{cx}" y="{y}" text-anchor="middle" font-family="Amiri" font-weight="700" font-size="{size_main}" fill="{color_main}">مصحف الجابر</text>'
            f'<text x="{cx}" y="{y + size_sub * 1.25}" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="{size_sub}" fill="{color_sub}">للقراءات العشر الميسَّر</text>')
logo = svg(f'<rect width="1900" height="600" fill="{CREAM}"/>'
           f'<g transform="translate(1580,300) scale(0.5) translate(-512,-512)"><rect x="24" y="24" width="976" height="976" rx="210" fill="url(#g)"/>'
           f'<rect x="24" y="24" width="976" height="976" rx="210" fill="none" stroke="{GOLD}" stroke-width="22"/>{emblem(0.86, 512, 520)}</g>'
           + word(700, 275, 150, 82), 1900, 600)
splash = svg(f'<rect width="2732" height="2732" fill="{CREAM}"/>'
             f'<g transform="translate(1366,1150) scale(0.8) translate(-512,-512)"><rect x="24" y="24" width="976" height="976" rx="210" fill="url(#g)"/>'
             f'<rect x="24" y="24" width="976" height="976" rx="210" fill="none" stroke="{GOLD}" stroke-width="22"/>{emblem(0.86, 512, 520)}</g>'
             + word(1366, 1790, 190, 115), 2732, 2732)
for name, body in [('icon', icon), ('square', square), ('fg', fg), ('bg', bgsq), ('logo', logo), ('splash', splash)]:
    open(f'{OUT}/{name}.svg', 'w').write(body)
    subprocess.run(['rsvg-convert', f'{OUT}/{name}.svg', '-o', f'{OUT}/{name}.png'], check=True)
print('ok')
