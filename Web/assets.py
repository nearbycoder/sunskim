"""Build the compact browser assets from the game's original source art.

Run with Python 3.12, Art/requirements.txt, Brotli and FFmpeg. The shipped
docs/ directory is ready to serve. This is only needed after an art edit.
"""
import argparse
import gzip
import io
import shutil
import struct
import subprocess
from pathlib import Path

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'Sunskim' / 'SourceArt'
MEDIA = ROOT / 'Sunskim' / 'Content' / 'MediaData'
UI = MEDIA / 'UI'
COMMON = ROOT / 'docs' / 'assets'
ASSETS = ROOT / 'docs' / 'play' / 'assets'
ASSETS.mkdir(exist_ok=True, parents=True)
COMMON.mkdir(exist_ok=True, parents=True)
LANCZOS = Image.Resampling.LANCZOS


def webp(im, path, width, q=88):
    im = im.convert('RGB')
    im = im.resize((width, round(width * im.height / im.width)), LANCZOS)
    im.save(path, quality=q, method=5)


def shared():
    for font in UI.glob('Barlow-*.ttf'):
        t = TTFont(font, recalcTimestamp=False)
        t.flavor = 'woff2'
        t.save(COMMON / (font.stem + '.woff2'))
    shutil.copyfile(UI / 'OFL.txt', COMMON / 'OFL.txt')
    for name in ('Wordmark', 'Emblem'):
        shutil.copyfile(UI / (name + '.png'), COMMON / (name.lower() + '.png'))
    badge = Image.open(UI / 'Emblem.png').convert('RGBA')
    icon = Image.new('RGBA', (256, 256), (6, 14, 34, 255))
    icon.alpha_composite(badge.resize((230, 230), LANCZOS), (13, 13))
    icon.resize((180, 180), LANCZOS).save(COMMON / 'apple-touch-icon.png')
    icon.resize((64, 64), LANCZOS).save(COMMON / 'favicon.png')
    icons = ASSETS.parent / 'icons'
    icons.mkdir(exist_ok=True)
    for key, size, inset in [('192', 192, 0.07), ('512', 512, 0.07), ('maskable', 512, 0.17)]:
        emblem = Image.new('RGBA', (size, size), (6, 14, 33, 255))
        m = round(size * inset)
        emblem.alpha_composite(badge.resize((size - m * 2, size - m * 2), LANCZOS), (m, m))
        emblem.convert('RGB').save(icons / ('sunskim-' + key + '.png'), optimize=True)
    for icon in 'Brush Coin Core Globe Home Hover Jump Pause Radar Relay Ride Run Ship Shop Switch Use Restart Eye Check Play Save Pack Upgrade Options Book Back Next XboxMenu XboxView'.split():
        shutil.copyfile(UI / (icon + '.png'), ASSETS / (icon.lower() + '.png'))


def fleet():
    # 13-byte vertices (position, normal, sRGB and material), 16-bit indices.
    # Convert from X-forward/Y-right to right-handed X-forward/Y-left, Z-up.
    gardens = sorted((ROOT / 'Art' / 'Geology' / 'Observatories').glob('Garden*.skm'))
    if len(gardens) != 10:
        raise ValueError('Expected five exported bases and rotors from Gardens.cpp')
    meshes = sorted(MEDIA.rglob('*.skm')) + gardens
    target = io.BytesIO()
    target.write(struct.pack('<4sI', b'SKW1', len(meshes)))
    dtype = np.dtype([('p', '<f4', (3,)), ('n', '<f4', (3,)), ('c', 'u1', (4,))])
    for file in meshes:
        data = file.read_bytes()
        magic, nv, ni = struct.unpack_from('<4sII', data)
        assert magic == b'SKM1' and 0 < nv < 65536 and len(data) == 12 + 28*nv + 4*ni
        vertex = np.frombuffer(data, dtype, nv, 12)
        triangles = np.frombuffer(data, '<u4', ni, 12 + 28*nv).reshape(-1, 3)
        assert triangles.max() < nv and len(file.stem) < 16
        target.write(struct.pack('<16sII', file.stem.encode('ascii'), nv, ni))
        xyz = np.rint(vertex['p'] * [16, -16, 16])
        assert np.abs(xyz).max() < 32768
        target.write(xyz.astype('<i2').tobytes())
        target.write(np.rint(vertex['n'] * [127, -127, 127]).astype('i1').tobytes())
        target.write(vertex['c'].tobytes())
        if target.tell() % 2:
            target.write(b'\0')
        target.write(triangles[:, [0, 2, 1]].astype('<u2').tobytes())
    track = (MEDIA / 'Courier.ska').read_bytes()
    assert struct.unpack_from('<4sII', track) == (b'SKA1', 60, 100) and len(track) == 812
    target.write(track[12:])
    blob = gzip.compress(target.getvalue(), compresslevel=9, mtime=0)
    (ASSETS / 'fleet.bin').write_bytes(blob)
    print(len(meshes), 'meshes and courier timeline,', len(blob), 'bytes')


def game():
    fleet()
    webp(Image.open(ART / 'Firmament.png'), ASSETS / 'sky.webp', 4096, 92)
    if __package__:
        from .regolith import generate
    else:
        from regolith import generate
    generate(ASSETS / 'grain.webp')


def sound():
    for file in sorted((ART / 'Mix').glob('*.wav')):
        music = file.stem in ('Starwake', 'Driftglass', 'Railglow', 'Umbra')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-nostdin', '-y', '-i', str(file),
                        '-map_metadata', '-1', '-c:a', 'libmp3lame', '-ar', '48000',
                        '-ac', '2' if music else '1', '-b:a', '128k' if music else '80k',
                        str(ASSETS / (file.stem.lower() + '.mp3'))], check=True)


def square(im, focus, vertical=.32):
    w, h = im.size
    side = min(w, h)
    x = round(max(0, min(w-side, w*focus-side/2)))
    y = round((h-side)*vertical)
    return im.crop((x,y,x+side,y+side))


def campaign(src, controls=None, portrait=None):
    # Original HUD-free shots from the packaged Unreal Engine development
    # build. Use the wide render for the wordmark and reframe on phones.
    def shot(n, directory=src):
        file, = directory.glob('Cover%02d-*.png' % n)
        return Image.open(file).convert('RGB')
    hero = shot(17)
    webp(hero, COMMON/'cover.webp', 2480, 93)
    webp(hero, COMMON/'cover-md.webp', 1600, 91)
    webp(square(shot(17, portrait) if portrait else hero, .70, .55), COMMON/'cover-mobile.webp', 1080, 91)
    menu = shot(13)
    webp(menu, ASSETS/'menu.webp', 2240, 91)
    webp(square(shot(13, portrait) if portrait else menu, .70, .19), ASSETS/'menu-mobile.webp', 1080, 91)
    for number, label in [(16, 'sweep'), (7, 'courier'), (8, 'conveyor'),
                          (15, 'strata'), (12, 'aurora'), (11, 'vesper')]:
        image = shot(number)
        webp(image, COMMON/(label+'.webp'), 1920, 92)
        webp(image, COMMON/(label+'-sm.webp'), 480, 85)
    if controls:
        for platform, name in [('keys', '04-Sweep'), ('pad', '05-Xbox'), ('touch', '08-Touch')]:
            webp(Image.open(controls/(name+'.png')), COMMON/('hud-'+platform+'.webp'), 1440, 90)
    social = hero.resize((1200, 675), LANCZOS).crop((0, 18, 1200, 648)).convert('RGBA')
    fog = Image.new('RGBA', social.size, (4, 11, 30, 0))
    draw = ImageDraw.Draw(fog)
    for x in range(880):
        draw.line((x, 0, x, 630), fill=(4, 11, 30, round(248 * (1 - (x/880)**2.75))))
    social = Image.alpha_composite(social, fog)
    logo = Image.open(COMMON / 'wordmark.png').convert('RGBA')
    social.alpha_composite(logo.resize((597, 94), LANCZOS), (50, 263))
    social.convert('RGB').save(COMMON / 'sunskim.jpg', quality=94, optimize=True, subsampling=0)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--campaign', type=Path, help='directory of campaign captures')
    parser.add_argument('--controls', type=Path, help='packaged SolarCheck captures')
    parser.add_argument('--portrait', type=Path, help='portrait cover captures')
    parser.add_argument('--skip-game', action='store_true')
    parser.add_argument('--fleet-only', action='store_true', help='refresh just the compressed 3D models')
    args = parser.parse_args()
    if args.fleet_only:
        fleet()
        raise SystemExit(0)
    shared()
    if args.campaign:
        campaign(args.campaign, args.controls, args.portrait)
    if not args.skip_game:
        game()
        sound()
