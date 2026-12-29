"""Ducted VTOL skimmers. The ducts, nozzles, stators and shoes are fixed."""
from math import cos, sin, pi
import numpy as np
from geometry import (TAU, Mesh, basis, X, Y, Z, I, ry, rz, ring, lathe,
                      rod, tube, grid, unit)
from fabrication import (axes, fuselage, plate, block, beam, patch, signed_panel,
                         bolt, label, outlet, stencil)
from coachwork import lamp, canopy
from finish import (CERAMIC, PORCELAIN, PEARL, ASH, BLACK, VOID, CARBON, INK, GRAPHITE,
                    STEEL, CHROME, TITANIUM, ALLOY, ORANGE, COPPER,
                    PETROL, JADE, TEAL, AQUA, WHITE, ICE, AMBER, RED)
from rig import mounts

HULL = [BLACK, CARBON, GRAPHITE, PEARL, CERAMIC, PEARL, GRAPHITE, CARBON]
DARK = [VOID, INK, CARBON, GRAPHITE, STEEL, GRAPHITE, CARBON, INK]
CERAMIDES = [CARBON, STEEL, PEARL, CERAMIC, PORCELAIN, CERAMIC, PEARL, STEEL]


def fan_duct(m, origin, scale=1., *, integrated=False):
    """A full-depth flared inlet, heat shield and underslung stator spider."""
    o = np.array(origin)
    def pt(x,y,z):
        return o+scale*np.array([x,y,z])
    def rev(profile,cols,n=40):
        lathe(m,o,np.array(profile)*scale,cols,n,caps=False,crease=40)
    def seal(a,b,z0,z1,col,n=40,arc=None,bevel=0.):
        ring(m,o,a*scale,b*scale,z0*scale,z1*scale,col,'z',n,bevel*scale,arc)
    # The throat stays outside the tip path including its polygonal chord error.
    if integrated:
        rev([(75,-16),(79,-11),(79,10),(76,14),(72,14),(70,9),(69.4,4),
             (69.4,-7),(71,-14),(75,-16)],
            [GRAPHITE,CARBON,STEEL,TITANIUM,INK,BLACK,VOID,GRAPHITE,CARBON],36)
        seal(72.,74.,14.,14.65,COPPER,36)
    else:
        rev([(75,-30),(82,-25),(88,-14),(89,5),(87,12),(83,16),(78,16.5),
             (73,14),(70,9),(69.6,4),(69.6,-8),(71,-20),(75,-30)],
            [GRAPHITE,STEEL,CARBON,INK,GRAPHITE,TITANIUM,ALLOY,GRAPHITE,INK,
             VOID,GRAPHITE,BLACK],48)
        seal(87.5,90.,-8,-3,COPPER,48,bevel=.4)
        seal(75,81,-29.,-26.,INK,40)
        seal(72.,74.,12.5,15.1,COPPER,48)
        # Individually seated ceramic tiles. The inboard sector is left open
        # where the duct is joined to the central intake.
        for j in range(10):
            angle = TAU*j/10
            if j in (7,8):
                continue
            col = CERAMIC if j not in (0,4) else PEARL
            arc = (angle+.019,angle+TAU/10-.019)
            seal(76.,87.5,11.8,17.1,col,6,arc,.6)
            for a in (angle+.079,angle+.53):
                bolt(m,pt(81.5*cos(a),81.5*sin(a),17.25),1.,colour=TITANIUM)
            if j in (1,3):
                seal(77.,87.,16.95,17.65,ORANGE,4,(angle+.13,angle+.30))
                seal(77.,87.,16.95,17.65,GRAPHITE,2,(angle+.345,angle+.40))
    # Three stationary swept struts keep the drive wires well below the rotor.
    for j in range(3):
        a = j*TAU/3+.17
        br = rz(a)
        plate(m,np.array([(8,-5),(69,5),(74,13),(66,14),(8,4)])*scale,
              -18.*scale,-12.4*scale,CARBON,o,br,.65*scale,side=INK,trim=STEEL)
        beam(m,pt(*(np.array([15,0,-16])@br)),pt(*(np.array([73,9,-16])@br)),
             1.7*scale,3.1*scale,COPPER,cut=.3,bevel=.2)
    lathe(m,o,np.array([(8,-25),(13,-21),(15,-17),(15,-13),(9,-11),(8,-8)])*scale,
          [GRAPHITE,COPPER,INK,STEEL,BLACK],14)
    # Recessed, discontinuous position lights inside the lip.
    for j in range(3):
        a = j*TAU/3+.25
        seal(69.55,70.34,6.1,7.85,AQUA,5,(a,a+.52))


def thrust_nozzle(m, y, z, x=-203., radius=23.):
    """An axial jet with separate throat, petals and heat-stained outer shroud."""
    o = np.array([x,y,z])
    s = radius/23.
    def rev(profile,col,n=24,caps=False):
        lathe(m,o,np.array(profile)*s,col,n,'-x',caps=caps,crease=40)
    rev([(14,-54),(20,-43),(23,-32),(23,-21),(20,-17),(20,-6),(19,0),
         (17,1.1),(15.8,.5),(15.3,-3),(14.6,-14),(12,-23),(14,-54)],
        [GRAPHITE,CARBON,INK,STEEL,COPPER,GRAPHITE,TITANIUM,CHROME,INK,GRAPHITE,
         BLACK,VOID])
    rev([(8,-13),(12,-14),(13.8,-12),(13.8,-9),(11.3,-9),(8,-13)],
        [BLACK,PETROL,JADE,AQUA,PETROL],20)
    rev([(9,-25),(9.7,-14),(6.6,-6),(2.,-4)], [INK,STEEL,BLACK],16,True)
    for i in range(10):
        arc=(TAU*i/10+.025,TAU*(i+1)/10-.025)
        ring(m,o,19.8*s,21.6*s,-16*s,-3.5*s,STEEL if i%2 else GRAPHITE,
             '-x',3,.25*s,arc)
    ring(m,o,22.2*s,23.6*s,-29.*s,-25.*s,COPPER,'-x',24,.35*s)


def shoe(m, x, y, z, length, width, *, colour=TEAL):
    """Composite magnetic skids show the built-in static hovering clearance."""
    r = length/2
    h = width/2
    pad = [(-r+9,-h),(r-18,-h),(r,-h*.5),(r,h*.5),
           (r-18,h),(-r+9,h),(-r,h*.65),(-r,-h*.65)]
    plate(m,pad,0,7,BLACK,(x,y,z),bevel=1.3,trim=STEEL)
    plate(m,np.array(pad)*.975,2.,3.8,colour,(x,y,z),side=colour)
    plate(m,np.array(pad)*.86,6.,14,CARBON,(x,y,z),bevel=1.1,trim=TITANIUM)


def manta_fin(m):
    """Bent twin rudders, held away from the lift fans and nozzle flow."""
    br = np.array([-X,[0,.34,.940425],[0,.940425,-.34]])
    pos = np.array([-102.,43.,93.])
    plate(m,[(-8,0),(58,-2),(70,43),(54,46),(22,23)],
          -3.3,3.3,CERAMIC,pos,br,1.1,side=GRAPHITE,trim=PEARL)
    patch(m,pos,[(46,0),(58,-.5),(69.,42.),(60.,43.)],GRAPHITE,br,3.56)
    patch(m,pos,[(18,16),(34,16),(64,35),(66,41),(54,44)],ORANGE,br,3.65)
    patch(m,pos,[(17,12),(33,12),(38,15),(20,15)],INK,br,3.7)
    inside=np.array([-br[0],br[1],-br[2]])
    patch(m,pos,[(-7,6),(-40,3),(-53,21),(-50,37),(-34,30)],
          PEARL,inside,3.51)
    patch(m,pos,[(-22,17),(-27,22),(-54,39),(-54,32)],
          ORANGE,inside,3.68)
    label(m,pos+57*br[0]+15*br[1]-3.54*br[2],2.,13.,STEEL,rot=inside)
    beam(m,pos+[-54,14,42],pos+[-69,14,41],4.,3.,INK)
    label(m,pos+54*br[0]+9*br[1]+3.7*br[2],3.,5.,ALLOY,rot=br)
    rod(m,pos+[-68,14,41],pos+[-69,14,42],1.45,AMBER,7)


def edge_vent(m, start, end, z, h, *, fill=.75, channels=3, light=None, rim=STEEL):
    """A recessed service panel parallel to a swept leading or trailing edge."""
    a, b = np.array([*start,z]),np.array([*end,z])
    br = axes(b-a,Z)
    width = np.linalg.norm(b-a)
    pos = (a+b)*.5
    outlet(m,pos,fill*width,h,br,vanes=channels,edge=rim,light=light,depth=2.35)
    for sign in (-1,1):
        bolt(m,pos+sign*br[0]*width*(fill*.5+.04)+br[2]*.18,1.18,br,TITANIUM)


def hover():
    """Manta. Twin separate fan pods, centre skiff and paired short tail booms."""
    m,side = Mesh(),Mesh()
    fuselage(m,[(-179,52,78,21,23,5,5),(-137,34,91,27,46,7,12),
                 (-82,25,99,34,59,7,10),(14,23,97,36,57,9,9),
                 (90,31,86,32,51,7,8),(149,45,81,24,40,7,7),
                 (204,58,74,13,22,3,4),(216,61,70,8,13,2,2)],CARBON,facets=HULL)
    fuselage(m,[(-123,71,94,42,39,4,4),(-60,79,105,52,44,5,6),
                 (60,77,100,49,44,6,6),(126,71,91,44,38,5,5),
                 (185,63,81,26,21,4,4),(219,62,72,12,12,2,2)],PEARL,
              facets=CERAMIDES)
    canopy(m,[(-85,92,103,35,22),(-66,95,119,43,26),(-36,96,134,44,28),
              (-8,95,137,44,27),(12,94,136,44,26),(49,92,129,43,25),
              (112,85,103,38,22),(143,82,89,30,19)],
           brow=(2,4),pillars=[1,4],frame=GRAPHITE,seal=BLACK,tint='blue')
    # Slim dorsal spine contains filter media and two pressure equalisation slots.
    fuselage(m,[(-176,66,83,14,12,2,3),(-146,73,100,21,19,4,4),
                 (-103,81,111,22,20,4,5),(-70,85,110,27,25,4,4),
                 (-58,91,103,29,24,3,3)],GRAPHITE,facets=DARK)
    deck=axes([43,0,11],Y)
    outlet(m,(-125,0,106.4),42,26,deck,vanes=6,horizontal=False,edge=INK)
    lamp(m,(-177,0,73),26.,6.,'-x',RED)
    # Keel remains visible in profile. Split runners leave room for the dust inlet.
    shoe(side,-3.,21.,17.,171.,15.,colour=JADE)
    beam(side,(-89,18,32),(134,14,47),7.,9.,TITANIUM)
    block(m,(148,0,48),(55,40,10),INK,7.,1.7)
    outlet(m,(176,0,49),31,10,'x',vanes=3,light=AQUA)
    # Flight-cell belt, ceramic intake scoops and exposed supply manifolds.
    tube(side,[(-83,48,93),(-61,48,99),(-12,47,98),(49,46,94),
               (108,41,88),(143,34,84),(171,26,79)],2.2,INK,7)
    tube(side,[(-88,49,91),(-49,51,95),(47,50,90),(112,46,85),(156,35,78)],
         1.14,COPPER,7)
    fuselage(side,[(-116,62,84,8,8,3,3),(-84,61,100,13,11,3,5),
                    (-31,67,97,12,11,4,5),(54,67,93,11,9,3,4),
                    (97,69,88,9,8,3,3)],PEARL,cy=53.,facets=CERAMIDES)
    outlet(side,(97,53,78),15,15,'x',vanes=3,edge=GRAPHITE,depth=3.)
    # Long split bow with a dark centre channel and a flush optical array.
    plate(side,[(128,30),(150,11),(188,6),(215,7),(210,18),(154,46)],
          -3.,4.1,CERAMIC,(0,0,99.),ry(.119),1.2,side=GRAPHITE,trim=PEARL)
    lamp(m,(219,0,66.5),22,6.5,"x",ICE)
    beam(side,(185,26,69),(213,13,66),3.4,2.3,AQUA,cut=.4)
    # Front and aft bridge skins stay outside the entire spinning annulus.
    plate(side,[(51,44),(135,31),(166,39),(148,74),(86,168),(72,165),(61,103)],
          61.,81.,PEARL,bevel=2.4,side=GRAPHITE,trim=ASH)
    plate(side,[(70,54),(133,38),(158,43),(144,69),(86,160),(76,149),(69,95)],
          79.,85.5,CERAMIC,bevel=1.4,side=CARBON)
    plate(side,[(122,42),(148,43),(139,65),(96,128),(86,127),(99,88)],
          85.3,86.4,PEARL,bevel=.25)
    patch(side,(0,0,86.74),[(117,56),(130,53),(114,82),(102,88)],ORANGE)
    patch(side,(0,0,86.8),[(102,89),(114,84),(110,91),(99,95)],GRAPHITE)
    edge_vent(side,(148,74),(86,168),71,14,fill=.77,rim=STEEL)
    edge_vent(side,(166,39),(148,74),71,10,fill=.70,channels=2,light=WHITE)
    # The front cover incorporates a narrow anti-icing strip and a service seam.
    beam(side,(158,51,83),(93,150,83),2.8,2.5,COPPER,cut=.6,bevel=.3)
    beam(side,(141,48,86.65),(106,105,86.65),1.,.84,GRAPHITE,cut=.22,bevel=.12)
    plate(side,[(-161,41),(-110,25),(-55,45),(-59,95),(-81,155),
                (-105,164),(-134,119)],55.,85.,GRAPHITE,bevel=2.1,side=CARBON)
    plate(side,[(-145,62),(-92,56),(-75,89),(-92,155),(-106,157),(-128,114)],
          81.,90.,CERAMIC,bevel=1.6,side=ASH)
    outlet(side,(-110,101,90.5),25.,32.,I,vanes=4,edge=GRAPHITE)
    edge_vent(side,(-105,164),(-134,119),69,18,fill=.70,rim=COPPER)
    edge_vent(side,(-134,119),(-161,41),70,15,fill=.7,channels=3,rim=GRAPHITE,light=RED)
    for i in range(3):
        signed_panel(side,(-109+i*4.3,131.,90.24),2.2,9.,ORANGE if i==0 else GRAPHITE,I,3.)
    # Outboard protective skid wraps around the duct in plan.
    fan_duct(side,mounts("hover","rotors")[1])
    fuselage(side,[(-103,72,81,4,4,1,2),(-76,62,89,7,8,3,4),
                    (-31,56,95,11,12,4,4),(28,53,96,12,11,4,5),
                    (69,63,87,8,8,3,4),(85,71,80,4,4,1.5,2)],INK,cy=231.,facets=HULL)
    tube(side,[(-94,236,73),(-73,239,69),(-34,243,66),(29,243,64),
               (65,239,71),(81,235,75)],1.9,STEEL,7)
    lamp(side,(0,243,76),54,6.5,'y',AQUA)
    lamp(side,(-101,231,76),8,5,'-x',RED)
    for j in range(3):
        label(side,(-40+j*5,230,94.8+j*.22),2.6,8.,INK,.45,I)
    rod(side,(24,224,95),(24,237,95),2.2,ORANGE,6)
    rod(side,(24,224,94),(24,224,82),2.2,ORANGE,6)
    rod(side,(24,237,94),(24,241,83),2.2,ORANGE,6)
    # Twin rear jets retain the existing exhaust line of action.
    fuselage(side,[(-177,55,94,18,19,5,6),(-154,48,100,24,23,7,6),
                    (-121,44,105,27,26,7,8),(-91,49,105,28,25,7,7),
                    (-71,57,94,24,24,5,6)],INK,cy=38.,facets=CERAMIDES)
    thrust_nozzle(side,38,76,-205.,23.)
    manta_fin(side)
    m.pair(side)
    # Single-sided registration, away from the mirrored airframe.
    stencil(m,(1.8,0,141.02),'02',16,PEARL,axes(-Y,[20.,0.,-1.]))
    return m


def wing_skin(m, o, corners, colours, stripes):
    """Folded wing skin from a circular throat to a swept, polygonal perimeter.

    The wing is pierced all the way through. Each boundary edge owns one panel
    and can taper independently to a thin wingtip without a triangulated cap
    crossing a fan. The central hole follows the duct, including the lower lip.
    """
    p = np.array(corners, float)
    o = np.array(o)
    for i,a in enumerate(p):
        b=p[(i+1)%len(p)]
        # Sample by angle to keep chord error small, even on the long leading edge.
        da, db=a[:2]-o[:2],b[:2]-o[:2]
        arc = np.arctan2(da[0]*db[1]-da[1]*db[0], da@db)
        assert 0 < arc < pi
        angle=np.linspace(0,arc,max(3,int(np.ceil(arc/.17))+1))+np.arctan2(da[1],da[0])
        direction=np.stack([np.cos(angle),np.sin(angle)],axis=1)
        def cross2(a,b):
            return a[...,0]*b[...,1]-a[...,1]*b[...,0]
        t = np.clip(cross2(da,direction) / cross2(direction,db-da),0.,1.)
        outer = a+(b-a)*t[:,None]
        ring_xy = o[:2]+direction*59.9
        pitch = outer[:,2]
        thick = outer[:,3]
        face_xy = outer[:,:2]
        def layer(xy,z):
            return np.c_[xy,np.broadcast_to(z,len(xy))]
        rows=[layer(ring_xy,o[2]-9.7),layer(face_xy-direction*5.,pitch-thick),
              layer(face_xy,pitch-thick+3.),layer(face_xy,pitch+thick-2.),
              layer(face_xy-direction*4.,pitch+thick),layer(ring_xy,o[2]+8.1)]
        cols=[CARBON,INK,GRAPHITE,STEEL if colours[i] is GRAPHITE else PEARL,colours[i],INK]
        for j,col in enumerate(cols):
            # Use a common tangent over each entire run, preserving panel seams.
            grid(m,[rows[j],rows[(j+1)%len(rows)]],col,wrap=False)
        # A flush chord seam joins the edge of one skin to its neighbour.
        if np.linalg.norm(da)>80.:
            rod(m,rows[-1][0]+Z*.32,rows[-2][0]+Z*.25,.43,GRAPHITE,5)
        if i in stripes:
            # Laminated markings follow the actual taper, including the dihedral.
            for t0,t1,col in ((.075,.145,GRAPHITE),(.20,.32,JADE)):
                z0=rows[-2]*(1-t0)+rows[-1]*t0
                z1=rows[-2]*(1-t1)+rows[-1]*t1
                grid(m,np.array([z0,z1])+Z*.38,col,wrap=False)


def injection_nozzle(m,y,z,x,*,width=66):
    """Flattened, vaned electrostatic thruster with an illuminated inner throat."""
    pos=np.array([x,y,z])
    br=basis("-x")
    block(m,pos,(width,24.,32.),CARBON,5.,1.35,br,side=GRAPHITE,trim=TITANIUM)
    block(m,pos-16*X,(width-3.,20.,4.),BLACK,4.,.8,br,trim=COPPER)
    label(m,pos-18.15*X,width-10.,12.,PETROL,2.5,br)
    label(m,pos-18.34*X,width-15.,6.2,AQUA,1.5,br)
    label(m,pos-18.5*X,width-23.,2.,ICE,.4,br)
    for j in range(6):
        offset=(j-2.5)*(width-14)/5
        block(m,pos+[-17.,offset,0],(1.6,15.,5.4),GRAPHITE,.35,.3,br)
    for s in (-1,1):
        beam(m,pos+[6,s*(width/2.-6.),12.],pos+[-18,s*(width/2.-7.),10.],
             4.,3.5,STEEL,cut=1.)


def skimmer():
    """Aurora. Cranked arrow wing, embedded lift cells and a forked tail."""
    m, side = Mesh(), Mesh()
    inner, outer=mounts("skimmer","rotors")[1::2]
    front=[(232,18,68,5),(184,81,69,6),(58,206,76,5),(26,200,77,7),
           (-56,135,78,9),(-148,34,79,12),(-109,17,75,13)]
    rear=[(58,206,76,5),(-52,314,85,5),(-122,335,87,6),(-207,333,91,5),
          (-243,300,92,4),(-171,229,86,5),(-147,145,79,8),(-109,116,77,9),
          (-56,135,78,9),(26,200,77,7)]
    wing_skin(side,inner,front,[PEARL,CERAMIC,GRAPHITE,GRAPHITE,GRAPHITE,ASH,PEARL],
              (0,1))
    wing_skin(side,outer,rear,[CERAMIC,PEARL,GRAPHITE,STEEL,CARBON,GRAPHITE,
                              GRAPHITE,CARBON,GRAPHITE,GRAPHITE],(0,1))
    fan_duct(side,inner,.8,integrated=True)
    fan_duct(side,outer,.8,integrated=True)
    # Electrothermal leading-edge boots run from the nose to the cranked tips.
    for i,(a,b) in enumerate([(front[0],front[1]),(front[1],front[2]),(rear[0],rear[1]),
                              (rear[1],rear[2])]):
        a=np.asarray(a[:3]); b=np.asarray(b[:3])
        d=unit(b-a)
        normal=unit(np.cross(d,Z))
        offset=normal*1.1
        beam(side,a,b,6.5,5.6,INK,cut=1.4,bevel=.77)
        beam(side,a+offset*3.+d*5.,b+offset*3.-d*5.,1.6,1.6,TEAL if i==0 else AQUA,
             cut=.36,bevel=.23)
        beam(side,a+Z*3.05+d*8.,a+Z*3.05+d*20.,5.3,1.,COPPER,cut=.42,bevel=.22)
    # A long dark control surface behind the outer rotor. Its end hardware
    # gives the folded-down split tip a distinct silhouette from the side.
    rail = [(-171,229,86),(-243,300,92),(-207,333,91),(-122,335,87),(-52,314,85)]
    for i,(a,b) in enumerate(zip(rail,rail[1:])):
        d=unit(np.subtract(b,a))
        mid=np.mean([a,b],0)
        beam(side,a,b,7.4,6.,INK,cut=1.,bevel=.7)
        if i in (0,2):
            off=unit(np.cross(d,Z))*-3.8
            beam(side,mid+off-d*28,mid+off+d*28,1.8,2.2,AQUA,cut=.42,bevel=.18)
    plate(side,[(-240,301),(-177,263),(-151,281),(-136,312),(-160,331),(-211,328)],
          91.3,96.8,CARBON,bevel=.85,side=INK,trim=STEEL)
    plate(side,[(-234,304),(-191,280),(-159,284),(-150,313),(-169,324),(-209,323)],
          95.8,98.,PEARL,bevel=.67,side=GRAPHITE)
    patch(side,(0.,0.,98.26),[(-225,305),(-183,284),(-174,284),(-218,309)],JADE)
    patch(side,(0.,0.,98.26),[(-214,312),(-178,295),(-168,295),(-205,315)],GRAPHITE)
    for x in (-195,-185):
        signed_panel(side,(x,317.,98.26),4.,8.,ORANGE,I,5.)
    # Narrow upward-raked winglets. Flat tail lamps sit below their leading bevels.
    tip = np.array([-X,[0,.6442177,.7648422],[0,.7648422,-.6442177]])
    pos=np.array([-145,301,95])
    plate(side,[(0,0),(77,0),(83,43),(70,44),(37,27)],-2.,2.,GRAPHITE,pos,tip,
          .74,side=INK,trim=ALLOY)
    patch(side,pos,[(15,4),(65,4),(75,38),(68,37)],CERAMIC,tip,2.26)
    patch(side,pos,[(26,7),(49,7),(70,29),(71,34)],TEAL,tip,2.47)
    patch(side,pos,[(60,10),(65,10),(72,30),(69,28)],ORANGE,tip,2.58)
    reverse=np.array([-tip[0],tip[1],-tip[2]])
    patch(side,pos,[(-15,4),(-65,4),(-75,38),(-68,37)],PEARL,reverse,2.26)
    patch(side,pos,[(-26,7),(-49,7),(-70,29),(-71,34)],JADE,reverse,2.47)
    rod(side,(-223,302,98),(-228,327,126),1.3,GRAPHITE,7)
    rod(side,(-228,327,126),(-228,328,128),1.23,RED,7)
    # One anti-collision pod at each break in the sweep.
    fuselage(side,[(-113,70,82,3,3,2,1),(-79,68,94,9,8,3,3),
                    (-36,66,92,10,8,3,4),(11,71,87,5,6,2,3),
                    (17,74,83,2,3,1,1)],INK,cy=157,facets=DARK)
    beam(side,(-72,157,94.),(-23,157,92.),6.,3.,PEARL,cut=1.,bevel=.55)
    lamp(side,(-110,157,77),7.,6.,'-x',RED)
    # Underwing exhaust nacelle, exposed heat shield and cooling slots.
    fuselage(side,[(-196,61,87,24,27,4,5),(-179,53,96,31,34,6,7),
                    (-134,52,103,33,33,6,7),(-91,54,106,34,31,6,7),
                    (-60,53,98,29,27,5,6),(-27,58,86,23,23,5,5)],
             GRAPHITE,cy=76.,facets=DARK)
    injection_nozzle(side,76.,74.,-192.,width=61.)
    outlet(side,(-126.,76.,104.),54.,38.,ry(-.066),vanes=7,horizontal=False,
           edge=GRAPHITE,depth=2.)
    plate(side,[(-199.,54.),(-166.,49.),(-142.,55.),(-168.,76.),(-200.,87.)],
          92.,96.,PEARL,bevel=.86,side=INK)
    plate(side,[(-200.,93.),(-163.,74.),(-144.,98.),(-187.,105.),(-200.,102.)],
          92.,96.,TITANIUM,bevel=.86,side=INK)
    signed_panel(side,(-183.,68.,96.3),6.,14.,JADE,I,4.)
    lamp(side,(-197.,75.,90.),49.,4.6,'-x',RED)
    beam(side,(-142.,105.,99.),(-83.,103.,103.),4.,3.7,COPPER)
    for x in (-134.,-115.):
        rod(side,(x,105.,100.),(x+3,105.,100.2),3.2,GRAPHITE,7)
    edge_vent(side,(-107,110),(-166,108),80.,13.,fill=.77,channels=3,rim=STEEL)
    tube(side,[(-184,48,87),(-151,48,98),(-110,48,101),(-79,48,101),
               (-55,45,93)],2.7,COPPER,7)
    # Narrow body and dark keel running between both pairs of cells.
    fuselage(m,[(-215,54,76,14,16,3,5),(-167,37,94,24,40,7,7),
                 (-92,27,111,30,45,9,8),(-34,24,107,28,45,7,9),
                 (30,29,98,24,42,8,8),(118,40,86,22,39,7,6),
                 (205,52,77,14,28,4,5),(244,60,71,7,10,2,2)],GRAPHITE,facets=DARK)
    fuselage(m,[(-211,65,80,15,13,4,4),(-135,77,111,34,29,6,6),
                 (-61,90,119,44,39,4,5),(-11,80,113,45,42,7,6),
                 (82,72,98,43,39,5,6),(154,66,86,33,28,5,4),
                 (236,59,73,14,11,3,3)],CERAMIC,facets=HULL)
    canopy(m,[(-120,89,106,27,19),(-84,94,131,35,23),(-54,95,145,39,25),
              (-23,95,149,40,26),(7,94,144,39,24),(43,92,130,39,21),
              (122,81,97,33,15),(167,75,82,23,9)],
           brow=(2,3),pillars=[1,3],frame=INK,tint='violet',narrow=True)
    # The narrow roof bar continues forward as the sensor spine.
    beam(m,(-54.,0.,149.2),(-23.,0.,153.2),9.,2.3,TITANIUM,cut=2.)
    beam(m,(-23.,0.,149.4),(7.,0.,144.25),3.,2.,BLACK)
    beam(m,(7.,0.,144.25),(43.,0.,130.25),3.,2.,BLACK)
    beam(m,(43.,0.,130.25),(122.,0.,97.25),3.,2.,BLACK)
    beam(m,(122.,0.,97.25),(167.,0.,82.25),3.,2.,BLACK)
    # Split ceramic fairing over the intakes, with narrow, swept contrasting panels.
    tube(side,[(-117,35,103),(-87,38,108),(-37,43,107),(28,42,98),
               (86,40,92),(146,31,82),(177,25,76)],2.,INK,7)
    tube(side,[(-88,39,104),(-34,44,104),(31,44,96),(91,42,89),(160,29,78)],
         1.3,TEAL,7)
    block(side,(148.,51.,79.5),(62.,24.,6.2),GRAPHITE,5.,.8,ry(.11))
    outlet(side,(148.,51.,82.6),51.,19.,ry(.11),vanes=5,horizontal=False,
           light=TEAL,edge=INK)
    plate(side,[(145,22),(173,7),(230,4),(246,7),(229,18),(180,34)],
          -4.,2.3,CERAMIC,(0,0,105.),ry(.147),.85,side=CARBON,trim=PEARL)
    beam(side,(180,33,75),(238,13,68),3.,3.7,JADE)
    for j in range(3):
        rod(side,(201+j*5,16,74.4-j*.71),(206+j*5,9.,74.-j*.71),
            1.25,ORANGE if j==0 else GRAPHITE,6)
    lamp(m,(244,0,65),16.,6.5,'x',ICE)
    # Rear control backbone, dark upper air brake and a lighted centre slot.
    shoe(side,-9,18,18,219,12,colour=JADE)
    shoe(side,-127,76,40,107,27,colour=TEAL)
    aft=axes([76,0,31],Y)
    outlet(m,(-169.,0,98.),56.,20.,aft,vanes=7,horizontal=False,edge=GRAPHITE)
    lamp(m,(-215,0,66),26.,8.,'-x',AQUA,RED)
    m.pair(side)
    # Port and starboard registration decals share a reading direction.
    for sign in (-1,1):
        stencil(m,(-167.,sign*306.,98.6),'06',9.,INK,rz(-pi/2))
    return m
