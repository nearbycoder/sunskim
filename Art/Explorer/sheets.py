"""Final offline contact sheets. No engine, plugins, scene files or textures."""
import argparse
import os
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from pose import *

BG="#102236"
FOREGROUND="#FFF0CD"
DIM="#ADCAD0"
ACCENT="#55E0CA"
ORANGE_HEX="#FF632B"
NAMES=["Powered bristle brush","Spin mop","Turbine vacuum","Solar beam cannon"]

def font(px,weight="regular"):
    root=Path(os.environ.get("WINDIR","C:/Windows"))/"Fonts"
    options={"regular":["segoeui.ttf","DejaVuSans.ttf"],
             "bold":["segoeuib.ttf","DejaVuSans-Bold.ttf"],
             "mono":["consolab.ttf","DejaVuSansMono-Bold.ttf"]}[weight]
    for name in options:
        try: return ImageFont.truetype(str(root/name) if (root/name).exists() else name,px)
        except OSError: pass
    return ImageFont.load_default(size=px)

def heading(board,title,caption,number):
    d=ImageDraw.Draw(board)
    w=board.width
    # The small QA sheet insignia repeats the raised crest of the pack.
    x,y=68,70
    d.pieslice([x-22,y-22,x+22,y+22],180,360,fill="#FFCA53")
    for dy,half in ((7,33),(16,22)):
        d.rounded_rectangle([x-half,y+dy,x+half,y+dy+4],2,fill=ACCENT)
    for a in (-57,0,57):
        s,c=sin(radians(a)),cos(radians(a))
        d.line([x+29*s,y-29*c,x+37*s,y-37*c],fill="#FFCA53",width=5)
    d.text((126,61),"SUNSKIM",font=font(43,"bold"),anchor="lm",fill=FOREGROUND)
    d.line((360,36,360,90),fill="#38546A",width=2)
    d.text((397,60),title,font=font(36,"regular"),anchor="lm",fill=FOREGROUND)
    d.text((w-164,61),caption,font=font(23),anchor="rm",fill=DIM)
    d.text((w-39,61),f"{number:02d} / 03",font=font(23,"mono"),anchor="rm",fill=ACCENT)
    d.rectangle((0,119,w,122),fill="#203C50")

def shot(name,meshes,cam,aim,width,dim,spp,scale=1.,floor=-1.,quality=1.):
    factor=1.38 if quality>=1. else 1.
    wh=tuple(int(round(x*factor)) for x in dim)
    print(f"Rendering {name} at {wh[0]} x {wh[1]}",flush=True)
    a=render(name,meshes,cam,aim,width,wh,max(2,int(spp*quality)),floor=floor,scale=scale,save=False)
    return a.resize(dim,Image.Resampling.LANCZOS) if wh!=dim else a

def label_cell(image,idx,title):
    d=ImageDraw.Draw(image)
    d.rounded_rectangle([24,22,76,58],radius=9,fill=BG)
    d.text((50,39),f"{idx+1:02d}",font=font(21,"mono"),anchor="mm",fill=ACCENT)
    d.text((91,38),title,font=font(24,"bold"),anchor="lm",fill=FOREGROUND)

def character(quality):
    board=Image.new("RGB",(2263,1424),BG)
    heading(board,"Explorer","Pressure suit and field pack",1)
    hero=shot("explorer-front",pilot(0,look=20.,spin=13.),(203,322,134),(23.,3.,80.7),162.,
              (1130,1300),32,floor=0.,quality=quality)
    back=shot("explorer-back",pilot(0,spin=13.),(-325,118,146),(0.,10.,80.7),162.,
              (1130,1300),32,floor=0.,quality=quality)
    board.paste(hero,(0,124))
    board.paste(back,(1133,124))
    return board

def tools(quality):
    board=Image.new("RGB",(2243,1387),BG)
    heading(board,"Field tools","Grip and interchangeable drives",2)
    for j,(cam,aim,width,spin) in enumerate([
        ((129,257,98),(27.5,0.,4.36),87.8,15.),
        ((133,263,96),(34.,0.,5.62),97.3,5.),
        ((171,231,90),(29.,0.,6.65),91.4,25.),
        ((163,247,91),(32.6,0.,4.28),94.3,-14.)]):
        panel=shot(f"equipment-{j}",tool(j,spin=spin),cam,aim,width,(1120,630),28,scale=.44,quality=quality)
        label_cell(panel,j,NAMES[j])
        board.paste(panel,(1123*(j%2),124+633*(j//2)))
    return board

def first_person(quality):
    board=Image.new("RGB",(2243,1387),BG)
    heading(board,"First-person fit","90° horizontal field of view",3)
    for j in range(4):
        panel=shot(f"camera-{j}",hand(j,0.,17.),O,X,-90,(1120,630),22,scale=.44,quality=quality)
        label_cell(panel,j,NAMES[j])
        # A reference mark for the exact centre of the inspection camera.
        d=ImageDraw.Draw(panel)
        d.ellipse((557,312,563,318),fill="#D2F2EB")
        for a in range(4):
            x,y=cos(a*pi/2),sin(a*pi/2)
            d.line((560+x*11,315+y*11,560+x*17,315+y*17),width=2,fill="#D2F2EB")
        board.paste(panel,(1123*(j%2),124+633*(j//2)))
    return board

def pitch_comparison(quality):
    board=Image.new("RGB",(1763,1285),BG)
    d=ImageDraw.Draw(board)
    for i,z in enumerate([108,134]):
        label="Collar pivot" if i==0 else "Shell pivot"
        d.text((34+883*i,48),label,font=font(35,"bold"),anchor="lm",fill=FOREGROUND)
        d.text((848+883*i,49),f"(0, 0, {z}) cm",font=font(27,"mono"),anchor="rm",fill=ACCENT)
        for j,angle in enumerate([38,-38]):
            rig=pilot(0,nod=angle*2.,head_pivot=z)
            panel=shot(f"pivot-{z}-{angle}",rig,(25,243,131),(0,0,122),154.,(880,592),
                       13,scale=.72,quality=quality)
            ImageDraw.Draw(panel).text((27,29),f"{angle:+}°",font=font(27,"bold"),fill=FOREGROUND)
            board.paste(panel,(883*i,98+595*j))
    return board

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--quality",type=float,default=1.)
    parser.add_argument("--only",nargs="+",choices=["Explorer","Tools","FirstPerson","HeadPitch"])
    args=parser.parse_args()
    for name,fn in (("Explorer",character),("Tools",tools),("FirstPerson",first_person),("HeadPitch",pitch_comparison)):
        if args.only and name not in args.only: continue
        result=fn(args.quality)
        result.save(QA/(name+".png"),optimize=True)
        print("Saved",name,flush=True)
