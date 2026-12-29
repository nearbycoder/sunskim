"""Dry regolith line. Conveying tangent +X. All parts use one SKM draw each."""
import numpy as np

from mesh import Mesh, rgb, tint, unit, bezier
from hardware import (CHALK, IVORY, CLAY, INOX, ALLOY, STEEL, FRAME, CARBON, SEAL,
                      VOID, ORANGE, COPPER, BRONZE, MINT, AMBER,
                      beam, plate, fastener, vent, lightbar, hazard, arrow, grab, sunrise)


def belt():
    """400 cm cartridge with two roller bearings, return strand and jack legs."""
    m = Mesh()
    # A zero-gap bearing plane joins neighbouring cartridges even when stretched.
    # The cleats are co-planar strips of vulcanised rubber. Paint stays on the rails.
    m.box((0,0,77.4),(400,82,4.8),SEAL)
    # Tile the plane with non-overlapping panels. The browser quantizes heights
    # to 1/16 cm, so thin overlays would flicker when viewed at grazing angles.
    def tread(x0,x1,y0,y1,col):
        m.add([(x0,y0,80),(x1,y0,80),(x1,y1,80),(x0,y1,80)],
              (0,0,1),col,[(0,1,2),(0,2,3)])
    for i in range(16):
        x = -200+25*i
        skin = CARBON if i%2 else rgb("2B363A",.81)
        tread(x,x+1.4,-41,41,VOID)
        tread(x+1.4,x+25,-37,37,skin)
        for s in (-1,1):
            y = s*39
            tread(x+1.4,x+25,y-2,y+2,FRAME)
    m.box((0,0,57),(374,80,4),SEAL)
    for x in (-187,187):
        m.rod((x,-42,67),(x,42,67),12.1,FRAME,12)
        m.rod((x,-51,67),(x,51,67),6.1,ALLOY,8)
    for x in (-129,-43,43,129):
        m.rod((x,-43,69.7),(x,43,69.7),5.75,STEEL,8,caps=False)
        m.box((x,0,50),(7,93,5),FRAME)
    for s in (-1,1):
        y = s*46
        # Folded C rails, with an exposed tensioning gland at either end.
        m.box((0,y,65.5),(399,7,21),FRAME)
        m.box((0,y,53.5),(399,10,3.5),CARBON)
        m.box((0,y,79),(399,10,6),CLAY)
        m.box((0,s*44,86.5),(399,3,11),CARBON)
        m.box((0,s*44,92.5),(399,6,3),ALLOY)
        with m.at((0,s*49,0),z=s*90):
            for j in (-1,1):
                # End splices cover the idler axle and the drive sprocket.
                k = -s*j
                plate(m,(1.8,k*179,66.5),(5,41,25),ORANGE,4,.6)
                m.rod((3,k*187,67),(6.3,k*187,67),10,CARBON,10)
                m.rod((6,k*187,67),(7.8,k*187,67),6,STEEL,8)
                fastener(m,(7.8,k*187,67),3.2)
                m.panel((4.4,k*167,67),(1,12,3),SEAL,base=False)
                fastener(m,(5,k*168,67),1.9)
            for x in (-115,0,115):
                m.panel((1,-s*x,66),(1.5,82 if x else 111,14),IVORY,.4,base=False)
            for x in (-104,104):
                # Mirrored flow stencils on either side always point down the line.
                arrow(m,(2.02,-s*x,66),27,10,SEAL,angle=0 if s>0 else 180,thickness=0)
            for x in (-47,47):
                fastener(m,(1.76,-s*x,66),1.7,STEEL)
            # Sighting slots reveal a short power rail and the current-limit flag.
            m.panel((2.1,0,66),(1.3,64,8.3),CARBON,base=False)
            for i in range(8):
                m.panel((2.99,(3.5-i)*s*7.35,66),(1,4.55,4.3),
                        ORANGE if i==7 else ALLOY,base=False)
            for x in (-68,68):
                lightbar(m,(1,-s*x,66),12.5,5.5,depth=1.35)
            for x in (-130,-30,30,130):
                m.panel((-.75,-s*x,86),(5.9,7,14),ORANGE,base=False)
                fastener(m,(2.25,-s*x,87),1.8,FRAME)
        # Driven end. Terminate a protected copper oil line in the drive housing.
        with m.at((147,y,0),z=s*90):
            plate(m,(4,0,60),(12,26,21),CARBON,3,.9,base=True)
            vent(m,(9.9,0,60),18,15,3,c=ALLOY,depth=1.45)
        m.rod((-131,y,46),(137,y,46),1.95,COPPER,6)
        for x in (-128,0,128):
            m.box((x,y,47),(6,7,10),STEEL)
        # Articulated supports and twin diagonal stays leave the return path clear.
        for x in (-128,128):
            m.box((x,y,-27),(13,13,62),STEEL)
            m.box((x,y,3),(37,26,6),FRAME,.7,4,1)
            for j in (-1,1):
                with m.at((x+j*13.5,y+s*7,6)):
                    m.drum(1.75,-.35,1.2,INOX,6)
            m.box((x,y,8),(23,17,6),ORANGE)
            m.box((x,y,28),(13,10,39),ALLOY)
            m.box((x,y,17),(16,14,7),STEEL,.55)
            for z in (25,31):
                m.rod((x,s*50,z),(x,s*51.5,z),1.55,SEAL,6)
            m.box((x,y,44),(19,16,14),CARBON)
            for j in (-1,1):
                beam(m,(x+j*4,y,12),(x+j*44,y,50),4.6,5,FRAME,up=(0,1,0))
            m.rod((x,s*51,44),(x,s*55,44),4,INOX,6)
    # Foot ties span the chassis. Staggered bolt pattern clears the jack heads.
    for x in (-128,128):
        m.box((x,0,12),(7,89,6),FRAME)
    return m


def shell(m, vertices, thickness, outer, inner, rim=ALLOY, *, extrude=None):
    """Fabricate a planar polygon with a lined wear surface and an exposed edge.

    Vertices wind counterclockwise as seen from the cargo. The points define
    the inner face, making it easy to align the lip and the ore trajectory.
    """
    p = np.array(vertices,dtype=float)
    n = unit(np.cross(p[1]-p[0],p[2]-p[0]))
    assert np.max(np.abs((p-p[0])@n)) < 1e-5
    delta = -n*thickness if extrude is None else np.asarray(extrude)
    assert delta@n < 0
    b = p + delta
    order = np.array([(0,i,i+1) for i in range(1,len(p)-1)])
    m.add(p,n,inner,order)
    m.add(b,-n,outer,order[:,::-1])
    for i in range(len(p)):
        q = [p[i-1],b[i-1],b[i],p[i]]
        m.add(q,unit(np.cross(delta,q[2]-q[1])),rim,[(0,1,2),(0,2,3)])
    m.solid(np.vstack([p,b]))


def hopper():
    """Concentrator with a lowered belt-side spout and a recessed breaker."""
    m = Mesh()
    # A stationary grizzly separates the incoming stream from the sealed sump.
    m.box((0,0,4),(117,133,40),CARBON,3,9,1)
    m.box((0,0,23),(108,123,9),VOID,1,8,1)
    for x in (-15,-5,5,15):
        m.rod((x,-42,28),(x,42,28),4.7,STEEL,10)
        for j in range(4):
            a = -29+j*16+(x%20)*.26
            m.rod((x,a,28),(x,a+5,28),6.25,ALLOY if j%2 else FRAME,8)
    # Wear plates. The central chute falls 46 cm in the last metre.
    mouth = [(-100,-43,80),(-16,-34,41.36),(-16,34,41.36),(-100,43,80)]
    shell(m,mouth,4.5,CARBON,STEEL,extrude=(0,0,-4.95))
    for j in (-1,1):
        beam(m,(-98,40*j,78),(-17,31*j,40),4,5,BRONZE)
    shell(m,[(17,-34,34),(85,-96,142),(85,96,142),(17,34,34)],
          6.5,FRAME,STEEL)
    for s in (-1,1):
        y = s*96
        # Side liner splits into three foldable facets at the lowered spout.
        a,b,c = (-100,s*43,80), (-16,s*34,41.36), (17,s*34,34)
        d,e = (85,y,142),(-71,y,142)
        for tri,col in [([a,b,e],STEEL),([b,c,e],FRAME),([c,d,e],ALLOY)]:
            shell(m,tri if s>0 else tri[::-1],4,IVORY,col,extrude=(0,5*s,0))
        beam(m,(-95,s*50,87),e,8,8,ORANGE,up=(0,s,0),chamfer=.55)
        m.box((-95,s*48,82),(10,15,18),FRAME,.8)
        fastener(m,(-90,s*48,85),2.35)
        beam(m,e,d,10,8,ORANGE,chamfer=.8)
        beam(m,(86,y,141),(17,s*36,34),10,12,FRAME,chamfer=.7)
        beam(m,(-97,s*45,79),(-15,s*36,39),8,9,FRAME,chamfer=.55)
        beam(m,(-70,s*97,140),(14,s*37,33),6,9,CARBON,chamfer=.5)
        # Raised abrasion ribs flank the loading path.
        for t in (.25,.52,.79):
            start = np.array(c)*.86+np.array(e)*.14
            top = np.array(d)*t+np.array(e)*(1-t)
            beam(m,start*(1-t)+(.86*np.array(c)+.14*np.array(d))*t,
                 top,3.3,4,FRAME,up=(0,1,0))
    beam(m,(84,-101,141),(84,101,141),11,9,ORANGE,chamfer=.8)
    for y in (-64,-32,0,32,64):
        beam(m,(18,y*.35,34),(85,y,142),3,4,CARBON,up=(1,0,0))
    # A separate inlet bridge supports the chute across rough ground.
    m.box((-84,0,65),(18,119,7),CARBON,1)
    for s in (-1,1):
        beam(m,(-97,s*58,65),(-58,s*86,58),7,8,STEEL,chamfer=.6)
        beam(m,(-82,s*52,64),(-72,s*96,140),6,7,FRAME,chamfer=.6)
        beam(m,(-73,s*96,138),(-4,s*83,78),6,10,ALLOY,chamfer=.6)
        beam(m,(83,s*96,138),(31,s*83,78),6,10,ALLOY,chamfer=.6)
        # Trestle beams and separate drop legs are visible below the side skin.
        m.box((1,s*83,63),(158,16,25),FRAME,1.5)
        m.box((3,s*83,78),(163,18,7),CARBON,1)
        m.box((5,s*87,51),(167,12,6),STEEL,.7)
        m.box((4,s*83,18),(142,10,10),CARBON,1)
        for x in (-61,65):
            m.box((x,s*83,-25),(24,22,66),STEEL,1,3,1)
            m.box((x,s*83,-28),(28,25,7),SEAL,.5)
            m.box((x,s*83,4),(48,48,8),CARBON,1.25,6,1)
            m.box((x,s*83,10),(35,35,8),ALLOY,.9,5,1)
            m.box((x,s*83,34),(22,21,47),FRAME,.8)
            m.box((x,s*83,28),(23,23,8),ORANGE,.6)
            for j in (-1,1):
                with m.at((x+j*16,s*99,8)):
                    m.drum(2.4,-1,1.9,INOX,6)
            beam(m,(x,s*83,43),(x,s*95,139),8,10,FRAME,up=(0,1,0),chamfer=.65)
            m.box((x,s*97,139),(13,12,17),CARBON,1.25)
            m.rod((x,s*100,139),(x,s*105,139),4.3,ALLOY,8)
        for x in (-39,41):
            beam(m,(x,s*83,52),(.4*x,s*83,18),5,9,ALLOY,up=(0,1,0))
        with m.at((0,s*91,0),z=90*s):
            plate(m,(2,0,65),(5,144,24),IVORY,3,.65)
            for k in (-1,1):
                fastener(m,(4.5,k*64,65),2.4,STEEL,washer=True)
                if k==s:
                    hazard(m,(5,k*41,65),25,10,3)
            plate(m,(6,0,65),(5,43,21),CARBON,2,.6)
            lightbar(m,(8.6,0,67),32,5,MINT,depth=1.8)
            for j in (-1,0,1):
                m.panel((9,9*j,60.5),(1.3,6,2.2),ALLOY if j else AMBER,base=False)
            # A service socket projects to the outermost point of the footprint.
            with m.at((0,-s*36,65),y=90):
                m.drum(10.6,3,11,SEAL,12,1)
                m.drum(8,10,15,COPPER,10,.8)
                m.drum(5.5,14,19,STEEL,8)
            m.hose(bezier((14,-s*36,65),(20,-s*33,24),(9,-s*1,25),(6,0,55),n=9),
                   2.15,SEAL,7)
            m.rod((6,0,52),(6,0,58),3.3,BRONZE,7)
            # Long guard plates stop debris at the flared rim.
            with m.at((1.5,-s*4,113),y=11):
                plate(m,(1,0,0),(6,133,33),CLAY,4,.9,side=DUST_METAL,base=True)
                m.panel((4.2,0,8),(1,122,3.5),CHALK,base=False)
                m.panel((4.15,0,-6),(1,117,10),CARBON,base=False)
                for j in range(10):
                    m.panel((4.85,-49+j*11,-6),(1,7.7,6.3),STEEL,base=False)
        # Return tubes share the same ends as the crusher frame.
        m.rod((-58,63*s,33),(59,63*s,33),4.5,CARBON,10)
        for x in (-41,0,41):
            m.rod((x-4,63*s,33),(x+4,63*s,33),5.3,COPPER,8)
        m.box((1,s*57,45),(93,10,9),STEEL,1)
    for x in (-61,65):
        m.box((x,0,22),(10,162,13),FRAME,1.2)
        m.box((x,0,51),(11,164,9),STEEL,1)
    # The roller bank runs off a reduction drive on either side of the sump.
    # Leave the centreline clear for the incoming stream, even between rollers.
    for s in (-1,1):
        m.rod((-36,48*s,41),(35,48*s,41),15.2,FRAME,12,b=.75)
        for x in (-25,-12,1,14,27):
            m.rod((x-1.5,48*s,41),(x+1.5,48*s,41),16.1,ALLOY,10)
        m.rod((33,48*s,41),(49,48*s,41),12,STEEL,10,b=.8)
        m.rod((47,48*s,41),(59,48*s,41),7.8,COPPER,8)
        m.hose(bezier((-33,48*s,41),(-41,48*s,78),(-55,74*s,80),
                      (-64,81*s,60),n=10),2.7,SEAL,8)
        m.rod((-60,s*80,63),(-67,s*80,58),4.5,BRONZE,8)
    # Service side opposite the belt. A guarded isolated drive and cooling grille.
    m.box((69,0,51),(30,142,56),CARBON,2,6,1)
    plate(m,(83,0,52),(12,128,48),IVORY,5,1.1)
    plate(m,(90,33,51),(7,43,39),FRAME,3,.7)
    vent(m,(93.5,33,51),33,27,6,c=ALLOY,depth=2.25)
    plate(m,(91,-18,51),(8,47,37),SEAL,3,.75)
    lightbar(m,(95,-17,57),31,6,MINT,depth=1.5)
    for y in (-31,-23,-15,-7):
        m.panel((96,y,45),(3,5,7),ORANGE if y==-7 else ALLOY,base=False)
    for s in (-1,1):
        fastener(m,(89,58*s,67),2.1,STEEL,washer=True)
        fastener(m,(89,58*s,36),2.1,STEEL,washer=True)
        beam(m,(79,s*66,62),(87,s*76,143),8,9,FRAME,up=(1,0,0),chamfer=.55)
        m.box((83,s*68,92),(15,15,65),STEEL,1)
        m.rod((85,s*68,124),(94,s*68,124),5.5,CARBON,8)
        fastener(m,(94,s*68,124),3)
    plate(m,(84,0,110),(10,134,49),CARBON,4,1.25,base=True)
    plate(m,(90,0,110),(5,127,42),IVORY,4,.7)
    sunrise(m,(93,31,110),38,ORANGE,line=SEAL)
    hazard(m,(93,-22,118),50,8,6)
    grab(m,(93,-22,102),34,5.7,1.3,CARBON)
    m.box((94,0,81),(12,135,5),FRAME,.8)
    return m


DUST_METAL = rgb("909491",.55)


def ore():
    """A low pile of pink regolith with some denser, fractured ore inclusions."""
    m = Mesh()
    rng = np.random.default_rng(1341)
    palette = [rgb(x,.84) for x in ("AA6860","D49280","EDA48C","BD7266",
                                     "855451","F4B59A","CF826D","ECB496")]
    def clast(center, radius, n, colors, offset):
        ring = np.arange(n)*2*np.pi/n
        rows = []
        for z,r,da in ((0,.97,0),(.42,.86,.12),(.82,.54,.38)):
            a = ring+da+offset+rng.normal(0,.068,n)
            scale = r*rng.uniform(.78,1.14,n)
            rows.append(np.c_[scale*np.cos(a),scale*np.sin(a),z*rng.uniform(.79,1.12,n)])
        points = np.vstack([*rows,(.09,-.16,1)])*radius+center
        triangles = [(0,j+1,j) for j in range(1,n-1)]
        for j in range(n):
            k = (j+1)%n
            for b in (0,n):
                triangles.extend([(j+b,k+b,k+b+n),(j+b,k+b+n,j+b+n)])
            triangles.append((j+2*n,k+2*n,3*n))
        for tri in triangles:
            face = points[list(tri)]
            normal = unit(np.cross(face[1]-face[0],face[2]-face[0]))
            color = palette[rng.choice(colors)]
            gain = .82+max(0,normal[2])*.2
            m.add(face,normal,tint(color,gain),[(0,1,2)])
    clast((0,0,0),(21,17,13),12,[1,2,6,7],.1)
    clast((-4,1,6),(10,10,15),7,[0,2,3,4,6],1.1)
    clast((9,-2,4),(8,11,11),7,[2,3,5,6],.4)
    clast((-11,-6,2),(8,6,7),6,[0,2,3,6,7],.1)
    clast((-6,11,2),(8,6,7),5,[1,3,5],.5)
    clast((9,9,1),(7,5,6),5,[0,2,6,7],.9)
    clast((4,-11,1),(6,6,6),5,[3,5,7],1.6)
    # Match the gameplay envelope exactly and transform facet normals as covectors.
    p = np.concatenate(m.verts)["p"].astype(float)
    scale = np.array([45,36,22])/np.ptp(p,axis=0)
    for v in m.verts:
        v["p"] = (v["p"]-p.min(0))*scale-(22.5,18,0)
        v["n"] = unit(v["n"]/scale)
    return m
