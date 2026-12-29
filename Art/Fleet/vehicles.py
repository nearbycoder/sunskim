"""SUNSKIM ground vehicles. Coordinates are local cm, nose to +X."""
from math import radians
import numpy as np
from geometry import (Mesh, X, Y, Z, I, basis, unit, ry, rz, grid, cap, lathe,
                      disc, ring, rod, tube, bezier)
from fabrication import (plate, rect, axes, block, fuselage, label, patch, beam, piston,
                         signed_panel, bolt, hazard, stencil, outlet)
from coachwork import canopy, suspension, mudguard, lamp, sweep_arm
from finish import (CERAMIC, PORCELAIN, PEARL, ASH, STONE, VOID, BLACK, INK, RUBBER,
                    CARBON, GRAPHITE, STEEL, TITANIUM, ALLOY, CHROME, COPPER, BRONZE,
                    BRASS, ORANGE, RUST, PETROL, OCEAN, JADE, TEAL, AQUA, ICE,
                    WHITE, RED, AMBER)
from rig import mounts

DARK_SKIN = [BLACK, INK, CARBON, GRAPHITE, STEEL, GRAPHITE, CARBON, INK]
WHITE_SKIN = [INK, GRAPHITE, PEARL, CERAMIC, PORCELAIN, CERAMIC, PEARL, GRAPHITE]
ARMOUR = [INK, CARBON, GRAPHITE, STEEL, PEARL, STEEL, GRAPHITE, CARBON]


def id_panel(m, pos, number, rot="y", size=12., col=INK, stripe=ORANGE):
    """Fleet serial and bars, legible on both flanks. Apply after mirroring."""
    br = basis(rot)
    p = np.asarray(pos)
    stencil(m,p,number,size,col,br)
    for i in range(3):
        label(m,p+br[1]*(-size*.69)+br[0]*(i*.39-.35)*size,
              .25*size,.082*size,stripe if i == 0 else col,rot=br)


def pushbar(m, x, w, z, backwards=False):
    """Two towing eyes, energy absorbers and replaceable lower skid."""
    sign = -1 if backwards else 1
    normal = "-x" if backwards else "x"
    block(m,(x,0,z),(11,w,10),CARBON,3.,1.3,trim=STEEL)
    block(m,(x+5*sign,0,z+.5),(w*.67,6.,2.),BLACK,1.,.33,normal)
    hazard(m,(x+6.2*sign,0,z+.5),w*.36,4.5,normal,5,ORANGE,None)
    for s in [-1,1]:
        block(m,(x+sign*4.,w*.41*s,z),(10,8,12),TITANIUM,1.3,1.)
        block(m,(x+sign*9.,w*.41*s,z),(5.7,8.,2.),INK,.9,.4,normal)
        tube(m,[(x+sign*5.,w*.41*s,z-3.), (x+sign*6.,w*.41*s,z-7.),
                (x+sign*4.,w*.41*s,z-8.5), (x-sign*3.,w*.41*s,z-8.5),
                (x-sign*4.,w*.41*s,z-4.5)],1.22,COPPER,7)


def roof_sensor(m, pos, w=34, colour=CERAMIC):
    x,y,z=pos
    block(m,(x,y,z),(17.,w,3.8),INK,3.,.7)
    block(m,(x-1.,y,z+2.5),(15.8,w-1.5,3.5),colour,3.,.63)
    lamp(m,(x+7.,y,z+1.),w*.72,3.9,"x",ICE)
    lamp(m,(x-8.,y,z+1.),w*.61,3.6,"-x",RED)
    for i in range(3):
        label(m,(x-3+i*2.7,y,z+4.36),1.1,w*.48,CARBON,.4)


def buggy():
    """Bumble. Short wheelbase, pressed shoulder guards and side-fed cooling."""
    m, side=Mesh(),Mesh()
    fuselage(m,[(-125,28,48,34,43,4,5),(-105,17,55,37,48,6,5),
                 (-65,13,58,41,47,7,6),(50,13,57,40,47,6,5),
                 (82,17,52,38,46,5,5),(101,27,46,32,40,5,5)],
              BLACK,facets=DARK_SKIN)
    fuselage(m,[(-126,39,67,42,46,4,5),(-105,41,76,47,53,4,7),
                 (-59,45,79,48,54,6,7),(30,43,75,47,50,6,6),
                 (75,42,70,46,50,4,5),(101,41,63,40,45,4,4)],
              GRAPHITE,facets=ARMOUR)
    # A dark waist and slotted sills visually separate the cell and undertray.
    fuselage(m,[(-103,66,78,53,54,3,3),(-53,65,80,54,55,3,3),
                 (5,64,77,53,54,3,3),(73,60,71,52,51,2,2),
                 (99,58,65,42,42,1.5,1.5)],CERAMIC,facets=WHITE_SKIN)
    canopy(m,[(-79,74,79,32,24),(-57,74,98,45,30),(-36,74,108,46,32),
              (-23,74,111,46,33),(8,73,111,45,33),(24,72,106,44,32),
              (60,70,82,43,31),(76,68,72,39,28)],
           brow=(2,4),pillars=[1,3],frame=CERAMIC,tint='green')
    # A parked wiper assembly follows the rake of the screen.
    for s in (-1,1):
        rod(m,(74,-24*s,73.8),(60,-7*s,83.3),.82,BLACK,6)
        beam(m,(62,-29*s,81.9),(58,-1*s,84.6),1.5,1.3,INK,cut=.3,bevel=.15)
        disc(m,(74,-24*s,74.),1.7,1.5,TITANIUM,ry(.63),8,.2)
    # Cab roof has a single service stripe, a small optical unit and flush latches.
    roof_sensor(m,(-16,0,116),29.)
    for y,w,col in [(19,5.,ORANGE),(23,1.3,CARBON)]:
        label(m,(-7.7,y,115.5),30,w,col)
    id_panel(m,(-8,-19,115.52),'01',size=10.,rot=rz(-np.pi/2))
    # Flat induction cowling behind the cab, with a heat exchanger as its rear wall.
    fuselage(m,[(-128,53,78,44,44,4,5),(-116,56,91,49,46,4,6),
                 (-87,60,91,50,46,5,6),(-66,65,87,48,42,4,5),
                 (-57,69,80,45,40,3,2)],CARBON,facets=DARK_SKIN)
    outlet(m,(-128,0,60),59,27,'-x',vanes=5,edge=TITANIUM,depth=3.)
    block(m,(-98,0,90.6),(39,75,3.8),INK,5.,.8)
    outlet(m,(-98,0,92.5),34,54,I,vanes=7,horizontal=False,edge=GRAPHITE,depth=1.8)
    beam(m,(-129,0,77),(-115,0,91),85.,3.,GRAPHITE,cut=2.,bevel=.65)
    vent=axes([1,0,1],Y)
    for y in (-30.,30.):
        block(m,(-123.5,y,85.5),(15.,16.,2.4),PEARL,2.,.6,vent)
        signed_panel(m,(-124.5,y,86.5),11.,2.8,ORANGE,vent,.5)
    lamp(m,(-123.5,0,85.5),36.,7.,np.array([-Y,vent[0],vent[2]]),RED)
    pushbar(m,-125,95,33,True)
    lamp(m,(-130,0,42.5),34.,4.2,'-x',AQUA)
    # Two replaceable corner modules guard the radiator and house the brake lights.
    block(side,(-126.,39.,61.),(12.,17.,32.),CERAMIC,3.,1.4,side=PEARL)
    block(side,(-132.,39.,62.),(12.,24.,3.2),BLACK,2.,.5,'-x')
    for j in (-1,0,1):
        label(side,(-133.9,39.,62.+j*6.2),8.,2.6,RED if j else AMBER,.7,'-x')
    # Tapered service pod above the rear suspension, split by a real air intake.
    fuselage(side,[(-123,64,76,8,9,2,2),(-101,73,91,12,10,3,3),
                    (-79,74,94,12,11,3,4),(-59,73,93,11,9,3,3),
                    (-49,68,81,8,7,2,3)],PEARL,cy=55.,facets=WHITE_SKIN)
    outlet(side,(-73.,66.,84.),30.,13.,'y',vanes=4,horizontal=False,edge=INK)
    beam(side,(-116,65,73),(-98,65,80),3.,2.4,ORANGE)
    # Side access door, contrasting rocker guard and deep kickplate.
    plate(side,[(-21,55),(-12,31),(21,30),(36,50),(30,68),(-17,67)],
          44,59,GRAPHITE,rot='y',bevel=1.25,side=CARBON)
    plate(side,[(-18,57),(-10,41),(19,41),(30,58),(27,69),(-18,69)],
          58,61,CERAMIC,rot='y',bevel=.78,side=ASH)
    signed_panel(side,(-21,61.2,56),4.,21.,ORANGE,'y',-6.)
    block(side,(-6,60,30),(40,16,5.6),CARBON,3.,.85)
    for i in range(5):
        label(side,(-19+i*6.,63,32.96),2.9,7.,TITANIUM,.4)
    tube(side,[(-42,46,22),(-28,58,20),(-19,63,20),(8,63,20),(17,57,21),
               (23,48,24)],2.,COPPER,8)
    # Glass sill, rear-view camera and safety telltale.
    beam(side,(-50,47,78),(63,45,72),4.8,4.9,BLACK,cut=1.)
    beam(side,(-37,50,78),(42,49,74.5),2.,1.5,COPPER,cut=.45,bevel=.2)
    rod(side,(26,43,83),(24,55,88),1.28,GRAPHITE,7)
    block(side,(25,56,89),(13,6.2,5.2),CARBON,1.7,.68)
    label(side,(25,59.24,89),7.9,1.55,AMBER,rot="y")
    for x in [-75,57]:
        suspension(side,x,76)
        mudguard(side,x,76,cover=CERAMIC if x>0 else PEARL,length=.95,open_front=x>0)
    # Armoured copper coolant return, visible under the forward shoulder.
    tube(side,[(50,46,58),(60,50,64),(72,50.5,66),(85,50,59),(94,44,45)],
         2.5,COPPER,7)
    for x in (63,68):
        rod(side,(x,50,64.9),(x+1.7,50.3,65.2),3.2,GRAPHITE,7)
    # Wraparound nose blade with an unbroken lower air gap.
    fuselage(m,[(64,56,71,47,48,2,3),(83,55,69,46,49,3,3),
                 (103,54,62,41,42,2,2)],CERAMIC,facets=WHITE_SKIN)
    block(m,(101,0,50),(10,87,14),INK,4,1.)
    outlet(m,(106,0,49.5),22,11,'x',vanes=3,depth=2.)
    lamp(side,(106,28.,50.4),26,8.3,'x',WHITE,AMBER)
    br = axes([20,0,-7],Y)
    signed_panel(side,(92,26,66.1),16.5,6.,ORANGE,br,-1.3)
    for j in range(3):
        label(side,(90-j*4,10,66.93+j*1.4),1.8,12.,GRAPHITE,.32,br)
    # Split front cross member. The pickup hoses terminate in the lower plenum.
    block(m,(101,0,34.5),(13,101,10),GRAPHITE,2.5,1.3,trim=STEEL)
    block(m,(108,0,35),(39,7,2.4),COPPER,1.5,.48,'x')
    hazard(m,(109.45,0,35.),28,5,'x',4,INK,None)
    beam(side,(74,31,32),(102,48,34),7,7,STEEL)
    sweep_arm(side,(103,44,35),mounts("buggy","discs")[1])
    m.pair(side)
    for s in (-1,1):
        id_panel(m,(-3.,61.24*s,56.),"01","y" if s>0 else "-y",12.6)
    return m


def scout():
    """Kestrel. A narrow cockpit on a motorcycle swingarm and wide front track."""
    m, side = Mesh(), Mesh()
    fuselage(m,[(-66,45,74,13,21,5,6),(-48,27,80,17,26,6,7),
                 (-12,17,79,16,27,6,6),(44,16,65,14,26,5,6),
                 (91,21,52,13,20,4,5),(116,28,42,10,13,3,4)],
              CARBON,facets=DARK_SKIN)
    # Narrow undertray and a three-piece ceramic beak.
    fuselage(m,[(-70,63,85,21,23,4,4),(-13,44,79,30,31,5,5),
                 (27,36,70,28,29,6,5),(81,34,58,22,25,5,4),
                 (113,33,49,16,17,3,4),(121,36,44,12,13,2,2)],
              PEARL,facets=WHITE_SKIN)
    fuselage(m,[(-58,68,87,25,26,3,5),(-10,56,78,31,29,4,6),
                 (28,50,69,29,25,4,4),(77,45,58,23,22,3,3),
                 (115,42,49,14,15,2,2)],PETROL,
              facets=[GRAPHITE,INK,PETROL,OCEAN,JADE,OCEAN,PETROL,INK])
    canopy(m,[(-79,79,88,18,11),(-60,79,104,23,13),(-39,76,112,27,15),
              (-25,73,113,28,16),(-7,67,110,28,15),(19,63,98,26,14),
              (61,55,69,22,10),(86,51,55,18,9)],
           brow=(2,3),pillars=[1],frame=CERAMIC,tint='black',narrow=True,peak=.8)
    # Flight recorder spine with flow separation fins. The single rear wheel
    # fits entirely below the tail beam. The port arm carries the final drive.
    fuselage(m,[(-142,70,76,10,10,1,2),(-122,71,84,16,14,3,4),
                 (-94,71,95,18,16,4,5),(-75,72,104,19,14,3,4),
                 (-44,76,108,21,16,4,4)],GRAPHITE,facets=DARK_SKIN)
    fuselage(m,[(-143,73,80,10,8,1,2),(-116,77,90,18,13,3,3),
                 (-87,86,105,15,11,4,3),(-63,89,113,13,8,4,4),
                 (-47,98,110,12,10,2,3)],CERAMIC,facets=WHITE_SKIN)
    lamp(m,(-142,0,76.),18.5,6.3,'-x',RED)
    aft=axes([29,0,15],Y)
    outlet(m,(-102,0,98.2),26.,17.,aft,vanes=4,horizontal=False,edge=GRAPHITE)
    block(m,(-67,0,111.),(21.,8.,4.3),GRAPHITE,1.8,.7,ry(-.30))
    rod(m,(-72,0,111.),(-91.,0,123.),1.07,INK,6)
    rod(m,(-91.,0,123.),(-94.,0,123.4),1.45,ORANGE,7)
    # Chain case, rear pivot bearing and exposed oil-over-gas damper.
    plate(m,[(-109,27),(-95,22),(-54,27),(-38,34),(-39,45),(-63,47),
             (-102,44),(-112,37)],17.,25.,GRAPHITE,rot='-y',bevel=1.35,trim=TITANIUM)
    rod(m,(-103.,-26.,34.),(-103.,-10.,34.),7.25,INK,12)
    disc(m,(-103.,-26.,34.),7.3,4.,COPPER,'-y',12,.45)
    disc(m,(-103.,-28.,34.),3.8,1.5,STEEL,'-y',6,.25)
    for j in range(4):
        signed_panel(m,(-89.+j*8.,-25.25,34.),3.2,9.,INK,'-y',2.7)
    piston(m,(-98,-22,40),(-55,-25,78),3.8,COPPER)
    rod(m,(-106,-21,40),(-126,-19,73),2.3,CARBON,7)
    # Starboard monoshock and wheel-speed pickup terminate at the opposite dropout.
    beam(m,(-103,24,34),(-40,24,30),7.,7.,INK)
    rod(m,(-103,24,34),(-103,18.5,34),4.1,TITANIUM,8)
    disc(m,(-103,27,34),4.95,3.1,TITANIUM,'y',8,.7)
    piston(m,(-101,24,34),(-58,24,66),3.2,GRAPHITE)
    # Winglets cover the suspension top with a narrow titanium blade, leaving
    # the copper front struts and half shafts visible.
    suspension(side,63,70,exposure=-.75)
    tube(side,[(32,22,42),(42,33,52),(60,36,61),(77,39,59),(86,24,43)],
         2.35,COPPER,7)
    beam(side,(34,24,56),(54,41,74),5.4,5.2,GRAPHITE)
    beam(side,(54,41,74),(68,67,74.5),5.,5.,GRAPHITE)
    plate(side,[(29,65),(43,53),(68,52),(82,59),(95,71),(92,78),(63,83),(42,81)],
          72.2,76.,INK,bevel=.82,side=CARBON,trim=STEEL)
    plate(side,[(38,66),(51,54),(68,54),(83,64),(93,72),(85,75),(51,77)],
          75.8,78.6,CERAMIC,bevel=.77,side=PEARL)
    patch(side,(0,0,78.85),[(54,57),(66,57),(86,71),(71,71)],JADE)
    patch(side,(0,0,78.86),[(48,60),(50,58),(66,71),(58,71)],ORANGE)
    lamp(side,(35,74,74.3),9.,4.,'-x',RED)
    # Deep tapered outboard cheek intakes and service rails at the waist.
    fuselage(side,[(-76,65,79,4,4,1,2),(-54,47,80,8,7,3,3),
                    (-26,43,79,8,7,2,3),(0,45,71,7,6,2,3),
                    (19,46,64,5,4,2,2)],PEARL,cy=30.,facets=WHITE_SKIN)
    plate(side,[(-10,55),(3,47),(43,49),(60,64),(51,77),(13,71)],
          34.,39.,CERAMIC,rot="y",bevel=.9,side=PEARL)
    outlet(side,(-40,39.,63.),20,16,'y',vanes=3,horizontal=False,edge=CARBON,depth=1.8)
    plate(side,[(47,76),(66,76),(74,94),(66,97),(56,91)],
          17.,25.2,GRAPHITE,rot='y',bevel=.65,side=INK)
    patch(side,(0,25.36,0),[(52,78),(56,78),(68,94),(65,94)],COPPER,'y')
    tube(side,[(-58,26,47),(-36,33,38),(-9,33,34),(18,29,32),(36,24,30)],
         2.45,COPPER,8)
    for i in (-34, -12):
        rod(side,(i,33,38-(i+36)*.145),(i+3,33,37.5-(i+36)*.145),3.2,INK,8)
    beam(side,(-36,29,27),(29,26,21),8.2,4.3,GRAPHITE,cut=2.)
    beam(side,(-60,26,82),(71,21,58),2.7,3.4,BLACK,cut=.56,bevel=.38)
    rod(side,(-3,27,73),(-6,36,77),1.24,TITANIUM,6)
    block(side,(-8,37,78),(12.,5.8,4.3),INK,1.8,.57)
    label(side,(-8,40.,78.),8.,1.4,AQUA,rot='y')
    # Pack a single pickup underneath the long optical head.
    sweep_arm(m,(110,0,34),mounts("scout","discs")[0],colour=GRAPHITE,accent=TEAL)
    lamp(m,(121,0,41.5),23,7.2,'x',ICE,AMBER)
    br=axes([30,0,-8],Y)
    block(m,(97,0,53.8),(31.,16.,2.4),GRAPHITE,4.3,.7,br)
    label(m,(97.4,0,55.25),23.,4.2,ORANGE,.5,br)
    m.pair(side)
    for s in (-1,1):
        id_panel(m,(-13.,s*39.3,60.),'03','y' if s>0 else '-y',10.6,INK,TEAL)
    return m


def hopper(m):
    """Open, double-walled flared hopper with a recessed live-bottom conveyor."""
    # Each rim is a clipped rectangle. Follow the exterior upwards, then
    # return down the inside so both walls are visible with backface culling.
    def rim(x0, x1, y, z, cut):
        path=np.asarray(rect(x1-x0,2*y,cut)) + [(x0+x1)/2,0]
        return np.c_[path,np.full(8,z)]
    bed = [rim(-159,-41,55,74,9),rim(-165,-35,60,84,10),
           rim(-188,-18,83,137,12),rim(-192,-14,87,140,12),
           rim(-192,-14,87,149,12),rim(-190,-16,85,151,11),
           rim(-182,-24,77,151,10),rim(-179,-27,74,148,10),
           rim(-179,-27,74,141,10),rim(-157,-43,51,88,8),
           rim(-154,-46,48,84,7)]
    cols=[CARBON,PEARL,GRAPHITE,INK,STEEL,TITANIUM,COPPER,BRONZE,GRAPHITE,BLACK]
    for i,col in enumerate(cols):
        grid(m,bed[i:i+2],col,flat=True)
    # Closed bottom below the conveyor.
    cap(m,bed[0],BLACK,Z,True)
    cap(m,bed[-1],INK,Z)
    block(m,(-100,0,85.),(103.,85.,2.4),VOID,6.,.5)
    for i in range(11):
        x=-147+i*9.4
        block(m,(x,0,87.),(5.4,78.,3.6),GRAPHITE,1.,.55,trim=STEEL)
        for s in [-1,1]:
            label(m,(x,36*s,88.98),3.5,2.,TITANIUM,.45)
    # External pressed ribs echo the widening side panels. An interior lining
    # and tie-down pockets retain the same perspective from the chase camera.
    side=Mesh()
    for a,b in [(-155,-174),(-131,-141),(-65,-56),(-45,-32)]:
        beam(side,(a,60,82),(b,84,141),6.,5.,CERAMIC,up=Y,cut=1.,bevel=.55)
        beam(side,(a,50,88),(b,74,142),3.7,3.6,STEEL,up=Y,cut=.8,bevel=.36)
        block(side,(b,87.,144.5),(10.,3.,8.),COPPER,1.,.55)
    for x in [-159,-105,-49]:
        block(side,(x,81,151.2),(21,7.,1.9),INK,.7,.35)
        label(side,(x,81.,152.26),13,2.6,BRONZE,.6)
    # Wide chevron on the side wall, with a readable registration panel between ribs.
    right=axes(-X,[0,23,53])
    centre=np.array([-98.5,71.95,110.5])
    block(side,centre,(60.,40.,2.6),CERAMIC,4.,.6,right,side=ASH)
    signed_panel(side,centre-19*right[0]+right[2]*1.5,5.,31.,ORANGE,right,5.3)
    for x in [-156,-63]:
        label(side,(x,87.22,144.5),25.,3.8,ORANGE,.35,'y')
    # Hydraulic tipping ram and reinforced lower frame.
    piston(side,(-59,67,74),(-38,79,129),3.6,COPPER)
    disc(side,(-38,79,129),5.,6.,STEEL,'y',10,.65)
    block(side,(-153,64,76),(35,20,10),CARBON,2.,.9)
    disc(side,(-158,74.,77.),6.8,5.,TITANIUM,'y',10,.6)
    disc(side,(-158,77.,77.),3.4,1.6,INK,'y',6,0.)
    m.pair(side)
    for s in [-1,1]:
        frame=axes(-s*X,[0,s*23,53])
        id_panel(m,(-99,s*73.45,110.),'04',frame,20.,INK,COPPER)
    # Tailgate sits on the inclined rear wall. Top hinge and protected release.
    aft=axes(-Y,[-23,0,53])
    pos=np.array([-177.,0,110.5])
    block(m,pos,(105.,42.,3.8),CARBON,5.,.83,aft,trim=STEEL)
    block(m,pos+aft[2]*2.,(91.,30.,2.),GRAPHITE,3.2,.54,aft)
    for i in range(3):
        label(m,pos+aft[1]*(9.-i*8.)+aft[2]*3.2,76.,3.,BLACK,.5,aft)
    for y in (-57,57):
        beam(m,(-164,y*.81,84),(-190,y,141),7.,6.,CERAMIC,up=-X)
        disc(m,(-191.,y,143.),4.3,17.,COPPER,'y',10,.48)
        block(m,(-192.,y,142.),(7.,7.,14.),GRAPHITE,1.,.55)
    hazard(m,(-192.3,0,144.6),55.,5.,'-x',7,ORANGE,None)
    # Latch handles on top of the front wall.
    for y in (-49.,49.):
        tube(m,[(-20.,y-12,149.),(-20.,y-12,155.),(-20.,y-9,158.),
                (-20.,y+9,158.),(-20.,y+12,155.),(-20.,y+12,149.)],
             1.4,TITANIUM,7)
    # Load lines and reinforcing bars are visible inside the tub from above.
    for y in (-40.,40.):
        beam(m,(-43.,y*.76,89.),(-27.6,y,142.),4.6,3.7,STEEL,up=-X)
    lining=axes(-Y,[16,0,53])
    wall=np.array([-36.,0.,114.5])
    for i in range(3):
        label(m,wall+lining[1]*(12-i*12),55.-i*5,1.8,COPPER if i==0 else STEEL,
              rot=lining,lift=.42)
    hazard(m,(-27.6,0,144.5),41.,6.,'-x',6,TITANIUM,INK)


def hauler():
    """Mule. Cab-forward six-wheeler with a high tipper over the tandem axles."""
    m, side=Mesh(),Mesh()
    fuselage(m,[(-186,30,59,46,53,6,5),(-160,18,68,49,57,8,8),
                 (-71,16,66,48,58,8,7),(75,17,68,49,58,7,6),
                 (121,22,61,45,54,5,5),(146,31,56,40,48,4,5)],
              GRAPHITE,facets=DARK_SKIN)
    block(m,(-97.,0,69.),(186.,125.,12.),CARBON,6.,1.75,trim=STEEL)
    # A continuous cantilever mud rail spans each pair of tandem tires.
    block(side,(-98.,83.,73.),(169.,43.,6.),INK,5.2,1.,trim=STEEL)
    for x in (-145,-50):
        suspension(side,x,88.)
        block(side,(x,86.,77.),(69.,42.,4.8),PEARL,5.,.77,side=ASH)
        block(side,(x,106.,74.),(54.,3.5,5.4),STEEL,.57,.34)
        label(side,(x,107.9,74.),36.,2.2,ALLOY,rot='y')
        for i in range(3):
            label(side,(x+8*i-8,97,79.62),3.,9.,GRAPHITE,.5)
    block(side,(-97.,83.,76.),(19.,46.,6.),GRAPHITE,3.,.75)
    # Braked bogie pivot in the gap between tires, with plated hub.
    disc(side,(-97.5,72.,36.),9.2,45.,INK,'y',12,.65)
    disc(side,(-97.5,95.,36.),7.,4.,STEEL,'y',12,.48)
    disc(side,(-97.5,97.3,36.),4.,1.6,COPPER,'y',6,.25)
    for x in (-181.,-13.5):
        beam(side,(x,87,73),(x+(-6.3 if x< -100 else 6.3),87,28),34.,3.2,RUBBER,
             cut=1.2,bevel=.5)
    suspension(side,91.,88.)
    mudguard(side,91.,88.,cover=PEARL,overhang=3.)
    # Tank and two climbing treads between the front and middle axle.
    lathe(side,(20.,70.,43.),[(12.,-25),(16.,-22),(17.,-18),(17.,18),
          (16.,22),(12.,25)],[GRAPHITE,TITANIUM,STEEL,TITANIUM,GRAPHITE],16,'x')
    for i in [-15,15]:
        ring(side,(20.,70.,43.),16.5,17.8,i-2,i+2,COPPER,'x',16,.3)
    for z,y in [(23,88),(37,93)]:
        block(side,(20.,y,z),(51.,13.,4.1),GRAPHITE,2.,.65)
        for x in range(1,42,7):
            label(side,(x,y,z+2.21),3.4,7.,TITANIUM,.6)
        for x in (-3.,43.):
            rod(side,(x,84,51),(x,y,z),1.8,STEEL,6)
    # Cockpit tub is tucked forward of the tipper pivot, under a low sun shield.
    fuselage(m,[(-12,58,103,48,53,6,6),(22,58,107,57,58,7,6),
                 (84,55,93,56,56,5,6),(134,52,77,48,52,5,5),
                 (149,46,68,44,45,4,4)],GRAPHITE,facets=WHITE_SKIN)
    fuselage(m,[(-10,84,124,48,44,5,6),(18,84,136,55,49,5,5),
                 (37,80,132,52,49,5,4),(48,80,103,53,50,5,4)],
              BLACK,facets=DARK_SKIN)
    canopy(m,[(5,90,124,49,40),(20,88,140,55,43),(39,85,143,56,44),
              (65,83,142,56,44),(83,80,136,55,43),(118,75,103,52,41),
              (139,70,78,47,38)],
           brow=(1,3),pillars=[1,2],frame=CERAMIC,seal=INK,tint='green')
    # Deep brow shade, narrow running lights and cargo inspection camera.
    block(m,(65,0,143),(15.,102.,5.4),GRAPHITE,2.3,.75,ry(.1))
    lamp(m,(72.,0,143.),77.,4.4,'x',ICE,AMBER)
    beam(m,(65.,0,142.1),(83,0,136.1),2.5,1.7,INK,cut=.45,bevel=.25)
    beam(m,(83,0,136.1),(118,0,103.1),2.5,1.7,INK,cut=.45,bevel=.25)
    beam(m,(118,0,103.1),(139,0,78.1),2.5,1.7,INK,cut=.45,bevel=.25)
    rod(side,(136.,29.,82.),(122.,10.,99.),1.,INK,6)
    beam(side,(120.,4.,101.5),(124.,36.,96.6),1.85,1.6,BLACK,cut=.4,bevel=.2)
    roof_sensor(m,(39.,0,148.4),42.,PEARL)
    for y in (-34,34):
        block(m,(42.,y,148.5),(43.,4.5,3.4),STEEL,1.,.44)
        label(m,(42.,y,150.3),29.,2.,ORANGE,rot=I)
    # Lower side doors, entry rails and armoured fender roots.
    plate(side,[(-92,78),(-41,51),(0,52),(3,94),(-18,111),(-51,98)],
          52,64,CERAMIC,rot='y',bevel=1.35,side=PEARL)
    plate(side,[(-56,66),(-13,59),(-5,61),(-5,88),(-56,83)],
          63.6,65.7,CARBON,rot='y',bevel=.55,side=STEEL)
    block(side,(6.,65.,90.),(5.,13.,61.),GRAPHITE,1.25,.65)
    tube(side,[(5,68,107),(0,75,100),(0,75,63),(5,68,57)],1.6,COPPER,8)
    tube(side,[(46,65,85),(53,71,82),(56,71,61),(53,65,57)],1.6,TITANIUM,7)
    block(side,(22.,65.65,83.7),(13.,1.9,2.5),TITANIUM,.52,.25)
    # The swept black shoulder below the glass doubles as a gutter.
    beam(side,(29,55.,94.),(134,50.,75.),5.5,6.,BLACK)
    beam(side,(63,58.,86.6),(134,53.,73.9),2.6,2.3,ORANGE,cut=.55,bevel=.3)
    rod(side,(85.,52.,113.),(81.,68.,113.),1.65,STEEL,7)
    block(side,(80.,70.,112.),(10.,6.,17.),INK,1.75,.6)
    label(side,(80.,73.2,112.),4.,11.,AMBER,.6,'y')
    # Black forward grille spans the wide cab, above a split pickup frame.
    block(m,(147.,0,53.),(12.,101.,25.),INK,4.,1.1)
    outlet(m,(153.,0,54.),48.,20.,'x',vanes=4,edge=STEEL,depth=3.)
    for z in (49.5,58.5):
        lamp(side,(153.,37.,z),20.,7.5,'x',WHITE if z>50 else ICE,AMBER)
    block(m,(144.,0,35.),(13.,110.,9.),GRAPHITE,3.,1.2,trim=STEEL)
    hazard(m,(150.7,0,35),44.,5.2,'x',6)
    sweep_arm(side,(141.,49,34.),mounts('hauler','discs')[1],colour=PEARL,accent=COPPER)
    # Split rear towing bar, operating lights and tailgate release.
    pushbar(m,-185,129.,32.,True)
    outlet(m,(-187.,0.,55.),64.,18.,'-x',edge=GRAPHITE)
    lamp(side,(-187.,49.,53.),26.,12.,'-x',RED,AMBER)
    lamp(side,(-182.,87.,74.),28.,6.,'-x',RED)
    for i in range(3):
        label(side,(-189.6+i*1.31,87.,31.+i*8.),21.,3.,TITANIUM,.5,
              np.array([-Y,unit(np.array([.14,0,1.])),unit(np.array([-1.,0,.14]))]))
    m.pair(side)
    for s in (-1,1):
        id_panel(m,(30,66*s,73),'04','y' if s>0 else '-y',11.,PEARL)
    hopper(m)
    return m


def header(m):
    """Strata's three-head cutter beam, hydraulic lift and cast end guards."""
    side=Mesh()
    block(m,(161.,0.,47.),(21.,329.,20.),INK,6.,1.6,trim=STEEL)
    block(m,(161.,0.,58.),(23.,309.,6.4),STONE,4.,1.1,side=GRAPHITE)
    block(m,(172.,0.,45.),(300.,10.,3.5),CARBON,1.4,.65,'x')
    for i,p in enumerate(mounts("combine","discs")):
        x,y,z=p
        sweep_arm(m,(168,y,46.),p,1.1,colour=PEARL,accent=ORANGE,hose=False)
        block(m,(161.,y,59.),(30.,30.,8),GRAPHITE,4.,1.,trim=TITANIUM)
        disc(m,(161.,y,63.2),9.,2.8,INK,n=12,bevel=.35)
        disc(m,(161.,y,64.5),6.,1.5,COPPER,n=10,bevel=.38)
        # Thick suction hoses arch high over each reduction box. A line clamp
        # marks every change of material at the elbow.
        path=bezier([168,y,48],[176,y,79],[201,y,72],[206,y,40],11)
        tube(m,path,5.5,RUBBER,10)
        for j in [1,4,6,9]:
            rod(m,path[j],path[j+1],6.3,COPPER if j in (1,9) else GRAPHITE,10)
    # Raised vacuum intake hood between each pair of reduction gearboxes.
    plate(side,[(161,19),(182,27),(205,42),(205,72),(181,87),(161,95)],
          29.,46.,GRAPHITE,bevel=1.35,side=INK,trim=STEEL)
    plate(side,[(165,28),(182,32),(200,44),(200,70),(182,81),(165,86)],
          43.,49.,PEARL,bevel=1.4,side=CARBON)
    outlet(side,(205.,57.,37.),26.,13.,'x',vanes=3,edge=TITANIUM,depth=2.2)
    hazard(side,(183.,57.,49.23),21.,19.,rz(np.pi/2),4,ORANGE,INK)
    # Outer guards turn obstacles away from the skirts.
    plate(side,[(149,145),(177,146),(222,155),(231,163),(224,175),(158,175),(148,164)],
          27.,49.,GRAPHITE,bevel=2.2,side=CARBON,trim=STEEL)
    plate(side,[(152,150),(176,150),(221,157),(228,164),(219,172),(158,172)],
          46.,55.,STONE,bevel=1.3,side=GRAPHITE)
    label(side,(184.,175.18,38.),47.,5.,ORANGE,.55,'y')
    lamp(side,(224.,165.,43.),15.,8.,'x',WHITE,AMBER)
    block(side,(158.,163.,53.),(21.,19.,14.),ORANGE,2.,1.,side=RUST)
    for i in range(3):
        signed_panel(side,(187+i*7.,164.,55.22),3.,8.,INK,I,2.5)
    # A-pillar lift, spool pivot and pressure lines behind the cutting beam.
    beam(side,(102.,47.,40.),(163.,83.,45.),12.,14.,STEEL,cut=2.5,bevel=1.)
    beam(side,(129.,48.,42.),(160.,49.,44.),13.,15.,GRAPHITE,cut=2.,bevel=1.)
    piston(side,(155.,80.,57.),(106.,56.,95.),5.2,COPPER)
    disc(side,(155.,80.,57.),7.,14.,CARBON,'y',12,.8)
    disc(side,(155.,87.,57.),4.5,2.5,CHROME,'y',8,.32)
    for d in (-6,6):
        tube(side,bezier([142.,43.+d,68.],[153.,42.+d,78.],
                         [153.,50.+d,74.],[159.,52.+d,58.],8),2.1,RUBBER,7)
    m.pair(side)


def separator(m):
    """Transverse ore separator, with removable end plates and cooling jackets."""
    origin=(-112.,0.,124.)
    lathe(m,origin,[(29,-84),(34,-78),(35,-71),(35,71),(34,78),(29,84)],
          [STEEL,BRONZE,CARBON,BRONZE,STEEL],26,'y')
    for y in [-65.,-32.,0.,32.,65.]:
        lathe(m,origin,[(34.,y-3.),(37.,y-2.5),(37.,y+2.5),(34.,y+3.)],
              COPPER if y else BRASS,26,'y',caps=False)
    side=Mesh()
    for y in (16.,49.):
        lathe(side,origin,[(34.5,y-11.),(36.,y-10.5),(36.,y+10.5),(34.5,y+11.)],
              TITANIUM if y<20 else GRAPHITE,14,'y',caps=False,arc=(radians(23),radians(156)))
    disc(side,(-112.,85.,124.),28.,4.,INK,'y',24,.75)
    ring(side,origin,19.,24.7,86.7,90.,PEARL,'y',24,.48)
    ring(side,origin,13.,16.,86.,88.5,COPPER,'y',20,.34)
    disc(side,(-112.,88.,124.),10.,5.,GRAPHITE,'y',12,.5)
    disc(side,(-112.,91.,124.),5.1,2.,STEEL,'y',8,.38)
    for a in np.linspace(0,2*np.pi,6,endpoint=False):
        bolt(side,(-112.+22*np.cos(a),90.1,124.+22*np.sin(a)),1.42,'y')
    # Braced saddle, grab handles and monitoring line.
    beam(side,(-158.,64.,83.),(-143.,64.,131.),11.,8.,CARBON,cut=2.)
    beam(side,(-64.,64.,85.),(-80.,64.,131.),11.,8.,CARBON,cut=2.)
    tube(side,[(-144.,78.,133.),(-155.,78.,135.),(-160.,78.,132.),
               (-163.,78.,118.),(-165.,78.,85.)],2.4,COPPER,8)
    m.pair(side)


def processing_stack(m):
    """Compact paired cyclone filters and access grille alongside the cab."""
    block(m,(9.,-47.,104.),(132.,68.,29.),GRAPHITE,8.,2.4,trim=STEEL)
    for x in (-28.,21.):
        p=(x,-49.,118.)
        lathe(m,p,[(19.,-12.),(20.,4.),(18.,7.),(18.,29.),(20.,31.),(20.,35.),
                   (18.,38.),(13.,39.)],
              [CARBON,STEEL,COPPER,BRASS,INK,TITANIUM,GRAPHITE],18)
        for z in (9.,24.):
            lathe(m,p,[(17.,z),(19.,z+.3),(19.,z+2.4),(17.,z+2.7)],
                  GRAPHITE,n=18,caps=False)
        disc(m,(x,-49.,157.),10.,2.,INK,n=12,bevel=.48)
        for i in (-1,0,1):
            label(m,(x+4*i,-49.,158.22),1.4,12.,ALLOY)
    tube(m,[(-36.,-59.,122.),(-36.,-75.,131.),(-30.,-78.,139.),
            (28.,-78.,139.),(34.,-75.,136.),(39.,-62.,121.)],3.5,TITANIUM,8)
    for x in (-17,10):
        rod(m,(x,-78.,139.),(x+5,-78.,139.),4.6,INK,8)
    fuselage(m,[(39.,99.,136.,34.,31.,6.,6.),(66.,89.,135.,34.,30.,5.,5.),
                (108.,82.,113.,28.,27.,5.,6.),(127.,79.,95.,21.,19.,3.,4.)],
             STONE,cy=-43.,facets=[BLACK,INK,GRAPHITE,STONE,PEARL,STONE,GRAPHITE,INK])
    grille=axes([42,0,-22],Y)
    outlet(m,(87.,-43.,124.85),37.,40.,grille,vanes=6,edge=GRAPHITE,
           horizontal=False,depth=2.6)
    outlet(m,(69.,-76.,111.),36.,18.,'-y',vanes=4,edge=STEEL)
    lamp(m,(127.,-43.,89.),28.,7.5,'x',WHITE,AMBER)


def combine():
    """Strata. Asymmetric mining cab, transverse separator and 3.5 m header."""
    m, side = Mesh(),Mesh()
    fuselage(m,[(-197,38,70,50,57,5,6),(-166,28,86,57,71,8,8),
                 (-89,20,89,56,74,8,8),(39,20,93,57,72,9,8),
                 (112,28,85,54,70,8,8),(143,39,69,50,55,6,6)],
              GRAPHITE,facets=DARK_SKIN)
    block(m,(-26.,0.,86.),(303.,145.,16.),CARBON,11.,2.,trim=STEEL)
    # Heavy pressed fenders, plated steps and replaceable rock guards.
    for x in (-120.,88.):
        suspension(side,x,110.,47.6,1.4)
        mudguard(side,x,110.,47.6,1.4,cover=STONE,length=1.04,overhang=4.)
        beam(side,(x-24.,65.,99.),(x-22.,100.,105.),12.,8.,GRAPHITE)
        beam(side,(x+24.,65.,99.),(x+22.,100.,105.),12.,8.,GRAPHITE)
        hazard(side,(x,108.,109.55),33.,10.,I,5,ORANGE,INK)
    block(side,(-16.,75.,66.),(76.,39.,64.),GRAPHITE,6.,2.3,trim=STEEL)
    plate(side,[(-13,52),(-13,86),(5,95),(43,95),(49,82),(45,50)],
          92.,99.,STONE,rot='y',bevel=1.25,side=CARBON)
    block(side,(-16.,95.,32.),(89.,29.,8.),INK,4.,1.,trim=STEEL)
    for x in (-42.,-29.,-16.,-3.,10.):
        label(side,(x,102.,36.2),8.,8.,TITANIUM,1.5)
    tube(side,[(-60.,83.,50.),(-50.,103.,43.),(-38.,106.,41.),
               (12.,106.,41.),(23.,103.,44.),(28.,89.,49.)],3.1,COPPER,7)
    block(side,(-15.,101.,79.),(56.,7.,24.),CARBON,1.4,.65)
    outlet(side,(-39.,105.,78.),12.,18.,'y',vanes=3,edge=STEEL)
    lamp(side,(136.,68.,68.),17.,10.,'x',WHITE,AMBER)
    # Broad rear cooling pod. The axle housings tuck below its vertical louvers.
    fuselage(m,[(-202.,52.,92.,61.,64.,5.,6.),(-181.,46.,110.,72.,70.,7.,8.),
                 (-157.,51.,114.,74.,70.,6.,7.),(-138.,64.,94.,71.,68.,6.,7.)],
              GRAPHITE,facets=ARMOUR)
    pushbar(m,-195.,146.,39.,True)
    outlet(m,(-202.,0.,72.),65.,33.,'-x',vanes=6,edge=TITANIUM,depth=3.3)
    block(side,(-201.,49.,73.),(11.,25.,39.),STONE,2.,.7)
    for z in (64.,75.,86.):
        lamp(side,(-207.,49.,z),17.,7.,'-x',RED if z<80 else AMBER)
    block(side,(-180.,76.,87.),(33.,13.,43.),CARBON,3.,.95,trim=STEEL)
    outlet(side,(-179.,82.,88.),27.,30.,'y',vanes=4,edge=GRAPHITE,light=TEAL)
    beam(side,(-191.,67.,104.),(-149.,67.,109.),4.,3.4,COPPER)
    # Low current bus and a hinged inspection cover aft of the separator.
    aft=axes([24.,0,4.],Y)
    outlet(m,(-170.,0.,113.),27.,90.,aft,horizontal=False,vanes=6,edge=INK)
    panel=axes([21,0,18],Y)
    lamp(m,(-192.,0,102.),64.,7.,np.array([-Y,panel[0],panel[2]]),RED)
    for i in (-1,1):
        block(m,(-191.,i*47.,102.),(17.,18.,3.9),GRAPHITE,2.5,.63,panel)
        signed_panel(m,(-192.5,i*47.,103.75),12.,4.,JADE,panel,1.8)
    m.pair(side)
    for s in (-1,1):
        id_panel(m,(-10.,s*104.8,78.),'05','y' if s>0 else '-y',15.,PEARL)
    separator(m)
    processing_stack(m)
    # The operator's cabin occupies only the right half of the platform.
    cab=Mesh()
    fuselage(cab,[(-63.,77.,130.,34.,34.,6.,6.),(-42.,78.,139.,43.,42.,7.,6.),
                   (22.,81.,126.,45.,44.,7.,7.),(84.,78.,116.,43.,43.,6.,6.),
                   (126.,78.,98.,35.,36.,4.,4.)],PEARL,facets=WHITE_SKIN)
    canopy(cab,[(-45.,116.,139.,37.,31.),(-32.,114.,158.,42.,34.),
                (-6.,109.,164.,43.,35.),(28.,108.,164.,43.,35.),
                (46.,105.,159.,43.,34.),(93.,100.,121.,42.,33.),
                (112.,97.,103.,37.,30.)],
           brow=(1,3),pillars=[1,2],frame=CERAMIC,tint='black')
    block(cab,(27.,0.,166.),(15.,82.,6.),GRAPHITE,3.,.9)
    lamp(cab,(35.,0.,166.),65.,5.,'x',ICE,AMBER)
    roof_sensor(cab,(9.,7.,169.),26.,CERAMIC)
    for y in (-27.,27.):
        block(cab,(-4.,y,169.),(39.,5.,3.6),GRAPHITE,1.,.45)
        label(cab,(-4.,y,170.96),31.,2.,ORANGE)
    beam(cab,(46.,0.,159.),(93.,0.,121.),2.6,2.4,BLACK)
    beam(cab,(28.,0.,164.),(46.,0.,159.),2.6,2.4,BLACK)
    beam(cab,(93.,0.,121.),(112.,0.,103.),2.6,2.4,BLACK)
    plate(cab,[(-64,102),(11,107),(28,121),(27,133),(11,132),(-51,112)],
          39.,46.,CERAMIC,rot="y",bevel=.65,side=INK)
    beam(cab,(-32.,44.,118.),(91.,43.,106.),4.5,4.,GRAPHITE)
    tube(cab,[(-26.,46.,124.),(-23.,53.,127.),(7.,53.,124.),(15.,47.,117.)],
         2.1,COPPER,7)
    rod(cab,(-29.,-25.,158.),(-51.,-25.,182.),1.44,GRAPHITE,6)
    disc(cab,(-51.,-25.,182.),2.2,3.1,AMBER,'z',8,.2)
    outlet(cab,(-62.,0.,113.),49.,23.,'-x',vanes=4,edge=GRAPHITE)
    m.place(cab,(0.,34.,0.))
    lamp(m,(126.,34.,94.),52.,8.,'x',WHITE,AMBER)
    corner=axes([31.,0.,-16.],Y)
    outlet(m,(132.,0.,76.5),21.,67.,corner,vanes=3,horizontal=False,edge=CARBON)
    header(m)
    return m
