"""Sample the rendered cover behind each visible text line in Chrome Headless Shell.

This checks the navigation and cover text on the homepage, including hover
colors. It excludes lettering baked into the logo, images and in-game menus.
Use a local site directory and a fresh path for the optional CSV.
"""
from argparse import ArgumentParser
import csv
from hashlib import sha256
import json
import math
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SIZES = [
    (320,480),(320,568),(360,640),(375,667),(390,844),(414,896),(430,932),
    (510,730),(540,940),(600,900),(720,1024),(740,1000),(741,570),(768,1024),
    (844,980),(960,700),(961,780),(1024,768),(1100,750),(1152,835),(1280,720),
    (1366,768),(1440,900),(1600,900),(1920,1080),(2360,1180),(2560,1440),
    (3440,1440),(568,320),(667,375),(720,400),(740,360),(800,450),(844,390),
    (932,430),(960,515),(1024,500)
]

# Leave all text in the layout. Remove just its ink and shadows so the
# screenshot includes the gradient, art and button behind each line.
PROBE = r"""
<style>header *, .hero *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}</style>
<script>
addEventListener('load',async()=>{
  await document.fonts.ready;
  if(document.querySelector('.cover img').naturalWidth<300) throw Error('Missing cover');
  const hover=getComputedStyle(document.documentElement).getPropertyValue('--sun').trim();
  if(!/^#[0-9a-f]{6}$/i.test(hover)) throw Error('Expected hex color for navigation hover');
  for(const parent of document.querySelectorAll('header,.hero')) {
    const walker=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT);
    let node;
    while(node=walker.nextNode()) {
      const text=node.textContent.trim();
      if(!text) continue;
      const el=node.parentElement,css=getComputedStyle(el);
      const range=new Range(),offset=node.textContent.indexOf(text);
      range.setStart(node,offset);
      range.setEnd(node,offset+text.length);
      for(const {left,right,top,bottom} of range.getClientRects()) {
        if(right-left<=1||bottom-top<=1||right<=0||left>=innerWidth||bottom<=0||top>=innerHeight) continue;
        const line={label:text.slice(0,32),highlight:el.closest('nav a,header .brand')?hover:null,
          fg:css.color,size:parseFloat(css.fontSize),bold:parseInt(css.fontWeight)>=700,left,right,top,bottom};
        console.log('SUNCONTRAST '+JSON.stringify(line)+' END');
      }
    }
  }
});
</script>
"""


def luminance(rgb):
    x = np.asarray(rgb,dtype=np.float64)/255.
    return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4) @ np.array([.2126,.7152,.0722])


def minimum(box, pic):
    x,y = max(0,math.ceil(box['left'])), max(0,math.ceil(box['top']))
    area = pic[y:int(box['bottom']),x:int(box['right'])]
    if not area.size:
        raise ValueError('Empty sample for '+box['label'])
    bg = luminance(area)
    colors = [[int(c) for c in re.findall(r'\d+',box['fg'])[:3]]]
    if box['highlight']:
        colors.append(list(bytes.fromhex(box['highlight'][1:])))
    ratios = []
    for rgb in colors:
        v = luminance(rgb)
        ratios.append(float(np.min((np.maximum(v,bg)+.05)/(np.minimum(v,bg)+.05))))
    return min(ratios)


def measure(shell, page, width, height):
    with TemporaryDirectory(prefix='sunskim-cover-',ignore_cleanup_errors=True) as scratch:
        img = Path(scratch)/'cover.png'
        args = [str(shell),'--headless','--disable-gpu','--no-first-run','--no-default-browser-check',
                '--disable-default-apps','--disable-extensions','--disable-component-update','--disable-sync',
                '--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--hide-scrollbars',
                '--mute-audio','--user-data-dir='+str(Path(scratch)/'profile'),
                '--window-size=%s,%s'%(width,height),'--force-device-scale-factor=1',
                '--virtual-time-budget=2000','--run-all-compositor-stages-before-draw',
                '--screenshot='+str(img),page.as_uri()]
        opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name=='nt' else {}
        result = subprocess.run(args,capture_output=True,check=True,timeout=45,**opts)
        boxes = [json.loads(line) for line in re.findall(r'SUNCONTRAST (.+?) END',result.stderr.decode('utf8','replace'))]
        if len(boxes)<5 or not any(b['label']=='SUNSKIM' for b in boxes):
            raise ValueError('Did not measure visible header and cover text')
        with Image.open(img) as shot:
            if shot.size!=(width,height):
                raise ValueError('Wrong viewport')
            pic = np.asarray(shot.convert('RGB'))
    normal,large = [],[]
    for box in boxes:
        ratio = minimum(box,pic)
        big = box['size']>=(56/3 if box['bold'] else 24)
        target = 3 if big else 4.5
        (large if big else normal).append(ratio)
        if ratio<target:
            raise ValueError(f"{width}x{height} {box['label']} {ratio:.3f} below {target}")
    return dict(width=width,height=height,normal=len(normal),large=len(large),
                minimumNormal=round(min(normal),3),minimumLarge=round(min(large),3) if large else '')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=Path)
    parser.add_argument('--docs',type=Path,default=ROOT/'docs')
    parser.add_argument('--output',type=Path)
    args = parser.parse_args()
    docs = args.docs.resolve(strict=True)
    if args.output and args.output.exists():
        parser.error('Use a new output file')
    css = sha256((docs/'site.css').read_bytes()).hexdigest()
    markup = (docs/'index.html').read_text('utf8').replace('<head>','<head><base href="'+docs.as_uri()+'/">')
    with TemporaryDirectory(prefix='sunskim-cover-') as temp:
        page = Path(temp)/'labels.html'
        page.write_text(markup.replace('</head>',PROBE+'</head>'),'utf8')
        rows = [dict(**measure(args.shell.resolve(strict=True),page,w,h),cssSha256=css) for w,h in SIZES]
    if args.output:
        with args.output.open('x',encoding='utf8',newline='') as file:
            writer = csv.DictWriter(file,list(rows[0]),lineterminator='\n')
            writer.writeheader()
            writer.writerows(rows)
    print('PASS',len(rows),'sizes,',sum(row['normal']+row['large'] for row in rows),'visible text ranges')


if __name__=='__main__':
    main()
