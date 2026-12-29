"""Build the QA boards entirely from the five exported binary files."""
import argparse
from PIL import Image, ImageDraw, ImageFont
from render import assembly, render, CHASE, CLEAN, QA

SLATE = (34, 51, 71)
INK = (18, 35, 56)
CREAM = (255, 240, 205)
ORANGE = (255, 99, 43)
AQUA = (117, 233, 213)
MUTED = (181, 202, 215)
LINE = (66, 89, 111)


def face(size, bold=False, mono=False):
    preferred = 'consola.ttf' if mono else ('segoeuib.ttf' if bold else 'segoeui.ttf')
    try:
        return ImageFont.truetype(preferred, size)
    except OSError:
        return ImageFont.load_default(size)


def board(width, height, heading, sub):
    image = Image.new('RGB', (width, height), SLATE)
    dr = ImageDraw.Draw(image)
    dr.rectangle((0, 0, width, 98), fill=INK)
    dr.rectangle((0, 96, width, 98), fill=LINE)
    dr.ellipse((46, 25, 91, 70), fill=ORANGE)
    for i in range(2):
        dr.rectangle((42, 49+10*i, 95, 52+10*i), fill=INK)
    dr.text((110, 46), 'SUNSKIM', fill=CREAM, font=face(35, bold=True), anchor='lm')
    dr.text((304, 48), '/', fill=AQUA, font=face(32), anchor='lm')
    dr.text((342, 46), heading, fill=CREAM, font=face(36, bold=True), anchor='lm')
    dr.text((width-51, 48), sub, fill=MUTED, font=face(24, mono=True), anchor='rm')
    return image


def stamp(out, scene, view, xywh, ss, margin=.12, camera=None):
    x, y, w, h = xywh
    img = render(scene, view, w*ss, h*ss, bg='flat' if camera is None else 'studio',
                 margin=margin, chase=camera)
    if ss > 1:
        img = img.resize((w, h), Image.Resampling.LANCZOS)
    out.paste(img, (x, y))
    print('Rendered', view, flush=True)


def body(name, ss):
    scene = assembly(name, .48)
    title = 'Vacuum buggy' if name == 'buggy' else 'Turbine hovercraft'
    bounds = scene[0].max(0)-scene[0].min(0)
    bounds[2] = scene[0][:, 2].max()
    dims = ' x '.join(f'{d:.0f}' for d in bounds)
    im = board(1920, 1340, title, f'{dims} cm   /   {len(scene[-1]):,} triangles')
    if name == 'buggy':
        first, second, third, fourth = (1, -.81, .51), (-1, .68, .62), (0, 1, .07), 'plan'
    else:
        first, second, third, fourth = (.97, -.90, .72), (-1, .71, .73), (0, 1, .12), 'plan'
    for i, view in enumerate((first, second)):
        stamp(im, scene, view, (i*960+10, 112, 940, 632), ss, .09)
    for view, rect in [(third, (4, 796, 647, 484)), (fourth, (667, 796, 560, 484)),
                       ('drive', (1243, 796, 673, 484))]:
        stamp(im, scene, view, rect, ss, .10)
    dr = ImageDraw.Draw(im)
    dr.line((44, 781, 1876, 781), fill=LINE, width=2)
    for x, y, text in [(480, 748, 'FRONT QUARTER'), (1440, 748, 'REAR QUARTER'),
                       (328, 1293, 'PROFILE'), (947, 1293, 'PLAN'), (1580, 1293, 'REAR')]:
        dr.text((x, y), text, fill=MUTED, font=face(23, mono=True), anchor='mm')
    im.save(QA/(name+'.png'))


def cameras(ss):
    im = board(1920, 1292, 'Camera checks', '16:9   /   76 degree horizontal FOV')
    dr = ImageDraw.Draw(im)
    for row, name in enumerate(['buggy', 'hover']):
        scene = assembly(name, .68)
        for col, (kind, preset) in enumerate([('Chase', CHASE), ('Cleaning', CLEAN)]):
            x, y = 28+944*col, 165+580*row
            stamp(im, scene, kind, (x, y, 912, 513), ss, camera=preset[name])
            origin, aim, _ = preset[name]
            dr.text((x+14, y-32), kind.upper(), fill=AQUA, font=face(22, mono=True), anchor='lm')
            dr.text((x+900, y-32), f'Camera {origin}   /   Aim {aim}', fill=MUTED,
                    font=face(20, mono=True), anchor='rm')
    im.save(QA/'cameras.png')


def hardware(ss):
    im = board(1920, 697, 'Rotating parts', 'Local axes   /   radius in cm')
    dr = ImageDraw.Draw(im)
    for col, (part, view, desc) in enumerate([
                ('wheel', (-.67, 1, .50), 'Wheel   /   +Y   /   34'),
                ('brush', (.65, -.95, .67), 'Brush   /   +Z   /   50.5'),
                ('fan', (-1, .54, 1.12), 'Lift fan   /   +Z   /   66.5')]):
        stamp(im, assembly(part), view, (col*640+6, 113, 628, 488), ss, .12)
        dr.text((col*640+320, 634), desc, fill=CREAM, font=face(25, mono=True), anchor='mm')
    im.save(QA/'hardware.png')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--samples', type=int, default=2)
    parser.add_argument('--only', choices=['buggy', 'hover', 'cameras', 'hardware'])
    args = parser.parse_args()
    QA.mkdir(parents=True, exist_ok=True)
    for item in ['buggy', 'hover', 'cameras', 'hardware']:
        if args.only and item != args.only:
            continue
        if item in ('buggy', 'hover'):
            body(item, args.samples)
        elif item == 'cameras':
            cameras(args.samples)
        else:
            hardware(args.samples)

