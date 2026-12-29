"""Power, logistics and navigation hardware for the Relay site."""
import numpy as np

from mesh import Mesh, bezier, polar, rect, regular, rgb, rot, tint
from identity import (IVORY, PEARL, ORANGE, EMBER, GOLD, TEAL,
                      RUBBER, INK, NAVY, SLATE, STEEL, SILVER, BLUE, GLASS, WINE,
                      BLACKGLASS, MINT, SPARK, CYAN, AQUA, HONEY, LIT,
                      bolt, vent, chevron, comet, face_lamp)


def light():
    """Short caged lantern. Wide visible bands double as route markers."""
    m = Mesh()
    m.spin([(0,-27),(15,-27),(16.5,-20),(16.5,1),(19,2),(19,5),
            (16.5,7),(12.5,7),(11,15),(9.5,18),(9.5,55),(13,59),(13,63),
            (10.5,65),(0,65)],
           [INK,RUBBER,RUBBER,SLATE,NAVY,SLATE,STEEL,ORANGE,EMBER,
            (PEARL,IVORY),NAVY,NAVY,STEEL,NAVY],16)
    m.spin([(9.8,25),(9.8,30),(9.7,31),(9.7,33)],
           [ORANGE,IVORY,ORANGE],16)
    m.spin([(10,63),(11.6,66),(11.6,81.5),(10.8,84)],
           [TEAL,(MINT,SPARK),MINT],16)
    m.spin([(0,83),(13.8,83),(14.6,85),(14.6,89),(13,92),(9,94),(3,95),(0,95)],
           [NAVY,RUBBER,ORANGE,ORANGE,ORANGE,ORANGE,ORANGE],16)
    for a in range(45,360,90):
        with m.at(z=a):
            m.rod((11.45,0,62),(12.4,0,85),1.45,NAVY,6,caps=False)
            with m.at((15,0,7)):
                m.drum(1.56,-.6,1,SILVER,6)
    for a in (0,180):
        with m.at(z=a):
            m.panel((8.65,0,46),(3,10.9,17.6),NAVY,.26,2.2,1,base=False)
            chevron(m,(10.28,0,46.5),9.3,7.4,.45,LIT,angle=90)
    return m


def pad():
    """A flat transfer deck. Nothing stands above the capsule contact plane."""
    m = Mesh()
    m.spin([(0,-42),(152,-42),(168,-24),(169,-5),(181,-3),(185,2),
            (185,8.5),(181,12.5),(177,15),(170,16),(0,16)],
           [INK,NAVY,NAVY,RUBBER,SLATE,RUBBER,NAVY,SLATE,NAVY,RUBBER],64)
    # Thin electric blue perimeter strip interrupted by the eight docking shoes.
    for j in range(8):
        a = j*45
        angle = (a-20.8,a+20.8)
        mat = ORANGE if j%2 == 0 else IVORY
        m.spin([(146.5,15),(179,12.6),(183.2,10.85),(183.2,14.2),
                (178.7,18.8),(151,18.8),(146.5,17.1),(146.5,15)],
               [RUBBER,NAVY,mat,mat,mat,tint(mat,.8),RUBBER],8,arc=angle)
        m.spin([(184.24,9.05),(184.24,10.1),(182.57,11.77)], [TEAL,AQUA],
               7,arc=(a-19,a+19),caps=False)
        with m.at(z=a):
            # Recessed light bars in the clamp shoulders.
            m.box((164,0,18.8),(13.7,49,1.25),RUBBER,.35,3.8,1,base=False)
            m.box((164,0,19.5),(6.9,39,.78),MINT if j%2==0 else CYAN,
                  .15,2,1,base=False)
            for sign in (-1,1):
                with m.at(z=sign*16.4):
                    m.box((164,0,18.9),(18,8.6,.7),INK,0,1.8,1,base=False)
                    m.prism(regular(2.76,6)+(164,0),19.11,19.75,SILVER,base=False)
                if j%2 == 0:
                    with m.at(z=sign*11.65):
                        m.box((164,0,18.98),(24,5,.7),IVORY,base=False)
            with m.at(z=22.5):
                m.box((160,0,15.8),(23,4.3,3.4),STEEL,.6,1.2,1)
    m.ring(146,5.1,15.9,18.5,STEEL,64,b=.9)
    m.ring(139.8,3,15.8,18.65,TEAL,64)
    # Deep navy textured landing disk, eight bevelled petal-shaped seams.
    m.drum(136,15.5,17.25,RUBBER,64)
    for j in range(8):
        a = j*45
        m.ring(135.6,78.5,17,19.42,
               SLATE if j%2==0 else rgb("324966",.56),8,
               arc=(a-22.05,a+22.05),b=.83)
        angle = (a-18,a+18)
        m.spin([(128,19.69),(125.15,19.69)],IVORY,7,arc=angle,caps=False)
        m.spin([(107,19.7),(102.75,19.7)],ORANGE,7,arc=(a-22,a+22),caps=False)
        with m.at(z=a):
            if j%2 == 0:
                # Double guidance arrows point inward from the four axes.
                path = [(-13,0),(1,-23),(12,-23),(-1,0),(12,23),(1,23)]
                m.prism(np.array(path)+(86,0),19.92,19.92,IVORY,base=False)
                m.prism(np.array(path)*(.52,.54)+(97,0),19.93,19.93,ORANGE,base=False)
                for k in range(-2,3):
                    m.box((116,k*7,19.78),(9 if k==0 else 5.2,3,0),INK,base=False)
            else:
                # A matching set of anti-slip inserts in unpainted sectors.
                for k in range(-2,3):
                    m.box((87,k*7,19.8),(28-5*abs(k),3.75,0),NAVY,0,1.6,1,base=False)
                m.box((116,0,19.57),(7,21,.48),INK,0,2,1,base=False)
                m.box((116,0,19.82),(3.5,15,.28),AQUA,base=False)
    m.ring(56,4.2,16,19.88,SILVER,40,b=.46)
    m.drum(50.3,16,19.63,NAVY,40,.62)
    with m.at((0,0,19.77),y=-90):
        comet(m,(0,0,0),78,IVORY,star=ORANGE,depth=.46)
    return m


def beacon():
    """A compact network kiosk, with a separate side-mounted transmitter."""
    m = Mesh()
    m.box((0,0,-14),(123,180,48),RUBBER,6,30,5)
    m.box((1,0,9),(124,179,11),SLATE,3,29,5)
    m.box((1,0,16),(116,170,9),STEEL,2.5,25,4)
    for s in (-1,1):
        face_lamp(m,(61,s*45,9),21,7,CYAN,d=3.2)
    with m.at((-4,-20,0)):
        # A sealed glass transfer tube. Integrated coloured bands and polished
        # spine casings keep the cylinder legible under flat illumination.
        m.spin([(0,15),(52,15),(54,23),(52,28),(48,31),(48,65),(48,69),
                (46,74),(42,78),(40,82),(40,168),(43,171),(48,173),
                (50,177),(50,181),(48,184),(48,191),(45,197),(40,203),
                (31,208),(18,211),(0,211)],
               [INK,SLATE,RUBBER,EMBER,IVORY,ORANGE,ORANGE,NAVY,RUBBER,INK,
                NAVY,STEEL,RUBBER,TEAL,TEAL,ORANGE,ORANGE,ORANGE,ORANGE,
                ORANGE,ORANGE],28)
        m.spin([(40.6,80),(40.6,86),(40.6,100),(40.6,137),(40.6,158),
                (40.6,165),(40.6,171)],
               [MINT,(CYAN,BLUE),(BLUE,GLASS),(GLASS,WINE),(WINE,AQUA),MINT],28)
        for a in range(45,360,90):
            with m.at(z=a):
                m.rod((42,0,73),(42,0,175),5.3,NAVY,8,caps=False)
                m.rod((42,0,76),(42,0,90),6.6,STEEL,10,b=1.3)
                m.rod((42,0,157),(42,0,174),6.6,STEEL,10,b=1.3)
                m.rod((46,0,88),(46,0,161),2.3,PEARL,6,caps=False)
        for s in (-1,1):
            with m.at(z=s*90):
                m.panel((39,0,126),(8,19,63),RUBBER,1.2,6.3,3)
                for k in range(6):
                    m.panel((44,0,104+k*9),(2.8,10.6,4.8),MINT if k<4 else SLATE,
                            0,1.7,1,base=False)
        with m.at(z=180):
            m.panel((41,0,125),(13,53,79),SLATE,3,11,3)
            m.panel((46,0,125),(10,49,74),IVORY,2.7,10,3)
            comet(m,(51.6,0,140),37,ORANGE,star=NAVY,depth=1.4)
            vent(m,(51,0,105),30,18,3,c=STEEL,depth=2.6)
            for side in (-1,1):
                bolt(m,(51,side*17,154),1.65,STEEL)
            m.panel((47,0,48),(8,49,26),NAVY,1.5,5,2)
            face_lamp(m,(51,0,48),34,10,HONEY,d=2.6)
        m.drum(19,209,214,NAVY,18,1.6)
        m.drum(15,212,219,IVORY,16,2)
        m.drum(11,217,224,MINT,16,2.4)
        # A self-contained user panel fixed to the front of the tube.
        m.panel((45,0,115),(30,97,110),NAVY,5,17,4)
        m.panel((54,0,116),(21,92,103),IVORY,4,16,4)
        m.panel((62,0,130),(11,84,61),ORANGE,2.6,12,3)
        m.panel((67,0,130),(7,75,52),RUBBER,2,11,3)
        m.panel((70,0,130),(4,68,46),BLACKGLASS,1.1,9,3)
        with m.at((72.4,0,119.4),y=90):
            # Fan of concentric signal arcs above a luminous hub.
            m.drum(3.85,-1,1,MINT,12)
            for r in (11,18,25):
                m.ring(r,3.65,-1,1,MINT,10,arc=(129,231))
        for s in (-1,1):
            bolt(m,(64.5,s*36,91),2.6,SLATE)
        with m.at((62,0,80),y=-25):
            m.panel((0,0,0),(22,84,32),SLATE,3,7,2)
            m.panel((10,0,0),(7,81,29),IVORY,1.6,6.5,2)
            m.panel((14,13,0),(4,41,13),RUBBER,1,4,2)
            for j in range(3):
                m.panel((16.3,25-j*12,0),(2,9,6.4),AQUA if j<2 else STEEL,
                        0,1.4,1,base=False)
            m.rod((12,-22,0),(18,-22,0),11,RUBBER,14,b=1)
            m.rod((16,-22,0),(20,-22,0),8.4,MINT,14,b=1.2)
        # Routing stripe and recessed screws on the plinth.
        m.panel((46,0,44),(8,52,28),ORANGE,1.6,5,2)
        comet(m,(50.6,0,43.2),30,IVORY,star=GOLD,depth=1.5)
        for s in (-1,1):
            bolt(m,(50.2,s*21,44),2.05,NAVY)
    with m.at((-10,59,0)):
        # Separate stepped aerial with porcelain collars and an optic cage.
        m.spin([(0,16),(25,16),(27,21),(27,27),(23,31),(22,35),(22,60),
                (19,64),(15,66),(15,79),(13,83),(13,158),(14,161),(14,169),
                (11,173),(10,195),(8,199),(8,231),(7,235),(0,235)],
               [RUBBER,RUBBER,STEEL,SLATE,SLATE,ORANGE,ORANGE,RUBBER,NAVY,
                STEEL,IVORY,SLATE,ORANGE,ORANGE,STEEL,NAVY,SLATE,STEEL,NAVY],16)
        m.spin([(13.4,116),(13.4,136),(13.4,141),(13.4,145)],
               [TEAL,IVORY,TEAL],16)
        m.panel((9,0,96),(18,27,43),NAVY,2,5.6,2)
        vent(m,(19,0,96),18,29,4,c=STEEL,r=2.3,depth=2.4)
        m.spin([(0,229),(16,230),(18,234),(18,240),(15,244),(12,245),
                (12,268),(15,269),(17,272),(17,276),(12,281),(6,283),
                (4,285),(4,293),(3,296),(0,296)],
               [RUBBER,NAVY,TEAL,STEEL,NAVY,(CYAN,MINT),RUBBER,NAVY,ORANGE,
                ORANGE,ORANGE,RUBBER,STEEL,STEEL,STEEL],16)
        for a in (45,135,225,315):
            m.rod(polar(13.6,a,242),polar(13.6,a,270),1.55,NAVY,6,caps=False)
        m.drum(4.3,294,300,HONEY,10,1.34)
        m.rod((0,-25,210),(0,25,210),2.65,STEEL,8)
        m.rod((0,-19,220),(0,19,220),2.65,STEEL,8)
        for s in (-1,1):
            m.rod((0,s*22,210),(0,s*28,210),4,ORANGE,8)
            m.rod((0,s*16,220),(0,s*22,220),4,ORANGE,8)
    m.box((-8,36,166),(27,46,12),NAVY,2.6,5,2)
    m.box((-8,37,54),(25,50,14),STEEL,2,5,2)
    # A bifurcated umbilical carries data from the tube to the transmitter.
    m.hose(bezier((-42,59,48),(-81,80,60),(-95,34,122),(-61,-2,123),n=15),
           5.1,RUBBER,9)
    m.rod((-28,59,48),(-38,59,48),9,NAVY,10,b=1.5)
    m.rod((-36,59,48),(-44,59,48),7,TEAL,10)
    m.rod((-48,-2,123),(-59,-2,123),9,NAVY,10,b=1.5)
    m.rod((-57,-2,123),(-63,-2,123),7,TEAL,10)
    m.hose(bezier((7,59,54),(69,72,19),(74,35,53),(46,26,98),n=14),
           4.5,RUBBER,8)
    m.rod((8,59,54),(20,59,54),7.2,TEAL,10)
    m.rod((39,25,97),(51,26,98),7.3,STEEL,10)
    return m


def clipped_strip(p,normal,lo,hi):
    """Clip a surface reflection to a single cut-corner photovoltaic cell."""
    for k,sign in [(lo,1),(hi,-1)]:
        new = []
        for a,b in zip(p,np.roll(p,-1,axis=0)):
            da,db = (a@normal-k)*sign,(b@normal-k)*sign
            if da>=0:
                new.append(a)
            if da*db < 0:
                new.append(a+(b-a)*(da/(da-db)))
        p = np.asarray(new)
        if len(p) < 3:
            return None
    return p


def cells(m,k):
    """Paint individual wafers in vertex colour. Each has two conductors."""
    for row in range(6):
        for column in range(3):
            y,z = (column-1)*30.6,(row-2.5)*33.1
            path = rect(29.8,32.2,3.1,1)+(y,z)
            palette = [rgb("243A94",.18),rgb("2E55BF",.2),rgb("284DB5",.16),
                       rgb("3946AD",.19),rgb("26429F",.2),rgb("303999",.18)]
            mat = palette[(row*5+column+3*k)%len(palette)]
            cols = [tint(mat,.84 + (v-z+16)*.0098 + .09*np.sin((u+109*k-v*.7)*.017))
                    for u,v in path]
            face = np.c_[np.full(8,40.2),path]
            m.add(face,(1,0,0),cols,[(0,i,i+1) for i in range(1,len(path)-1)])
            # These ribbons follow one optical plane across all three modules.
            axis = np.array([1,.61])
            for a,b,shade in [(-113,-80,1.24),(-73,-68,1.21),(60,125,1.13)]:
                streak = clipped_strip(path,axis,a-k*110,b-k*110)
                if streak is not None:
                    m.add(np.c_[np.full(len(streak),40.33),streak],(1,0,0),
                          tint(mat,shade),[(0,i,i+1) for i in range(1,len(streak)-1)])
            for off in (-6.9,6.9):
                m.panel((40.5,y+off,z),(0,.56,31.8),rgb("94ADFA",.28),base=False)
            m.panel((40.53,y,z),(0,29.2,.37),rgb("617DDC",.25),base=False)


def collector(m):
    # Three cassettes hang from a common yoke. The perimeter bumpers
    # overhang the cells and take the impacts when the assembly is lowered.
    m.rod((0,-152,0),(0,152,0),10,SLATE,12,b=1.8)
    for k in (-1,0,1):
        with m.at((0,k*110,0)):
            m.panel((29,0,0),(16,108,223),IVORY,3,10,2)
            m.panel((35,0,0),(8,102,215),STEEL,1.5,7,2)
            m.panel((39,0,0),(2,96,204),INK,.45,5,1)
            cells(m,k)
            with m.at((19,0,0),z=180):
                m.panel((0,0,0),(8,99,214),SLATE,1.9,7,2)
                # Powder-coated X bracing on the rear of each wing.
                for s in (-1,1):
                    for t in (-1,1):
                        m.rod((6,0,13*s),(6,39*t,97*s),3.6,STEEL,7,caps=False)
                        bolt(m,(6,39*t,97*s),3.5,SILVER)
                    m.panel((6,s*40,0),(10,9,194),NAVY,1.7,4,2)
                    m.panel((6,0,s*92),(9,82,10),STEEL,2,4,2)
                m.panel((10,0,0),(15,40,88),ORANGE,3.6,9,2)
                m.panel((16,0,0),(12,36,55),NAVY,2,7,2)
                for d in (-1,1):
                    bolt(m,(17.5,0,d*36),3.2,IVORY)
                if k != 0:
                    vent(m,(22,0,0),28,41,5,c=STEEL,depth=3)
                    m.hose(bezier((9,0,-35),(23,k*12,-73),
                                  (28,k*70,-67),(18,k*79,0)),4.1,RUBBER,8)
                    m.rod((9,0,-29),(9,0,-42),6.6,STEEL,8)
    # Bright protective shoes and an amber outboard status marker.
    for s in (-1,1):
        m.panel((22,s*165,0),(20,15,202),NAVY,3.1,7,2)
        for t in (-1,1):
            m.panel((31,s*162,t*94),(26,26,40),ORANGE,4,8,2)
            m.panel((44,s*163,t*94),(3,12,21),IVORY,.55,4,2)
            bolt(m,(45.6,s*163,t*94),3.7,NAVY)
        m.panel((39,s*165,0),(7,11,74),ORANGE,1.8,5,2)
        face_lamp(m,(43,s*165,0),9,39,HONEY,d=2.1)
        for t in (-1,1):
            m.panel((32,s*55,t*87),(21,11,37),TEAL,1.2,4,2)
            bolt(m,(42.7,s*55,t*87),3.2,SILVER)
    # Optical tracking unit on the lower centre sill.
    m.panel((35,0,-112),(25,70,24),NAVY,3.6,8,2)
    m.panel((44,0,-112),(10,65,20),ORANGE,2,7,2)
    face_lamp(m,(49,0,-112),32,11,MINT,d=3)
    for s in (-1,1):
        bolt(m,(49,s*24,-112),2.9,IVORY)
    for t in (-1,1):
        # Wire looms run along the spar on both sides of the pivot.
        m.rod((-6,37*t,10),(-6,111*t,10),3.1,TEAL,8)
        for d in (63,92):
            m.rod((0,(d-3)*t,0),(0,(d+3)*t,0),14.6,NAVY,10)
        m.rod((0,20*t,0),(0,48*t,0),20,SLATE,14,b=2.1)
        m.rod((0,42*t,0),(0,48.5*t,0),21.3,ORANGE,14,b=1.1)


def array():
    """A motorised solar array parked at 36 degrees above the horizon."""
    m = Mesh()
    m.spin([(0,-43),(49,-43),(58,-16),(58,-2),(64,2),(64,10),(61,14),
            (52,17),(48,20),(42,34),(39,37),(29,38),(29,45),(26,49),
            (23,142),(24,149),(27,151),(27,163),(24,166),(0,166)],
           [INK,NAVY,NAVY,RUBBER,RUBBER,STEEL,SLATE,EMBER,ORANGE,ORANGE,
            IVORY,RUBBER,STEEL,IVORY,NAVY,TEAL,TEAL,RUBBER,NAVY],24)
    m.spin([(24.5,112),(24.4,118),(24.3,121),(24.1,130)],
           [ORANGE,IVORY,ORANGE],24)
    for a in (0,60,120,180,240,300):
        with m.at(polar(54,a,16)):
            m.drum(4.9,-2,2,NAVY,8)
            m.drum(3.35,1.9,4,SILVER,6)
    m.panel((23,0,78),(19,49,59),NAVY,3,9,3)
    m.panel((30,0,78),(10,45,56),ORANGE,2.3,7,2)
    m.panel((34,0,83),(7,38,36),IVORY,1.7,6,2)
    comet(m,(38,0,83),30,NAVY,star=TEAL,depth=1.6)
    face_lamp(m,(35,0,58),29,8,CYAN,d=2.1)
    with m.at(z=180):
        m.panel((23,0,103),(17,43,99),SLATE,3,7,2)
        vent(m,(32,0,98),29,49,6,c=NAVY,depth=3)
        for s in (-1,1):
            m.rod((18,17*s,46),(18,17*s,86),5.2,RUBBER,8)
    m.drum(21,160,202,STEEL,16,2)
    m.drum(26,174,187,ORANGE,16,2)
    m.rod((0,-34,222),(0,34,222),26,NAVY,18,b=2.5)
    for s in (-1,1):
        m.rod((0,20*s,179),(0,32*s,221),11,ORANGE,10,caps=False)
        m.hose(bezier((-30,s*12,135),(-73,s*29,180),(-58,s*46,217),
                      (0,s*36,223)),5,RUBBER,9)
        m.rod((-31,s*12,135),(-39,s*15,144),7.8,TEAL,9)
    # The upper rounded shoes end at 340 cm including the axle offset.
    pivot = np.array([0,0,224.26])
    angle = -36
    with m.at(pivot,y=angle):
        collector(m)
    # A linear actuator has an exposed aluminium ram and two pin joints.
    start = np.array([17,0,126])
    end = pivot + rot(y=angle) @ np.array([7,0,-71])
    m.rod(start,end,5.5,SILVER,12)
    m.rod(start,start+(end-start)*.56,9.25,NAVY,12,b=1.3)
    m.rod(start+(end-start)*.5,start+(end-start)*.63,10.1,ORANGE,12)
    m.rod(end-(0,13,0),end+(0,13,0),10,STEEL,10,b=1.3)
    return m
