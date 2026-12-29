"""Render publication-size inspection sheets directly from the installed SKM1 files."""
import argparse
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from pose import *


BG="#10181e"
BORDER="#121d23"
PAPER="#f3ede0"
ASH="#b4c1c2"
MINT_INK="#6cd6c3"
AMBER="#ffb45d"
ORANGE_INK="#fa753e"
HEAD=144
GAP=4
SPINS=[13.,-17.,8.,7.,14.,9.,21.,16.]


@lru_cache(maxsize=None)
def font(size,style="regular"):
    root=Path(os.environ.get("WINDIR","C:/Windows"))/"Fonts"
    names={"regular":["bahnschrift.ttf","segoeui.ttf","DejaVuSans.ttf"],
           "bold":["bahnschrift.ttf","segoeuib.ttf","DejaVuSans-Bold.ttf"],
           "mono":["consola.ttf","DejaVuSansMono.ttf"]}[style]
    for name in names:
        try:
            f=ImageFont.truetype(str(root/name) if (root/name).exists() else name,size)
            if name=="bahnschrift.ttf" and style=="bold":
                f.set_variation_by_name("Bold")
            return f
        except OSError:
            pass
    return ImageFont.load_default(size=size)


def insignia(d,x,y):
    d.pieslice([x-24,y-24,x+24,y+24],180,360,fill=AMBER)
    for dy,half in [(7,35),(17,23)]:
        d.rounded_rectangle([x-half,y+dy,x+half,y+dy+5],2,fill=MINT_INK)
    for a in [-57,0,57]:
        s,c=sin(radians(a)),cos(radians(a))
        d.line([x+32*s,y-32*c,x+41*s,y-41*c],fill=AMBER,width=6)


def sheet(w,h,id_,title,detail):
    im=Image.new("RGB",(w,h+HEAD),BG)
    d=ImageDraw.Draw(im)
    y=HEAD//2
    insignia(d,78,y+5)
    d.text((140,y),"SUNSKIM",font=font(51,"bold"),fill=PAPER,anchor="lm")
    d.line((400,y-30,400,y+30),fill="#41545b",width=2)
    d.text((446,y),title,font=font(46,"bold"),fill=PAPER,anchor="lm")
    d.text((w-225,y),detail,font=font(28),fill=ASH,anchor="rm")
    d.text((w-48,y),f"{id_:02d} / 06",font=font(27,"mono"),fill=MINT_INK,anchor="rm")
    d.rectangle([0,HEAD-4,w-1,HEAD-1],fill="#263a42")
    return im


def caption(im,title,number=None):
    d=ImageDraw.Draw(im)
    x,y=36,min(46,im.height//2)
    if number is not None:
        d.text((x,y),f"{number:02d}",font=font(30,"mono"),anchor="lm",fill=MINT_INK)
        d.rectangle((x+55,y-13,x+57,y+12),fill="#70838a")
        x+=81
    else:
        d.rectangle([x,y-10,x+8,y+10],fill=ORANGE_INK)
        x+=26
    d.text((x,y),title,font=font(31,"bold"),anchor="lm",fill=PAPER)


def shot(name,files,camera,aim,width,dim,quality,*,spp=24,scale=1.,floor=-1.):
    factor=1.32 if quality>=1. else max(.48,quality**.33)
    wh=tuple(int(round(x*factor)) for x in dim)
    samples=max(2,int(spp*quality))
    print(f"  {name:<20}  {wh[0]} x {wh[1]}   {samples} spp",flush=True)
    im=render(name,files,camera,aim,width,wh,samples,floor=floor,
              scale=scale,mode=4,save=False)
    if im.size!=dim:
        im=im.resize(dim,Image.Resampling.LANCZOS)
    return im


def framed(name,files,direction,dim,quality,*,pad=(68,82,68,38),scale=1.,floor=-1.,spp=24):
    """Fit actual posed vertices into a safe rectangular image area."""
    points=[]
    for path in files:
        blob=path.read_bytes()
        count=struct.unpack_from("<I",blob,4)[0]
        points.append(np.frombuffer(blob,dtype=DTYPE,count=count,offset=12)["p"])
    w,h=dim
    l,t,r,b=pad
    normal=unit(direction)
    right=unit(np.cross(Z,-normal))
    up=np.cross(-normal,right)
    basis=np.column_stack((right,up,normal))
    cloud=np.vstack(points)@basis
    lo,hi=cloud.min(0),cloud.max(0)
    ppu=min((w-l-r)/(hi[0]-lo[0]),(h-t-b)/(hi[1]-lo[1]))
    aim=basis@((lo+hi)*.5+V((r-l)*.5/ppu,(t-b)*.5/ppu,0.))
    return shot(name,files,aim+normal*405.,aim,w/ppu,dim,quality,
                scale=scale,floor=floor,spp=spp)


def character(quality):
    w,h=802,1498
    board=sheet(w*3+2*GAP,h,1,"Explorer suit","Standing height 190 cm    /    Helmet width 33.78 cm")
    # A common projection scale makes silhouettes directly comparable.
    ppu=7.
    ybase=1414
    center=(ybase-h*.5)/ppu
    for i,(title,direction,aim) in enumerate([
            ("Front",X,(0.,3.5,center)),("Right profile",Y,(5.8,0.,center)),
            ("Rear",-X,(0.,0.,center))]):
        im=shot(f"bind-{i}",pilot(None,bind=True),np.array(aim)+direction*360.,
                aim,w/ppu,(w,h),quality,spp=30)
        d=ImageDraw.Draw(im)
        d.line((58,ybase+1,w-40,ybase+1),fill="#63757a",width=2)
        if i==0:
            for cm in range(0,191,5):
                y=ybase-int(cm*ppu)
                major=cm in [0,50,100,150,190]
                d.line((58 if major else 77 if cm%10==0 else 83,y,99,y),
                       fill=MINT_INK if major else "#73848b",width=2)
                if major:
                    d.text((54,y),str(cm),font=font(22,"mono"),anchor="rm",fill=ASH)
        d.text((w//2,h-40),title,font=font(30,"bold"),fill=PAPER,anchor="mm")
        board.paste(im,(i*(w+GAP),HEAD))
    return board


def fieldwork(quality):
    w,h=1390,1504
    right=1052
    board=sheet(w+GAP+right,h,2,"Walking grip","Whisk field broom    /    Split wide bristle broom")
    hero=framed("walking",pilot(0,walk=.62,nod=-5.,look=12.,active=.49,spin=17.),
                (.66,1.,.18),(w,h),quality,pad=(54,74,54,112),floor=0.,spp=32)
    board.paste(hero,(0,HEAD))
    rh=(h-GAP)//2
    pose=dict(walk=.52,nod=-5.,look=4.,active=.48,spin=29.)
    rig=pilot_transforms(0,**pose)
    grip=rig["tool0"]
    aim=transformed(V(.1,.0,.11),grip)
    cam=aim+grip[0]@V(31.,198.,53.)
    detail=shot("glove-fit",pilot(0,**pose),cam,aim,40.91,(right,rh),quality,spp=32,scale=.34)
    board.paste(detail,(w+GAP,HEAD))
    rear=shot("rear-grip",pilot(4,walk=-.67,active=.52,nod=-4.,spin=26.),
              (-163,308,209),(38.,8.,128.),189.,(right,rh),quality,spp=30)
    board.paste(rear,(w+GAP,HEAD+rh+GAP))
    return board


def helmet(quality):
    w,h=1320,1492
    side=1090
    board=sheet(w+GAP+side,h,3,"Helmet and collar","Eye height 173 cm    /    Shell pivot 171 cm")
    hero=shot("helmet-detail",pilot(None,look=5.),(265.,145.,182.),(1.,0.,161.),
              64.33,(w,h),quality,spp=36,scale=.44)
    board.paste(hero,(0,HEAD))
    rh=(h-GAP)//2
    for j,angle in enumerate([34.2,-36.9]):
        view=shot(f"nod-{j}",pilot(None,nod=angle),(1.,290.,175.),
                 (-.3,0.,164.6),94.,(side,rh),quality,spp=28,scale=.52)
        caption(view,f"{angle:+.1f}°")
        board.paste(view,(w+GAP,HEAD+j*(rh+GAP)))
    return board


def tools(quality):
    w,h=1220,537
    board=sheet(w*2+GAP,h*4+3*GAP,4,"Field tools","Eight interchangeable drives")
    angles=[(.48,1.,.47),(.61,1.,.36),(.59,1.,.35),(.61,1.,.44),
            (.62,1.,.52),(.72,1.,.39),(.58,1.,.59),(.55,1.,.42)]
    for t,angle,spin in zip(TOOLS,angles,SPINS):
        i=t["index"]
        im=framed(f"kit-{i}",tool(i,spin=spin),angle,(w,h),quality,
                  pad=(55,87,55,35),scale=.43,spp=28)
        caption(im,t["name"],i+1)
        board.paste(im,((i%2)*(w+GAP),HEAD+(i//2)*(h+GAP)))
    return board


def mechanisms(quality):
    w,h=787,724
    board=sheet(3*w+GAP*2,h*3+GAP*2,5,"Working heads","Bristles, air intakes, contact surfaces and emitters")
    # Each detail is a close-up of a complete assembly. The rear half of
    # the handle deliberately leaves the frame in these macro views.
    specs=[(0,(1.,.94,.61),[69,0,7],51.),
           (1,(1.,.66,.54),[68,0,6.11],46.),
           (2,(1.,.53,.32),[61,0,7],43.),
           (3,(1.,.87,.39),[66,0,7],43.),
           (4,(1.,.39,.55),[78,0,7],71.),
           (5,(1.,.58,.39),[63,0,7],51.),
           (6,(1.,.74,.89),[69,0,7],61.),
           (7,(1.,.63,.32),[73,0,7],51.),
           (2,(-1.,-.66,.38),[22,0,7],45.)]
    for j,(i,direction,aim,width) in enumerate(specs):
        im=shot(f"head-{j}",tool(i,spin=SPINS[i]),unit(direction)*310+aim,
                aim,width,(w,h-75),quality,spp=28,scale=.29)
        x=(j%3)*(w+GAP)
        y=HEAD+(j//3)*(h+GAP)
        board.paste(im,(x,y))
        label=Image.new("RGB",(w,75),BG)
        title=TOOLS[i]["name"] if i!=2 else "Vortex intake" if j==2 else "Vortex exhaust"
        caption(label,title,i+1)
        board.paste(label,(x,y+h-75))
    return board


def first_person(quality):
    w,h=1120,630
    fov=FP["inspectionHorizontalFovDegrees"]
    board=sheet(w*2+GAP,h*4+GAP*3,6,"First-person view",
                f"{fov}° horizontal field of view    /    Rest position")
    for t,spin in zip(TOOLS,SPINS):
        i=t["index"]
        im=shot(f"hand-{i}",hand(i,0.,spin),O,X,-fov,(w,h),quality,spp=24,scale=.4)
        caption(im,t["name"],i+1)
        d=ImageDraw.Draw(im)
        cx,cy=w//2,h//2
        d.ellipse((cx-2,cy-2,cx+2,cy+2),fill=PAPER)
        for j in range(4):
            x,y=cos(j*pi/2),sin(j*pi/2)
            d.line((cx+x*9,cy+y*9,cx+x*17,cy+y*17),width=2,fill=MINT_INK)
        board.paste(im,((i%2)*(w+GAP),HEAD+(i//2)*(h+GAP)))
    return board


PLATES={"Explorer":character,"Fieldwork":fieldwork,"HeadPitch":helmet,
        "Tools":tools,"Mechanisms":mechanisms,"FirstPerson":first_person}


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--quality",type=float,default=1.)
    parser.add_argument("--only",nargs="+",choices=list(PLATES))
    args=parser.parse_args()
    # Draft sheets never overwrite the high-resolution inspection evidence.
    output=QA if args.quality>=1 else CACHE/"draft"
    output.mkdir(parents=True,exist_ok=True)
    for name,fn in PLATES.items():
        if args.only and name not in args.only:
            continue
        result=fn(args.quality)
        result.save(output/(name+".png"),optimize=args.quality>=1)
        print("Saved",output/(name+".png"),flush=True)
