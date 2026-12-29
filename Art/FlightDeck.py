"""Original high-resolution insignia, text lockup and cockpit symbols for the canvas HUD."""
import io
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from resvg_py import svg_to_bytes
root=Path(__file__).resolve().parents[1]
out=root/'Sunskim'/'Content'/'MediaData'/'UI'
out.mkdir(exist_ok=True)
def svg(s,box='0 0 48 48',size=160):
    h=f'<svg viewBox="{box}" width="{size}" height="{size}" xmlns="http://www.w3.org/2000/svg">{s}</svg>'
    return Image.open(io.BytesIO(svg_to_bytes(svg_string=h))).convert('RGBA')
def icon(name,lines,extra=''):
    doc='<g stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none">'+''.join(f'<path d="{p}"/>' for p in lines.split(';'))+extra+'</g>'
    svg(doc).save(out/(name+'.png'))
icon('Play','M14 8 L40 24 14 40 Z','<path fill="white" d="M16 10L38 24 16 38Z"/>')
icon('Crew','M6 39 C6 26 28 26 28 39;M30 28 Q41 26 42 37;M29 11 A6.5 6.5 0 1 1 29 24','<circle cx="17" cy="17" r="8"/>')
icon('Book','M24 13 Q13 6 5 11 V37 Q15 33 24 39 Q33 33 43 37 V11 Q34 7 24 13 V39;M12 19 L17 20;M12 26 L17 27')
icon('Options','M6 13 H18 M30 13H42 M6 24H28 M39 24H42 M6 35H10 M21 35H42','<circle cx="23" cy="13" r="4.5"/><circle cx="34" cy="24" r="4.5"/><circle cx="15" cy="35" r="4.5"/>')
icon('Power','M24 5V22;M14 10 A17 17 0 1 0 34 10')
icon('Right','M18 12L30 24 18 36')
icon('Back','M30 12L18 24 30 36')
icon('Check','M7 25L19 36 41 12')
icon('Cross','M12 12L36 36 M12 36L36 12')
icon('Crescent','M35 9 A18 18 0 1 0 39 35 A17 17 0 0 1 35 9Z')
icon('Home','M6 24L24 7 42 24 M12 21V40H36V21 M21 40V29H27V40')
icon('Coin','M12 8L31 8 42 23 33 39 14 39 5 24Z M24 15L19 24 24 33 M30 15L25 24 30 33')
icon('Bag','M16 10V6H32V10 M12 16V12H36V16 M12 36H9V19H39V36H36 M14 36V41H34V36 M16 27H32 M17 33H31')
icon('Jump','M11 27L24 13 37 27 M11 16 L24 3 37 16 M17 30L15 40 M24 26V44 M31 30L33 40')
icon('Run','M30 11L23 19 29 26 39 24 M26 23L18 30 29 33 33 42 M18 30L13 35 4 35 M24 17L14 16 8 23','<circle cx="35" cy="8" r="4" fill="white"/>')
icon('Relay','M16 40H32 M24 20V39 M18 40L24 23 30 40 M15 12Q9 19 15 26 M33 12Q39 19 33 26 M10 6Q-2 19 10 31 M38 6Q50 19 38 31','<circle cx="24" cy="19" r="3.3" fill="white"/>')
icon('Brush','M13 24L26 35 Q18 46 4 42 Q12 37 13 24Z M14 24L19 18 31 29 26 35 M23 20L37 5Q43 3 42 10L29 25 M11 41L16 36 M17 42L21 38')
icon('Upgrade','M16 37V18 M10 24L16 18 22 24 M32 30V10 M26 16L32 10 38 16 M5 42H43')
icon('Drone','M16 32L23 37 32 32V22L23 17 16 22Z M17 24L9 19 M32 24L39 19 M9 22V13 M39 22V13 M4 12H15 M33 12H44 M21 27H27')
icon('Ride','M5 31V23L11 20 17 9H31L38 20 43 23V31H37 M12 31H30 M12 20H37 M24 10V19','<circle cx="12" cy="32" r="6"/><circle cx="36" cy="32" r="6"/>')
icon('Hover','M4 28L16 22 23 7 27 7 31 22 44 28 44 32 27 30 24 36 21 30 4 32Z M8 39H15 M33 39H40')
icon('Pack','M10 15Q10 10 16 10H32 Q38 10 38 15 V40H10Z M18 10V6H30V10 M16 27H32V39H16Z M20 18H28 M6 24V33 M42 24V33')
icon('Eye','M3 24 Q23 -2 45 24 Q24 50 3 24Z','<circle cx="24" cy="24" r="7.5"/>')
icon('Radar','M41 24A17 17 0 1 1 24 7 M33 24A9 9 0 1 1 24 15 M24 24L40 8 M30 8L41 7 40 17')
icon('Globe','M6 24H42 M24 6C10 15 10 33 24 42 M24 6C38 15 38 33 24 42','<circle cx="24" cy="24" r="18"/>')
icon('Pause','M15 10V38 M32 10V38')
icon('Bolt','M27 4L10 28 24 28 21 44 39 18 25 18Z')
icon('Use','M10 23H36 M26 12L37 23 26 34 M7 9V39')
icon('Next','M8 23H36M28 14L38 23 28 32')
icon('Core','M23 4L38 22 25 44 10 24Z M10 24L24 29 38 22 M24 29L23 4')
icon('Ship','M14 29Q13 13 36 6Q43 28 26 34Z M16 20L7 22 4 30 15 28 M26 31L25 42 33 39 35 26 M8 40L15 34','<circle cx="28" cy="17" r="2"/>')
icon('Switch','M6 16H39L32 9 M42 32H9L16 39')
icon('Shop','M6 19L11 7H37L42 19 Q38 27 30 20 Q24 27 18 20 Q11 27 6 19Z M10 24V41H38V24 M19 41V30H29V41 M18 19L20 8 M30 19L28 8')
icon('Save','M8 7H34L41 14V41H8Z M16 8V19H31V8 M17 40V28H32V40')
icon('Restart','M8 22A16 16 0 1 1 12 35 M7 10L8 23 20 21')
icon('MapPin','M24 43C21 39 9 28 9 19 A15 15 0 0 1 39 19 C39 28 28 39 24 43Z','<circle cx="24" cy="19" r="5"/>')
icon('Sun','M24 2V7 M24 41V46 M2 24H7 M41 24H46 M9 9L12 12 M36 36L39 39 M9 39L12 36 M36 12L39 9','<circle cx="24" cy="24" r="11"/>')
icon('XboxMenu','M10 15H38 M10 24H38 M10 33H38')
icon('XboxView','M17 15 H39V34H17Z M12 27H8V9H30V11')
icon('DPad','M19 6H29V19H42V29H29V42H19V29H6V19H19Z')
icon('Mouse','M24 4C34 4 38 10 38 18V30A14 14 0 0 1 10 30V18C10 10 14 4 24 4Z M11 20H37 M24 5V20')
for name,stroke in [('Disc',0),('Outline',7)]:
    im=Image.new('RGBA',(384,384),(255,255,255,0))
    d=ImageDraw.Draw(im)
    d.ellipse((2,2,381,381),fill='white' if not stroke else None,outline='white',width=stroke)
    im.resize((128,128),Image.Resampling.LANCZOS).save(out/(name+'.png'))
mask=np.zeros((12,768,4),dtype=np.uint8)
mask[:,:,:3]=255
t=np.clip((np.linspace(0,1,768)-.09)/.84,0,1)
mask[:,:,3]=np.uint8(255*(1-t**2.8)**2.55)
Image.fromarray(mask).save(out/'Fade.png')
# A machined forward-leaning wordmark and a sun emerging from behind three swept lines.
badge=svg("""<g transform="rotate(-12 50 50)">
<path d="M17 48A35 35 0 0 1 87 48Z" fill="#ffbf42"/>
<path d="M13 53H87L82 62H8Z" fill="#fff4d6"/>
<path d="M20 67H79L72 75H11Z" fill="#ff8b36"/>
<path d="M33 80H66Q56 91 24 87Z" fill="#ff6031"/>
<path d="M73 3Q75 20 89 20Q75 22 73 37Q71 22 57 20Q71 18 73 3Z" fill="#fffbec"/>
</g>""",'0 0 100 100',360)
badge.save(out/'Emblem.png')
# Application branding for both the launcher and the packaged game.
build=root/'Sunskim'/'Build'/'Windows'
build.mkdir(exist_ok=True,parents=True)
ico=Image.new('RGBA',(464,464))
ImageDraw.Draw(ico).rounded_rectangle((7,7,457,457),radius=103,fill='#081429',outline='#223851',width=6)
ico.alpha_composite(badge,(52,52))
ico.resize((256,256),Image.Resampling.LANCZOS).save(build/'Application.ico',format='ICO',bitmap_format='bmp',
    sizes=[(n,n) for n in (16,24,32,40,48,64,96,128,256)])
f=ImageFont.truetype(str(out/'Barlow-BlackItalic.ttf'),320)
a=Image.new('RGBA',(2100,466))
d=ImageDraw.Draw(a)
pen=80
for n,ch in enumerate('SUNSKIM'):
    d.text((pen,22),ch,font=f,fill='#FFF6D9' if n<3 else '#FFBF42',stroke_width=1)
    pen+=f.getlength(ch)-5
box=a.getbbox()
logo=a.crop(box)
logo=logo.resize((round(logo.width*1.20),logo.height),Image.Resampling.LANCZOS)
logo=logo.transform((logo.width+31,logo.height),Image.Transform.AFFINE,(1,.115,-25,0,1,0),resample=Image.Resampling.BICUBIC)
a=Image.new('RGBA',(logo.width+80,logo.height+56))
d=ImageDraw.Draw(a)
a.paste((248,89,32,255),(24,32,24+logo.width,32+logo.height),logo.getchannel('A'))
a.alpha_composite(logo,(26,20))
d.polygon([(0,logo.height*.74),(214,logo.height*.68),(122,logo.height*.77),(0,logo.height*.78)],fill='#ffd16a')
a.crop(a.getbbox()).save(out/'Wordmark.png')
print('Generated',len(list(out.glob('*.png'))),'images. Logo size',a.crop(a.getbbox()).size)
