"""Offline inspection boards and catalog cutouts from the shipping SKM1 files."""
import argparse
from pathlib import Path
from tempfile import NamedTemporaryFile
from PIL import Image, ImageDraw, ImageFont
from geometry import DEST, QA
from render import assembly, render, catalog_cutout, CHASE, CLEAN
from rig import RIGS, PARTS

INK = (20, 29, 34)
SLATE = (48, 61, 70)
MIST = (201, 209, 209)
BRIGHT = (235, 238, 232)
ORANGE = (247, 107, 43)
AQUA = (92, 218, 204)
MUTED = (168, 188, 194)
LINE = (74, 89, 96)
GRAPHITE = (60, 75, 79)
DIVIDER = (162, 174, 175)
TYPE = {
    'buggy': 'Four-wheel sweeper', 'hover': 'Twin-fan glider',
    'scout': 'Reverse trike', 'hauler': 'Six-wheel dust hauler',
    'combine': 'Mining combine', 'skimmer': 'Quad-fan skimmer'
}
BOARDS = [*RIGS, 'cameras', 'hardware', 'catalog', 'contact']


def save_png(image,path):
    """Replace complete boards atomically, so an open viewer never reads a partial PNG."""
    with NamedTemporaryFile(dir=path.parent,suffix='.tmp',delete=False) as temp:
        image.save(temp,format='PNG')
    staged=Path(temp.name)
    try:
        if not path.exists() or staged.read_bytes()!=path.read_bytes():
            staged.replace(path)
    finally:
        staged.unlink(missing_ok=True)


def face(size, bold=False, mono=False):
    preferred = 'consola.ttf' if mono else str(DEST.parent / 'UI' /
                    ('Barlow-ExtraBold.ttf' if bold else 'Barlow-SemiBold.ttf'))
    try:
        return ImageFont.truetype(preferred,size)
    except OSError:
        return ImageFont.load_default(size)


def board(width,height,heading,detail,serial=None):
    im=Image.new('RGB',(width,height),MIST)
    dr=ImageDraw.Draw(im)
    dr.rectangle((0,0,width,105),fill=INK)
    # In-house sun glyph, drawn from the same simple geometry as the service mark.
    dr.ellipse((42,28,94,80),fill=ORANGE)
    for i in (0,1):
        dr.rectangle((40,55+11*i,96,58+11*i),fill=INK)
    dr.text((114,51),'SUNSKIM',fill=BRIGHT,font=face(36,bold=True),anchor='lm')
    dr.line((305,29,305,78),fill=LINE,width=2)
    x=337
    if serial is not None:
        dr.text((x,53),f'{serial:02d}',fill=AQUA,font=face(36,mono=True),anchor='lm')
        x+=68
    dr.text((x,48),heading,fill=BRIGHT,font=face(45,bold=True),anchor='lm')
    dr.text((width-45,54),detail,fill=MUTED,font=face(23,mono=True),anchor='rm')
    return im


def stamp(out, scene, view, rect, ss, margin=.12, camera=None, bg='mineral'):
    x,y,w,h=rect
    img=render(scene,view,w*ss,h*ss,bg=bg,margin=margin,chase=camera)
    if ss>1:
        img=img.resize((w,h),Image.Resampling.LANCZOS)
    out.paste(img,(x,y))
    print('  rendered',view,flush=True)


def annotation(dr,x,y,text,colour=GRAPHITE):
    dr.text((x,y),text,fill=colour,font=face(21,mono=True),anchor='mm')


def body(name,ss):
    scene=assembly(name,.48)
    rig=RIGS[name]
    bounds=scene[0].max(0)-scene[0].min(0)
    bounds[2]=scene[0][:,2].max()
    dims=' x '.join(f'{d:.0f}' for d in bounds)
    info=f'{TYPE[name]}    /    {dims} cm    /    {len(scene[-1]):,} triangles'
    im=board(2080,1390,rig['name'],info,rig['id'])
    dr=ImageDraw.Draw(im)
    air=rig['mode']=='hover'
    first=(1.,-.83,.78 if air else .55)
    second=(-1.,.76,.73 if air else .64)
    if name=='scout':
        first=(.88,-1.,.50)
    if name=='combine':
        first=(1.,.78,.60)
        second=(-1.,-.82,.70)
    for i,view in enumerate((first,second)):
        stamp(im,scene,view,(i*1040+6,111,1028,656),ss,.115)
    dr.line((1040,160,1040,748),fill=DIVIDER,width=2)
    for x,text in [(520,'FRONT QUARTER'),(1560,'REAR QUARTER')]:
        annotation(dr,x,781,text)
    dr.rectangle((0,819,2080,1390),fill=SLATE)
    for view,rect in [((0,1,.055 if not air else .12),(5,848,715,470)),
                      ('plan',(736,848,602,470)),('tail',(1350,848,725,470))]:
        stamp(im,scene,view,rect,ss,.115,bg='slate')
    for x,txt in [(363,'PROFILE'),(1037,'PLAN'),(1712,'REAR')]:
        annotation(dr,x,1343,txt,MUTED)
    for x in (728,1344):
        dr.line((x,886,x,1286),fill=LINE,width=2)
    save_png(im,QA/(name+'.png'))


def cameras(ss):
    w,h=848,477
    im=board(1860,106+6*558+22,'Camera checks','16:9    /    76 deg horizontal FOV    /    local cm')
    dr=ImageDraw.Draw(im)
    dr.rectangle((0,106,im.width,im.height),fill=INK)
    for row,(name,rig) in enumerate(RIGS.items()):
        scene=assembly(name,.68)
        for col,(label,preset) in enumerate([('CHASE',CHASE),('CLEANING',CLEAN)]):
            x,y=54+904*col,171+558*row
            stamp(im,scene,label,(x,y,w,h),ss,camera=preset[name],bg='studio')
            eye,aim,_=preset[name]
            dr.text((x+2,y-34),f"{rig['id']:02d}  {rig['name'].upper()}  /  {label}",
                    fill=AQUA,font=face(21,mono=True),anchor='lm')
            dr.text((x+w-2,y-34),f'Eye {eye}   Aim {aim}',fill=MUTED,
                    font=face(18,mono=True),anchor='rm')
    save_png(im,QA/'cameras.png')


def hardware(ss):
    im=board(2016,770,'Rotating parts','Shared hardware    /    unscaled radii')
    dr=ImageDraw.Draw(im)
    for i,(part,view,label) in enumerate([
            ('wheel',(-.69,1.,.46),'Wheel'),('brush',(.65,-.95,.67),'Pickup brush'),
            ('fan',(-1.,.56,1.22),'Lift fan')]):
        scene=list(assembly(part))
        # Lift the bench samples onto the inspection floor without changing their
        # exported origins or the rotation axes under test.
        scene[0][:,2]-=scene[0][:,2].min()
        stamp(im,scene,view,(i*672+6,124,660,535),ss,.13)
        spec=PARTS[part]
        title=f"{label}  /  +{spec['axis']}  /  {spec['radiusCm']} cm"
        annotation(dr,i*672+336,699,title)
        if i:
            dr.line((i*672,160,i*672,655),fill=DIVIDER,width=2)
    save_png(im,QA/'hardware.png')


def catalog(ss):
    im=board(2280,1430,'Fleet catalog','Six original vehicles    /    individual fit')
    dr=ImageDraw.Draw(im)
    folder=QA/'catalog'
    folder.mkdir(exist_ok=True)
    for i,(key,rig) in enumerate(RIGS.items()):
        x=760*(i%3)
        y=106+662*(i//3)
        pic=catalog_cutout(key,(716,480),samples=ss,crop=False,margin=.09)
        save_png(pic.crop(pic.getbbox()),folder/(key+'.png'))
        im.paste(pic,(x+22,y+25),pic)
        dr.text((x+49,y+542),f"{rig['id']:02d}",font=face(27,mono=True),fill=GRAPHITE,anchor='lm')
        dr.line((x+99,y+527,x+99,y+558),fill=ORANGE,width=5)
        dr.text((x+119,y+537),rig['name'],font=face(38,bold=True),fill=INK,anchor='lm')
        dr.text((x+50,y+592),TYPE[key],font=face(24),fill=GRAPHITE,anchor='lm')
        print('  catalog',key,flush=True)
    for x in (760,1520):
        dr.line((x,151,x,1385),fill=DIVIDER,width=2)
    dr.line((45,767,2235,767),fill=DIVIDER,width=2)
    save_png(im,QA/'catalog.png')


def contact(ss):
    """True side elevations. All six roots lie on the same calibrated grid."""
    im=board(2280,1834,'Ground contact','Common scale    /    50 cm grid    /    Z up')
    dr=ImageDraw.Draw(im)
    # Orthographic window is 540 by 240 cm. Nominal ground is at pixel 420.
    frame=[[-260,0,-30],[280,0,210]]
    for i,(key,rig) in enumerate(RIGS.items()):
        x,y=30+1140*(i%2),179+576*(i//2)
        ground=y+420
        for xx in range(x+20,x+1080,100):
            dr.line((xx,y+20,xx,ground),fill=(183,195,195),width=1)
        for yy in range(ground-400,ground,100):
            dr.line((x+20,yy,x+1060,yy),fill=(183,195,195),width=1)
        dr.line((x+20,ground,x+1060,ground),fill=GRAPHITE,width=3)
        dr.text((x+20,y-25),f"{rig['id']:02d}    {rig['name']}",fill=INK,
                font=face(30,bold=True),anchor='lm')
        s=assembly(key,.48)
        cut=render(s,(0,1,0),1080*ss,480*ss,bg='transparent',margin=0.,frame=frame)
        if ss>1:
            cut=cut.resize((1080,480),Image.Resampling.LANCZOS)
        im.paste(cut,(x,y),cut)
        if rig['wheels']:
            for group in ('wheels','discs'):
                for dx in {p[0] for p in rig[group]['mounts']}:
                    xx=x+520+dx*2
                    colour=ORANGE if group=='wheels' else (10,134,135)
                    dr.polygon([(xx,ground+4),(xx-8,ground+18),(xx+8,ground+18)],fill=colour)
            title=f"Wheel radius {rig['wheels']['spinRadiusCm']:g} cm   /   Skirts on ground"
        else:
            gap=float(s[0][:,2].min())
            xx=x+520
            dr.line((xx,ground-gap*2,xx,ground),fill=(10,134,135),width=3)
            dr.line((xx-11,ground-gap*2,xx+11,ground-gap*2),fill=(10,134,135),width=3)
            title=f"Static hover clearance {gap:g} cm"
        dr.text((x+1058,y-24),title,fill=GRAPHITE,font=face(22,mono=True),anchor='rm')
        dr.text((x+1058,ground+30),'Z = 0',fill=GRAPHITE,font=face(20,mono=True),anchor='rm')
        print('  contact',key,flush=True)
    dr.line((1140,146,1140,1792),fill=DIVIDER,width=2)
    for y in (672,1248):
        dr.line((50,y,2230,y),fill=DIVIDER,width=2)
    save_png(im,QA/'contact.png')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--samples',type=int,default=2)
    parser.add_argument('--only',choices=BOARDS,nargs='+')
    opts=parser.parse_args()
    if opts.samples<1:
        parser.error('Supersampling must be at least one.')
    QA.mkdir(parents=True,exist_ok=True)
    for item in opts.only or BOARDS:
        print(item,flush=True)
        if item in RIGS:
            body(item,opts.samples)
        else:
            {'hardware':hardware,'cameras':cameras,'catalog':catalog,
             'contact':contact}[item](opts.samples)


if __name__=='__main__':
    main()
