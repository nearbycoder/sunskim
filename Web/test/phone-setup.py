"""Read the actual SUNSKIM game URL from the rendered installation page.

Run with Chrome Headless Shell, Pillow, NumPy and zxing-cpp. The cross-engine
controller fixture separately checks scrolling and real hit targets. Here we
keep the capture independent from any server, timer or asynchronous reporter.
"""
from argparse import ArgumentParser
import csv
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
import zxingcpp

ROOT = Path(__file__).resolve().parents[2]
URL = 'https://nearbycoder.github.io/sunskim/play/'
SIZES = [(320,710),(390,844),(414,800),(690,700),(741,710),(768,950),
         (844,390),(960,710),(1024,768),(1280,800),(1440,900),(1920,1080)]


def read_codes(image):
    data = np.ascontiguousarray(np.asarray(image.convert('L')))
    return [item.text for item in zxingcpp.read_barcodes(data, formats=zxingcpp.BarcodeFormat.QRCode)]


def variants(image):
    w,h = image.size
    yield 'original',image
    yield 'reduced',image.resize((w*2//3,h*2//3),Image.Resampling.LANCZOS)
    yield 'tilted',image.rotate(12,resample=Image.Resampling.BICUBIC,expand=True)
    yield 'low contrast',ImageEnhance.Contrast(image).enhance(.48)
    yield 'blurred',image.filter(ImageFilter.GaussianBlur(.93))


def capture(shell, site, w, h, folder):
    shot = folder/f'install-{w}x{h}.png'
    with TemporaryDirectory(prefix='sunskim-phone-', ignore_cleanup_errors=True) as profile:
        # Direct fragment screenshots in Headless Shell can finish before
        # the content is painted. Wait for the embedded document's load.
        page = Path(profile)/'frame.html'
        page.write_text('<!doctype html><meta charset="utf-8">'
                        '<style>body{margin:0}iframe{display:block;width:100vw;height:100vh;border:0}</style>'
                        '<iframe src="'+(site/'index.html').as_uri()+'#install"></iframe>',encoding='utf8')
        args = [str(shell),'--headless','--disable-gpu','--no-first-run','--no-default-browser-check',
                '--disable-default-apps','--disable-extensions','--disable-component-update','--disable-sync',
                '--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--hide-scrollbars',
                '--mute-audio','--user-data-dir='+profile,f'--window-size={w},{h}',
                '--force-device-scale-factor=1','--virtual-time-budget=4000',
                '--run-all-compositor-stages-before-draw','--screenshot='+str(shot),
                page.as_uri()]
        opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name=='nt' else {}
        subprocess.run(args, capture_output=True, check=True, timeout=45, **opts)
    with Image.open(shot) as source:
        image = source.convert('RGB')
    if image.size!=(w,h):
        raise ValueError('Unexpected size for '+shot.name)
    # The expanded mint installation heading has to be on screen, including
    # at narrow widths where the QR deliberately gives way to a text link.
    pixels = np.asarray(image)[:90]
    mask = (pixels[:,:,0]<140)&(pixels[:,:,1]>225)&(pixels[:,:,2]>195)
    if mask.sum()<60:
        raise ValueError('Installation heading outside the view at '+shot.name)
    count = 0
    if w<=740:
        if read_codes(image):
            raise ValueError('Unexpected mobile QR at '+shot.name)
    else:
        for name,view in variants(image):
            if read_codes(view)!=[URL]:
                raise ValueError('Incorrect game code in '+name+' view at '+shot.name)
            count+=1
    return dict(width=w,height=h,qrShown=int(count>0),decodes=count)


def check(shell, site, folder):
    with Image.open(site/'assets/play-on-phone.png') as original:
        if read_codes(original)!=[URL]:
            raise ValueError('Incorrect QR source image')
    rows = [capture(shell,site,w,h,folder) for w,h in SIZES]
    with (folder/'PhoneSetup.csv').open('x',encoding='utf8',newline='') as out:
        writer = csv.DictWriter(out,fieldnames=list(rows[0]),lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    print('PASS',len(rows),'screens,',sum(r['decodes'] for r in rows),'QR reads,',URL)


if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=Path)
    parser.add_argument('--docs',type=Path,default=ROOT/'docs')
    parser.add_argument('--output',type=Path,help='Keep screenshots and CSV in a new folder')
    args = parser.parse_args()
    browser = args.shell.resolve(strict=True)
    docs = args.docs.resolve(strict=True)
    if args.output:
        args.output.mkdir(exist_ok=False)
        check(browser,docs,args.output.resolve())
    else:
        with TemporaryDirectory(prefix='sunskim-check-') as work:
            check(browser,docs,Path(work))
