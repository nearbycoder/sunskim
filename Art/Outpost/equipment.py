"""Route lighting, launch services, radio terminals and four-bank solar collectors."""
import math
import numpy as np

from mesh import Mesh, bezier, polar, rect, rgb, rot, tint
from hardware import (IVORY, CHALK, CLAY, INOX, ALLOY, STEEL, FRAME, CARBON,
                      SEAL, VOID, ORANGE, COPPER, BRONZE, TEAL, MINT, LAMP,
                      AMBER, beam, plate, fastener, vent, lightbar, arrow, hazard,
                      sunrise)
from instruments import letters, keypad, scope, switch


def light():
    """A low breakaway runway lantern with its lens centred 74 cm off the surface."""
    m=Mesh()
    m.spin([(0,-27),(12,-27),(12,-3),(19,0),(19,4),(17,6),(11,6),(9,9),
            (9,15),(6.2,16),(6.2,54),(8,55),(8,60),(12,60),(12,64),(0,64)],
           [VOID,FRAME,CARBON,SEAL,STEEL,STEEL,FRAME,CARBON,FRAME,CLAY,
            SEAL,ORANGE,CARBON,FRAME,CARBON],12,soft=15)
    m.spin([(6.5,19),(6.5,23),(6.5,27)],[ORANGE,CHALK],12)
    # The dark split collar helps the lensed source read in daylight.
    m.spin([(0,62),(9,62),(9,65),(8.8,69),(8.8,78.5),(9,82),(9,86),(0,86)],
           [SEAL,SEAL,TEAL,(MINT,LAMP),MINT,TEAL,SEAL],12)
    m.spin([(0,84),(12,84),(12,87),(10,89),(7,89),(7,92),(5,95),(0,95)],
           [SEAL,FRAME,ALLOY,IVORY,ORANGE,ORANGE,FRAME],12,soft=18)
    for a in range(45,360,90):
        with m.at(z=a):
            m.box((10,0,74),(2.2,1.9,25),CARBON)
            m.rod((14,0,5),(14,0,7.65),1.56,INOX,6)
    for a in (0,180):
        with m.at(z=a):
            plate(m,(6.5,0,41),(3.1,12,24),CARBON,1.8,.33,base=True)
            arrow(m,(8.22,0,41),15,8,CHALK,angle=90,thickness=0)
    return m


def pad():
    """Segmented heat shield deck with recessed flame grate and four bearing shoes."""
    m=Mesh()
    m.spin([(0,-42),(145,-42),(158,-27),(158,-6),(177,-3),(185,1),(185,8),
            (181,11),(165,12),(160,14),(58,14),(53,10),(53,0),(0,0)],
           [VOID,FRAME,FRAME,SEAL,SEAL,CARBON,STEEL,CARBON,FRAME,SEAL,FRAME,
            CARBON,VOID],64,soft=20)
    # Plume trench, ceramic lip and eight fins over the dark interior.
    m.ring(58,7,8,18.25,ALLOY,48,b=.67)
    m.ring(50,3,1,16,STEEL,40)
    for j in range(-6,7):
        x=j*7
        span=math.sqrt(48**2-x**2)*2
        m.box((x,0,9.5),(3.55,span,9),FRAME if j%2 else STEEL,.54)
    for y in (-26,-8,8,26):
        m.box((0,y,7),(2*math.sqrt(48**2-y**2),4,5),BRONZE,.52)
    for j in range(16):
        a = j*22.5
        arc = (a-10.91,a+10.91)
        # Every panel is separately removable. Heat darkens the inner course.
        m.spin([(59,12),(146,12),(146,17.25),(145,18.3),(62,18.3),
                (59,17),(59,12)], [VOID,SEAL,STEEL,FRAME if j%3 else rgb("435158",.62),
                                     CARBON,SEAL],4,arc=arc,soft=22)
        m.spin([(75,18.6),(62,18.6)],CARBON,4,arc=arc,caps=False)
        m.spin([(135,18.65),(131.2,18.65)],CHALK if j%4 else ORANGE,4,
               arc=(a-10.5,a+10.5),caps=False)
        with m.at(z=a):
            for s in (-1,1):
                with m.at((141,19*s,18.35)):
                    m.drum(2.22,-.35,.83,SEAL,6)
            if j%4==2:
                # The four radial impact plates coincide with the courier landing shoes.
                m.box((108,0,18.65),(42,36,2.7),ALLOY,.64,5,1,side=SEAL,base=False)
                for s in (-1,1):
                    m.box((108,21*s,19.1),(48,2.7,.98),ORANGE,base=False)
            elif j%4==0:
                m.box((104,0,18.7),(41,32,.8),SEAL,.25,4,1,base=False)
                for k in range(-2,3):
                    m.box((104,k*5.5,19.22),(29-3*abs(k),2,.44),STEEL,base=False)
                with m.at((0,0,19),y=-90):
                    # Registered alignment stencil on the approach axes.
                    m.panel((0,0,-80),(0,24,3.2),CHALK,base=False)
            else:
                m.box((110,0,18.7),(25,3.5,0),CLAY,base=False)
                for k in range(4):
                    m.box((88,k*5-7.5,18.68),(9,1.8,0),STEEL,base=False)
    m.ring(152,5.2,12.5,18.6,BRONZE,64,b=.7)
    m.ring(155,2,11,18.8,ALLOY,64)
    for j in range(8):
        a=j*45
        m.spin([(154,11),(183,10),(183,14),(180,17.4),(156,17.4),(154,15),(154,11)],
               [CARBON,STEEL,CLAY,IVORY if j%2 else ALLOY,STEEL,SEAL],
               8,arc=(a-20.6,a+20.6),soft=18)
        # Lamps sit behind a blast baffle, flush with the landing envelope.
        with m.at(z=a):
            m.box((168,0,17.65),(16,55,1.6),SEAL,.5,3,1,base=False)
            for s in (-1,1):
                m.box((168,s*12.3,18.93),(7.2,21,1.25),MINT if j%2 else LAMP,
                      .33,1.7,1,base=False)
                with m.at(z=s*14):
                    m.box((168,0,17.75),(22,16,1.9),ORANGE,.45,2.5,1,base=False)
                    with m.at((168,0,18.68)):
                        m.drum(4,-.35,1.14,CARBON,8)
                        m.drum(2.63,.87,1.31,ALLOY,6)
                if not j%2:
                    with m.at(z=s*9.6):
                        m.box((168,0,17.8),(23,3,.7),SEAL,base=False)
            with m.at(z=22.5):
                m.box((167,0,14),(26,7,7),FRAME,.67)
    return m


def beacon():
    """Field terminal on a narrow service chassis with independent comms mast."""
    m=Mesh()
    m.box((-7,0,-14),(99,180,48),SEAL,2.25,27,1)
    m.box((-7,0,9),(106,178,10),FRAME,1.45,27,1)
    m.box((-7,0,15),(99,173,5),ALLOY,.85,25,1)
    for y in (-47,47):
        lightbar(m,(46,y,9),18,5.5,depth=1.55)
    with m.at((0,-20,0)):
        # Separate rails around the terminal spine carry the display load.
        m.box((-19,0,103),(36,72,177),CARBON,1.8,7,1)
        for s in (-1,1):
            m.box((-11,41*s,98),(19,9,165),STEEL,1.25)
            m.box((-11,41*s,26),(44,15,17),FRAME,1.35)
            beam(m,(24,41*s,23),(-10,41*s,101),7.5,9.5,ALLOY,
                 up=(0,1,0),chamfer=.8)
            m.box((-10,42*s,74),(22,12,16),ORANGE,1.2)
            m.box((5,41*s,175),(45,9,17),FRAME,1.25)
        # Ground-level power pack recessed behind the operator's knees.
        plate(m,(10,0,51),(30,71,68),FRAME,4,1.2,base=True)
        plate(m,(25,0,51),(5,65,64),IVORY,3,.95)
        vent(m,(27.5,0,41),50,23,5,c=STEEL)
        hazard(m,(27.92,0,66),48,8,6)
        # Glass recessed within a bent glare hood.
        plate(m,(22,0,133),(68,103,88),CARBON,9,2,base=True)
        plate(m,(51,0,131),(22,107,82),IVORY,8,1.9)
        plate(m,(62,0,130),(9,94,64),STEEL,5,.85)
        plate(m,(66,0,130),(4,89,58),SEAL,4,.8)
        scope(m,(68.4,0,130),77,compact=True)
        for j in (-1,1):
            fastener(m,(62,j*48,153),1.7,STEEL)
            fastener(m,(62,j*48,106),1.7,STEEL)
            m.box((58,j*48,136),(26,4.2,61),FRAME,.85)
        m.box((41,0,173),(75,111,7.7),FRAME,1.3,5,1)
        m.box((40,0,177),(73,109,3),IVORY,.65,5,1)
        m.box((75.593,0,173),(7,103,5.2),ORANGE,.62)
        lightbar(m,(62,15,165),42,5.2,MINT,depth=1.8)
        # Keypad, confirmation switch and barcode slot.
        plate(m,(44,0,85),(53,105,33),STEEL,5,1.25,base=True)
        plate(m,(69,0,85),(5,100,29),CLAY,3,.7)
        keypad(m,(71.85,19,86),pitch=7.35)
        switch(m,(76.1,-22,88.5),6.3)
        m.panel((72,-22,75),(1.7,23,2.4),SEAL,base=False)
        # Back-mounted battery door, latches and service loom.
        with m.at(z=180):
            plate(m,(42,0,109),(16,71,149),STEEL,5,1.8,base=True)
            plate(m,(51,0,111),(6,67,141),CLAY,5,.75)
            plate(m,(54,0,146),(4,53,51),CARBON,3,.6)
            letters(m,(56.5,3,148),"01",31,CHALK)
            lightbar(m,(56.5,-19,145),5.7,24,AMBER,depth=1.55)
            vent(m,(54.5,0,101),56,24,5,c=ALLOY)
            for j in (-1,1):
                m.rod((50,j*15,63),(61,j*15,63),8.5,CARBON,10)
                m.rod((60,j*15,63),(65,j*15,63),6.8,COPPER,8)
            m.hose([(63,-15,63),(75,-15,63),(81.5115,-9,63),(81.5115,9,63),
                    (75,15,63),(63,15,63)],4,SEAL,8,caps=False)
        # Side connector hatches, tethered to the radio over the rear brace.
        for s in (-1,1):
            with m.at((23,s*51,133),z=s*90):
                plate(m,(0,0,0),(6,48,73),FRAME,4,1,base=True)
                plate(m,(4,0,3),(3,43,61),CLAY,3,.55)
                vent(m,(5.6,0,-9),33,21,4)
                sunrise(m,(6,0,15),24,ORANGE,line=CARBON)
    with m.at((-10,59,0)):
        m.drum(23,14,23,CARBON,16,1)
        m.drum(17,21,42,STEEL,14,1.4,top=13)
        m.drum(11,38,137,CLAY,12,.8)
        m.drum(12,47,57,ORANGE,12)
        m.drum(12.3,119,141,FRAME,12,.9)
        m.drum(7.6,138,221,ALLOY,10)
        m.drum(8.9,175,188,ORANGE,10)
        m.drum(5,216,243,CARBON,10)
        m.drum(13,236,245,STEEL,10,.75)
        m.drum(8,244,267,MINT,12,.9)
        m.drum(12,266,273,CARBON,10,.7)
        m.drum(7.5,271,278,ORANGE,10,.6)
        m.drum(2.85,276,297,INOX,8)
        m.drum(3.5,294,300,AMBER,10,.6)
        for a in range(45,360,90):
            m.rod(polar(10.5,a,242),polar(10.5,a,269),1.35,FRAME,6,caps=False)
        # Four parallel dipoles form a directional array above the terminal.
        beam(m,(-21,0,214),(40,0,214),4.6,5.8,FRAME,chamfer=.6)
        for j in range(4):
            x = -18+18*j
            w = 30-3.7*j
            m.rod((x,-w,218),(x,w,218),1.8,INOX,6)
            m.box((x,0,217),(4.7,8,5.2),CARBON)
        plate(m,(14,0,94),(20,30,57),FRAME,3,.7,base=True)
        vent(m,(24,0,90),24,28,4,c=ALLOY)
        lightbar(m,(24,0,114),18,5,AMBER,depth=2)
    for z in (55,159):
        m.box((-10,38,z),(13,50,8),FRAME,.8)
    for y,x,z in ((54,-19,157),(64,-19,169)):
        m.hose(bezier((x,y,70),(-67,y,88),(-73,33,z),(-22,17,z),n=13),
               2.45,COPPER if y==54 else SEAL,7)
        m.rod((x+8,y,70),(x-6,y,74),4.6,STEEL,8)
        m.rod((-27,18,z),(-15,18,z),4.6,CARBON,8)
    return m


def wafer_bank(m,k):
    """Monocrystalline back-contact panels with etched interconnects."""
    colors = [rgb(c,.26) for c in ("243C56","23344F","263954","2B4561","20324D")]
    for col in range(4):
        for row in range(10):
            y,z = (col-1.5)*19.4,(row-4.5)*20.76
            path = rect(18.95,20.22,1.72,1)+(y,z)
            material = colors[(row*7+col*11+3*k)%len(colors)]
            # A common sky response spans all four cassettes. There is no texture.
            paint = [tint(material,1+.16*math.cos(.031*(a+85*k+b*.56))+.14*b/112)
                     for a,b in path]
            m.add(np.c_[np.full(len(path),38.45),path],(1,0,0),paint,
                  [(0,j,j+1) for j in range(1,len(path)-1)])
            for dy in (-4.67,4.67):
                m.panel((38.67,y+dy,z),(0,.34,19.88),rgb("728493",.26),base=False)
    for y in (-38.8,0,38.8):
        m.panel((38.8,y,0),(0,.61,207.6),rgb("566679",.26),base=False)


def collector(m):
    m.rod((0,-158,0),(0,158,0),8.2,STEEL,12,b=.83)
    for k in range(4):
        y = (k-1.5)*85
        with m.at((0,y,0)):
            plate(m,(33,0,0),(8,83,219),CLAY,2,.8,base=True)
            plate(m,(37,0,0),(2,79,211),VOID,1,.37)
            wafer_bank(m,k)
            with m.at((29,0,0),z=180):
                # Back sheets, hinge feet and two herringbone stays per side.
                plate(m,(0,0,0),(2,79,214),FRAME,2,.38,base=True)
                for s in (-1,1):
                    m.box((4,s*29,0),(7,4.5,209),ALLOY,.53)
                    m.box((3,0,99*s),(5,74,4),STEEL,.52)
                    for j in (-1,1):
                        beam(m,(6,j*29,92*s),(6,0,16*s),3.7,3.6,STEEL,up=(1,0,0))
                plate(m,(8,0,0),(16,27,51),CARBON,4,.8,base=True)
                plate(m,(16,0,0),(8,25,34),CLAY,2,.7)
                for s in (-1,1):
                    fastener(m,(16,0,s*21),2.15)
                m.box((19,0,0),(23,38,12),FRAME,1)
                m.hose(bezier((13,-10,-18),(26,-10,-61),
                              (27,-29,-50),(22,-29,-4),n=10),2.2,SEAL,6)
                m.rod((13,-10,-13),(13,-10,-24),3.5,COPPER,7)
    c,s = math.cos(math.radians(36)),math.sin(math.radians(36))
    tip = (340-224.26-112.5*c)/s
    lead = (110.176-115*s)/c
    for sign in (-1,1):
        # A thin continuous rail takes the outboard loads and a low optical
        # sun tracker accounts for the old forward reach of 110.176 cm.
        m.box((35,0,sign*109.9),(10,346,4.1),ALLOY,.57)
        m.box((31,sign*172,0),(15,6,220),FRAME,.62)
        m.box((33,sign*172,0),(19,5.5,67),STEEL,.84)
        for d in (-1,1):
            m.box((34,sign*166,d*101),(13,17,19),ORANGE,.85)
            fastener(m,(40.6,sign*166,d*101),2.7,FRAME)
            m.box((24,sign*102,d*69),(6,137,5),CARBON,.5)
            beam(m,(1,sign*109,0),(26,sign*165,d*96),5.6,5.6,CLAY,
                 up=(1,0,0),chamfer=.57)
        m.box((tip-5,sign*130,110),(10,41,5),IVORY)
        m.rod((0,sign*25,0),(0,sign*49,0),16.5,FRAME,12,b=.85)
        m.rod((0,sign*45,0),(0,sign*51,0),17.6,ORANGE,12,b=.55)
        m.rod((-7,sign*33,5),(-7,sign*130,5),2.9,COPPER,8)
        m.box((1,sign*112,0),(21,11,22),FRAME,1.3)
    m.box((38,0,-108),(21,55,13),FRAME,1.15)
    m.box((lead-5,0,-110),(6,41,10),SEAL)
    lightbar(m,(lead-1.52,0,-110),27,6.5,MINT,depth=2)
    for j in (-1,1):
        m.box((lead-3,j*18,-110),(6,5,10),CLAY)
    for j in (-1,1):
        fastener(m,(48.5,j*23,-108),2.5)


def array():
    """Driven azimuth pedestal. The collection normal points 36 degrees above +X."""
    m = Mesh()
    m.spin([(0,-43),(46,-43),(49,-18),(49,-3),(64,0),(64,7),(60,10),
            (47,10),(47,18),(42,23),(0,23)],
           [VOID,FRAME,FRAME,SEAL,CARBON,STEEL,ALLOY,CARBON,FRAME,STEEL],24,soft=22)
    for az in range(0,360,45):
        with m.at(polar(54,az,10)):
            m.drum(3.9,-1,1,CARBON,8)
            m.drum(2.87,0,3,INOX,6)
    m.drum(39,21,28,ORANGE,20,.9)
    m.drum(34,26,40,CARBON,20,1.5)
    m.drum(22,37,59,STEEL,16,1)
    m.drum(14.7,57,166,ALLOY,12)
    m.drum(15.8,121,136,ORANGE,12)
    m.drum(20,156,176,FRAME,12,1.1)
    m.rod((0,-40,224.26),(0,40,224.26),18,CARBON,16,b=1)
    for s in (-1,1):
        beam(m,(-8,s*27,35),(-8,s*13,155),9,8,IVORY,up=(1,0,0),chamfer=.93)
        beam(m,(0,s*15,163),(0,s*31,224.26),12,16,FRAME,up=(1,0,0),chamfer=1.1)
        m.box((0,29*s,216),(29,12,29),STEEL,1.4,4,1)
        m.hose(bezier((-12,s*9,117),(-58,s*33,143),(-48,s*40,209),
                      (0,s*37,222),n=13),3.15,SEAL,7)
        m.rod((-14,s*9,117),(-24,s*15,125),4.7,COPPER,8)
    plate(m,(16,0,74),(17,42,62),FRAME,4,1.2,base=True)
    plate(m,(25,0,76),(6,38,56),IVORY,3,.6)
    lightbar(m,(28,0,92),24,5,depth=1.55)
    vent(m,(28,0,67),26,24,5,c=STEEL)
    with m.at(z=180):
        plate(m,(16,0,86),(13,39,83),CARBON,4,.7,base=True)
        plate(m,(23,0,86),(5,36,79),CLAY,3,.7)
        vent(m,(26,0,95),24,33)
        hazard(m,(26,0,62),27,7,3)
    pivot = np.array([0,0,224.26])
    with m.at(pivot,y=-36):
        collector(m)
    start = np.array([15,0,111])
    end = pivot+rot(y=-36)@np.array([15,0,-71])
    m.rod(start,end,4,INOX,10)
    m.rod(start,start+(end-start)*.57,7.2,FRAME,10,b=.71)
    m.rod(start+(end-start)*.51,start+(end-start)*.61,8.3,ORANGE,10)
    m.rod(end-(0,13,0),end+(0,13,0),8.3,ALLOY,10,b=.7)
    beam(m,end,end+rot(y=-36)@np.array([16,0,0]),10,10,FRAME,chamfer=.55)
    return m
