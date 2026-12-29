"""Relay 01. A closed automated trade counter under a working observatory."""
import math
import numpy as np

from mesh import Mesh, bezier, polar, rgb, rot, tint, unit
from identity import (IVORY, PEARL, WHITE, SAND, ORANGE, EMBER, TEAL, TURQ,
                      RUBBER, INK, NAVY, SLATE, STEEL, SILVER, BLUE, GLASS, WINE,
                      BLACKGLASS, MINT, CYAN, AQUA, HONEY, HOT, LIT,
                      bolt, vent, chevron, comet, letters, grip, face_lamp, happy)


def foundation(m):
    """Compression foot, tapered lower hull and drive-in canopy."""
    m.spin([(0,-61),(186,-61),(216,-26),(216,-4),(226,2),(226,13),
            (222,18),(217,20),(217,31),(211,37),(201,40),(185,244),(0,244)],
           [INK,NAVY,RUBBER,SLATE,NAVY,SLATE,STEEL,RUBBER,NAVY,NAVY,INK,INK],56)
    # Removable curved shell sectors. The gaps coincide with vertical
    # frames, which conceal the service conduits inside the wall.
    for i in range(12):
        a = 30*i
        m.spin([(199,34),(210,34),(213.5,39),(210,72),(209.2,81),
                (208.8,85),(208,92),(196,209),(194.6,222),(193,245),(182,245)],
               [RUBBER,EMBER,ORANGE,IVORY,ORANGE,IVORY,(PEARL,IVORY),
                IVORY,ORANGE,RUBBER],5,arc=(a-14.65,a+14.65))
    # Under-canopy soft lighting, inset behind a rubber sacrificial rim.
    m.spin([(183,225),(205,225),(223,230),(235,235),(238,240),(246,243),
            (249,249),(248,254),(247.9,258),(245,267),(237,273),(218,277),
            (171,286),(154,286),(0,286)],
           [RUBBER,NAVY,IVORY,SAND,RUBBER,NAVY,ORANGE,IVORY,ORANGE,ORANGE,
            ORANGE,PEARL,IVORY,STEEL],64)
    for a in range(0,360,45):
        m.spin([(214,226.1),(222,228.2)],[(LIT,HONEY)],6,
               arc=(a-14,a+14),caps=False)
        with m.at(z=a+22.5):
            # Roof attachment skids bridging the seams in the shell.
            with m.at((198,0,281), y=10.6):
                m.box((0,0,0),(66,12,4.6),STEEL,1.1,3,1)
                m.box((5,0,2.6),(31,6,2.5),SLATE,.6,1.4,1)


def waist(m):
    m.spin([(0,276),(151,276),(161,287),(161,295),(157,300),(149,304),
            (147.4,311),(144.6,365),(144.6,371),(147,377),(147,386),(152,392),
            (165,397),(165,405),(0,405)],
           [NAVY,RUBBER,NAVY,STEEL,TEAL,TURQ,(PEARL,IVORY),IVORY,
            ORANGE,ORANGE,EMBER,RUBBER,STEEL,RUBBER],48)
    for a in (0,180):
        with m.at(z=a):
            # Embedded number plates occupy the short flat between ports.
            m.panel((142,0,342),(14,88,55),IVORY,2,10,3)
            letters(m,(150.5,0,342),"01",41,NAVY,depth=3.5)
            for side in (-1,1):
                for k in range(2):
                    m.panel((149.65,side*36,338+k*8),(2.1,8,4),ORANGE,
                            0,1.5,1,base=False)
    for a in (42,138,222,318):
        with m.at(z=a):
            # Brass-rimmed portholes in the upper equipment room.
            with m.at((143,0,341),y=90):
                m.spin([(0,-5),(27,-5),(27,4),(25,8),(20.5,9),(19,10),
                        (18,9),(16,9.2),(12,10.7),(0,11.8)],
                       [NAVY,RUBBER,STEEL,SILVER,NAVY,RUBBER,TEAL,
                        (CYAN,rgb("2C8DEB",.18)),(BLUE,WINE)],20)
            for b in (-1,1):
                bolt(m,(149.2,22.8*b,341),1.9,NAVY)
    for a in (90,270):
        with m.at(z=a):
            m.panel((141,0,340),(17,105,55),ORANGE,3,13,3)
            vent(m,(151,0,340),89,40,5,c=STEEL,r=8,depth=5)
    # Grease lines climbing to the underside of the balcony.
    for a in (62,118,242,298):
        with m.at(z=a):
            m.rod((153,0,288),(149,0,392),4,NAVY,8,caps=False)
            for z in (302,369):
                with m.at((148,0,z),y=-2.4):
                    m.panel((0,0,0),(19,13,7),STEEL,1.25,2.8,1)


def pane(m, k):
    """A smoked angled pane with a hand-painted horizon in vertex colour."""
    # Window corners diverge from bottom to top. All the paint layers are
    # clipped to a single flat pane, with a tiny stand-off for the streaks.
    half = math.radians(15)
    sin,cos = math.sin(half),math.cos(half)
    def point(t,u,d=0):
        rad = 138+22*t
        return (cos*rad+d, sin*rad*u,424+t*106)
    normal = unit([106,0,-22*cos])
    mat = [rgb("1B305D",.22),rgb("354BAD",.18),rgb("587EDB",.17),
           rgb("486ADF",.17),rgb("312E84",.18),rgb("152750",.22)]
    if k%4 == 0:
        mat = [tint(c,1.08) for c in mat]
    levels = [0,.12,.37,.395,.73,1]
    for j,(a,b) in enumerate(zip(levels,levels[1:])):
        pos = [point(a,-1),point(a,1),point(b,1),point(b,-1)]
        m.add(pos,normal,[mat[j],mat[j],mat[j+1],mat[j+1]],[(0,1,2),(0,2,3)])
    # Deliberately irregular reflections give the ring a sense of rotation.
    if k not in (2,5,8,10):
        for u,w in [(-.77,.30),(-.38,.072)]:
            u += (k%3)*.115
            corners = [point(.16,u,.35),point(.16,u+w,.35),point(.938,u+.81+w,.35),point(.938,u+.81,.35)]
            c1 = rgb("496DC7",.17)
            c2 = rgb("4D53A9",.16)
            m.add(corners,normal,[c1,c1,c2,c2],[(0,1,2),(0,2,3)])
    with m.at((135.6,0,430),y=11.34):
        m.panel((.7,0,2),(4,66,12),NAVY,1,2,1,base=False)
        m.panel((3,0,3),(1.5,48,4.4),MINT if k%3==0 else CYAN,0,1.5,2,base=False)


def lantern(m):
    # Balcony with safety rail and supports.
    m.spin([(0,391),(154,391),(179,397),(193,402),(196,405),(196,411),
            (192,417),(184,418),(149,418),(142,423),(138,427),(130,427),
            (150,528),(163,528),(0,530)],
           [INK,NAVY,SLATE,RUBBER,ORANGE,IVORY,PEARL,STEEL,RUBBER,NAVY,
            SLATE,INK,NAVY,INK],56)
    for k in range(12):
        a = k*30
        with m.at(z=a):
            pane(m,k)
        with m.at(z=a+15):
            with m.at((149.6,0,477),y=11.73):
                m.panel((0,0,0),(12.8,10.4,115),NAVY,1.8,2,1)
                m.panel((6.7,0,0),(2.8,6.3,108),IVORY,.7,1.1,1,base=False)
            m.rod((190,0,414),(190,0,459),2.3,SLATE,8,caps=False)
            m.rod((190,0,417),(190,0,423),4.4,NAVY,8)
            m.rod((146,0,372),(185,0,401),5.5,NAVY,8,caps=False)
    for z,r,c in [(437,1.6,STEEL),(459,2.65,TEAL)]:
        m.hose([polar(190,a,z) for a in np.linspace(0,360,49)],r,c,6,caps=False)
    # Padded cap with orange fascia and a continuous, inset guide lamp.
    m.spin([(0,521),(160,521),(171,523),(175,527),(175,532),(177,534),
            (177,539),(176,542),(174,546),(168,550),(164,552),(162,558),
            (157,569),(146,580),(129,590),(105,597),(77,601),(0,601)],
           [NAVY,RUBBER,SLATE,NAVY,ORANGE,ORANGE,ORANGE,ORANGE,ORANGE,
            EMBER,IVORY,IVORY,IVORY,IVORY,IVORY,PEARL,PEARL],56)
    m.spin([(175.65,528.1),(175.65,531.3)],[MINT],56)
    m.spin([(162,558),(162,561),(160,565),(157,570),(154,573)],
           [TURQ,TEAL,TEAL,TEAL],56)
    for a in range(15,360,60):
        with m.at(z=a):
            # Raised seams over the domed roof, one for each service panel.
            m.hose([(155,0,570),(145,0,580),(129,0,589),(105,0,596),(78,0,601)],
                   2.35,PEARL,6,caps=False)
    m.spin([(0,595),(79,595),(82,601),(82,608),(77,611),(72,611),(72,618),
            (66,623),(0,623)],[INK,SLATE,NAVY,STEEL,STEEL,RUBBER,ORANGE,ORANGE],32)


def dish_shell(m):
    """Parabolic collector, feed horn and three-point suspension.

    The back, the rolled orange rim and the pale inner bowl are a single
    turned section. The horn points out of local +Z.
    """
    m.spin([(0,-22),(36,-22),(46,-17),(72,-12),(105,-3),(133,9),(157,22),
            (168,30),(172,35),(172,43),(170,48),(165,51),(156,51),(151,47),
            (145,44),(110,25),(77,12.35),(42,3.68),(20,.83),(0,0)],
           [RUBBER,NAVY,STEEL,SLATE,SLATE,NAVY,NAVY,EMBER,ORANGE,ORANGE,
            ORANGE,ORANGE,IVORY,PEARL,(WHITE,IVORY),IVORY,(IVORY,PEARL),
            PEARL,SAND],48)
    # Electronics around the collector throat and concentric calibration marks.
    m.spin([(0,0),(41,3.6),(43.7,5),(43.7,7),(39,9),(35,9),(32,8),
            (30,10),(25,12),(21,12),(19,15),(15,16),(0,16)],
           [SAND,PEARL,STEEL,NAVY,RUBBER,INK,TURQ,TEAL,MINT,NAVY,RUBBER,SLATE],24)
    m.spin([(114,27.8),(109,25.45)], [SAND],48)
    m.spin([(146.5,45.7),(141,42.8)], [TEAL],48)
    for j in range(12):
        a = 30*j + 15
        with m.at(z=a):
            # Pale panel seams converge on the instrument bay, with broad
            # stiffeners behind each joint keeping the reflector rigid.
            pts = [(42,0,4),(77,0,12.45),(110,0,25.2),(145,0,44.15)]
            m.hose(pts,.77,SAND,5,caps=False)
            rib = [(32,-19),(57,-25),(108,-8),(156,18),(161,25),
                   (134,11),(105,0),(70,-9),(40,-16)]
            with m.at(x=90):
                m.prism(rib,-2.4,2.4,PEARL if j%3 else ORANGE,1.15)
            if j%3 == 0:
                m.spin([(172.8,37),(172.7,43),(170.55,48.75),(165,51.85),(155,51.85)],
                       [IVORY]*4,3,arc=(-8,8),caps=False)
            if j%4 == 0:
                with m.at((135,0,38),y=-28):
                    m.drum(10.2,-3,4,NAVY,10,1)
                    m.drum(7.5,3.9,8,STEEL,10)
                m.rod((133,0,42),(16,0,112),3.4,NAVY,9,caps=False)
                m.rod((130,0,44),(113,0,54),5.3,ORANGE,9)
                m.rod((34,0,101),(16,0,112),5,SLATE,8)
    m.spin([(0,80),(19,80),(22,84),(22,88),(17,91),(15,103),(21,108),
            (21,119),(17,124),(17,132),(14,136),(10.7,136),(10.7,141),
            (7,145),(0,145)],
           [NAVY,TEAL,STEEL,RUBBER,STEEL,ORANGE,ORANGE,ORANGE,NAVY,
            RUBBER,STEEL,HONEY,HONEY,HONEY],20)
    m.spin([(0,-57),(51,-57),(59,-53),(60,-44),(56,-36),(52,-32),
            (45,-19),(42,-15),(0,-15)],
           [RUBBER,NAVY,ORANGE,IVORY,TEAL,RUBBER,SLATE,STEEL],28)
    for a in range(0,360,45):
        with m.at(z=a):
            m.rod((50,0,-56),(50,0,-60.5),3.4,SILVER,6)


def receiver(m):
    # A visibly articulated yoke. The reflector is pitched up 41 degrees
    # around a transverse axle and yawed towards the landing strip.
    with m.at((-6,18,0),z=27):
        m.box((-20,0,626),(121,126,26),NAVY,6,18,3)
        m.box((-20,0,639),(115,115,10),STEEL,2,14,2)
        with m.at((7,0,752),y=49):
            m.drum(26,-101,-47,RUBBER,16,3)
            m.drum(31,-83,-71,TEAL,16,1.5)
            dish_shell(m)
            for s in (-1,1):
                with m.at((48,60*s,0)):
                    m.drum(10.5,-29,-7,STEEL,10,1.4)
                    m.drum(7,-34,-26,ORANGE,10,1.1)
        m.rod((-54,-77,699),(-54,77,699),22.5,STEEL,16,b=3)
        for s in (-1,1):
            # Forks carry the axle off-centre to clear the reflector's back.
            with m.at((-54,48*s,699),z=90*s):
                arm = [(-44,-60),(-26,7),(-16,20),(0,25),(15,20),
                       (23,7),(31,-60)]
                if s == 1:
                    arm = [(-u,v) for u,v in arm]
                m.badge((0,0,0),arm,22,ORANGE,4,base=True)
                m.rod((9,0,0),(19,0,0),24.5,NAVY,20,b=2)
                m.rod((18,0,0),(24,0,0),17,SILVER,16,b=1.4)
                m.rod((23,0,0),(31,0,0),11.5,ORANGE,8,b=1.3)
                bolt(m,(31,0,0),6,NAVY)
        for s in (-1,1):
            # Flexible power loop inside each of the protected cable guides.
            path = bezier((21,s*34,641),(92,s*48,620),(58,s*66,671),(15,s*60,696),n=14)
            m.hose(path,5.2,RUBBER,8)
            m.rod((21,34*s,639),(35,35*s,638),8,SLATE,10)


def aerial(m):
    # A narrow secondary silhouette. Two cradles return its load to the deck.
    with m.at(z=-106):
        m.box((173,0,529),(75,35,19),NAVY,3,7,2)
        m.box((181,0,534),(56,31,12),PEARL,2,5,2)
        m.rod((161,0,550),(195,0,584),5.4,STEEL,8)
        with m.at((195,0,0)):
            m.spin([(0,514),(15,514),(17,522),(17,540),(13,544),(13,571),
                    (16,574),(16,599),(11,607),(9,610),(9,737),(11.5,740),
                    (11.5,751),(9,754),(8.5,789),(7,793),(7,851),(5,851),
                    (5,905),(6,906),(6,910),(0,910)],
                   [NAVY,STEEL,ORANGE,ORANGE,NAVY,RUBBER,IVORY,IVORY,
                    TEAL,STEEL,NAVY,ORANGE,NAVY,STEEL,NAVY,IVORY,
                    NAVY,ORANGE,RUBBER,STEEL,RUBBER],12)
            m.drum(5.6,872,885,IVORY,12)
            m.drum(9.2,908,916,NAVY,12,1.5)
            m.drum(7.5,915,931,HOT,12,2.7)
            m.drum(8.1,930,934,IVORY,12,.8)
            m.drum(2.35,932,956,STEEL,8,.9)
            for j,(z,w) in enumerate([(740,53),(772,43),(799,33)]):
                m.rod((0,-w,z),(0,w,z),2.75,NAVY,8)
                for s in (-1,1):
                    m.rod((0,s*(w-5),z),(0,s*(w+2),z),3.85,ORANGE,8)
            m.panel((4,0,638),(23,32,57),ORANGE,3,5,2)
            vent(m,(16,0,637),23,32,4,c=SLATE,depth=2)
            m.hose(bezier((5,-10,617),(24,-21,562),(1,-49,537),(-42,-13,530)),
                   3.6,RUBBER,8)
            m.hose(bezier((5,12,658),(36,23,663),(3,23,719),(0,9,742)),
                   2.6,RUBBER,8)


def marquee(m):
    """Thick enamel fascia and visor over the trading booth."""
    for s in (-1,1):
        m.rod((141,s*117,243),(245,s*147,280),13,SLATE,10)
        m.rod((176,s*105,225),(230,s*133,258),8,STEEL,8)
        m.box((232,s*145,247),(85,34,21),RUBBER,4,10,3)
    # A dark outward bevel and a white gasket separate the lit letters
    # from the orange canopy in direct sun.
    m.panel((227,0,272),(82,363,88),RUBBER,7,29,4)
    m.panel((247,0,273),(60,360,86),ORANGE,6,27,5)
    m.panel((274,0,272),(14,347,74),IVORY,3,24,4)
    m.panel((280,0,272),(7,338,66),NAVY,2,20,4)
    m.box((244,0,313),(82,317,11),ORANGE,3.7,21,4)
    m.box((248,0,318.6),(58,275,2.4),IVORY,.7,12,3,base=False)
    m.box((248,0,228.3),(39,244,6.6),SLATE,1.6,13,3)
    m.box((251,0,224.6),(21,188,3.8),LIT,1.1,7,3)
    letters(m,(285.7,-32,272),"RELAY",46,LIT,side=ORANGE,depth=6.2,gap=1.1)
    comet(m,(285.6,123,270),62,ORANGE,star=HONEY,depth=5)
    m.panel((285,84,272),(3.9,3,38),TEAL,.5,1.3,2,base=False)
    for s in (-1,1):
        for z in (262,282):
            bolt(m,(283.7,s*160,z),2.4,STEEL)
    # Slice-shaped end markers keep the canopy recognizable from the side.
    for s in (-1,1):
        with m.at((231,s*180,272),z=s*90):
            face_lamp(m,(0,0,0),48,15,MINT,d=5)


def controls(m):
    """Rounded terminal with a luminous face and tactile payment desk."""
    m.panel((198,0,121),(101,236,242),RUBBER,7,29,4)
    m.panel((220,0,128),(71,226,216),IVORY,5,24,4)
    m.panel((240,0,128),(39,182,211),SLATE,4,20,4)
    m.panel((252,0,128),(20,169,201),INK,3.5,18,3)
    for s in (-1,1):
        # Pull handles and downward cues below the sign.
        m.panel((248,s*100,126),(20,24,167),ORANGE,2.8,10,3)
        for dz in (0,19):
            chevron(m,(258.8,s*100,176+dz),15.6,17,2,LIT,angle=-90)
        with m.at((258,s*100,114),x=90):
            grip(m,(0,0,0),63,15,TEAL,r=3.4)
        for z in (51,71):
            bolt(m,(258,s*100,z),3.7,SILVER,detail=True)
    # The inset gasket steps up around a smoked-glass CRT. A thin mint
    # perimeter and the eyes are emissive so it reads in the shade.
    m.panel((258,0,165),(16,157,104),PEARL,3,20,4)
    m.panel((265,0,165),(13,154,100),ORANGE,3,19,4)
    m.panel((270,0,165),(10,140,87),RUBBER,2.5,17,4)
    m.panel((275,0,165),(5,131,78),AQUA,1.4,16,4)
    m.panel((277,0,165),(5,125.5,72.4),BLACKGLASS,1.4,14,4)
    happy(m,(280,0,165),94,MINT,depth=1.9)
    for s in (-1,1):
        for j in range(3):
            with m.at((280,s*(35+j*5),159),x=-22):
                m.panel((0,0,0),(1.6,2.9,7.3),TEAL,0,1.25,1,base=False)
        for z in (129,201):
            bolt(m,(271.6,s*64,z),2.15,IVORY)
    # Network strength and power status on the display.
    for i in range(3):
        m.panel((280,-43-i*3.9,187+i*1.15),(1.42,2.45,3.4+2.3*i),AQUA,base=False)
    m.panel((280,43,189),(1.42,11,3.1),HONEY,0,1.3,1,base=False)
    # Sloping keypad bed. Its upper edge is set back from the screen.
    with m.at((275,0,84),y=-29):
        m.panel((0,0,0),(43,164,58),NAVY,5.4,12,3)
        m.panel((19,0,0),(11,159,52),IVORY,2,9,3)
        m.panel((24,29,0),(7,84,35),RUBBER,1.5,6.4,2)
        m.panel((27.8,29,6),(3,69,10),STEEL,.58,3,2,base=False)
        m.panel((29.65,29,6),(1.15,61,4.8),INK,0,1.7,1,base=False)
        for i in range(5):
            m.panel((28,54-i*12.5,-7),(3.2,9.5,6),MINT if i<3 else SLATE,
                    .65,1.3,1,base=False)
        m.rod((20,-43,0),(28,-43,0),22,NAVY,20,b=1.6)
        m.rod((27,-43,0),(31,-43,0),17.7,TEAL,20,b=1.3)
        m.rod((30,-43,0),(35,-43,0),14.9,MINT,20,b=1.7)
        chevron(m,(35.45,-43,0),10.8,14.5,1.1,NAVY,angle=90)
    # Parcel drawer, protected by a brushed steel kick plate.
    m.panel((256,0,41),(34,144,45),ORANGE,4,8,2)
    m.panel((270,0,42),(11,113,25),RUBBER,2,7,2)
    m.panel((276,0,43),(5,81,11),SLATE,1.2,4,2)
    m.panel((279,0,40),(2.5,63,4),INK,0,1.5,1,base=False)
    for s in (-1,1):
        bolt(m,(273.2,s*63,40),3,IVORY)
    m.box((225,0,-16),(177,271,62),RUBBER,6.5,35,5)
    m.box((232,0,14),(171,267,11),SLATE,3,33,4)
    m.box((272,0,19),(79,181,5),STEEL,1.2,14,2)
    for i in range(-5,6):
        m.box((293,i*14,21.7),(23,7.6,1.5),NAVY,0,3.8,1,base=False)
    m.panel((317.4,0,11.8),(5,151,10),ORANGE,.8,3.1,1,base=False)
    for s in (-1,1):
        face_lamp(m,(314,s*93,12),22,11,CYAN,d=4)
        with m.at((210,s*117,120),z=s*90):
            # Traded air passes through a replaceable filter cassette.
            m.panel((0,0,0),(8,52,154),NAVY,1.9,9,2)
            vent(m,(4.2,0,-25),39,78,7,c=STEEL,depth=3.6)
            m.panel((4.6,0,43),(4,36,35),SLATE,1.3,6,2)
            for j in range(3):
                m.panel((7,0,35+8*j),(1.8,20,4),TEAL if j<2 else IVORY,
                        0,1.6,1,base=False)


def tank(m, s):
    """Buffered fuel bowl with armoured fittings and a monitoring glass."""
    with m.at((2,s*254,0),z=s*90):
        m.spin([(0,-45),(56,-45),(61,-24),(61,-3),(68,1),(68,10),(64,15),
                (54,16),(51,24),(54,29),(57,34),(57,73),(57,79),(55,83),
                (50,85),(49,91),(47,94),(47,162),(50,165),(56,169),(57,175),
                (57,191),(56,195),(52,204),(44,211),(34,215),(26,216),(0,216)],
               [RUBBER,RUBBER,NAVY,RUBBER,NAVY,STEEL,SLATE,RUBBER,EMBER,
                ORANGE,ORANGE,IVORY,ORANGE,ORANGE,STEEL,NAVY,INK,TEAL,
                NAVY,STEEL,IVORY,ORANGE,ORANGE,ORANGE,ORANGE,ORANGE,NAVY],28)
        m.spin([(47.5,94),(47.5,99),(47.5,109),(47.5,128),(47.5,152),
                (47.5,158),(47.5,164)],
               [(TURQ,CYAN),(CYAN,BLUE),(BLUE,GLASS),(GLASS,WINE),
                (WINE,BLUE),(BLUE,TURQ)],28)
        for a in range(30,360,60):
            with m.at(z=a):
                m.rod((49,0,88),(49,0,170),4.6,NAVY,8,caps=False)
                m.rod((49,0,88),(49,0,103),5.1,SILVER,8,caps=False)
                m.rod((49,0,148),(49,0,167),5.1,SILVER,8,caps=False)
        for a in (0,120,-120):
            with m.at(z=a):
                m.panel((47.6,0,128),(6.7,19,64),RUBBER,1.5,7,2)
                for k in range(5):
                    m.panel((51.5,0,106+k*11),(2,11.5,6),MINT if k<3+(s>0) else STEEL,
                            0,1.45,1,base=False)
        m.drum(25,211,221,RUBBER,20,1.5)
        m.drum(20,220,227,TEAL,16,1.2)
        m.rod((0,0,225),(0,0,236),13.4,STEEL,12)
        # A short insulated elbow feeds the pump under the roof.
        m.hose([(0,0,232),(0,0,239),(-3,0,246),(-9,0,251),(-19,0,252),(-38,0,252)],
               10,NAVY,10,caps=False)
        with m.at(z=-62*s):
            m.panel((54,0,54),(9,47,29),IVORY,2,5,2)
            comet(m,(59,0,53),35,NAVY,star=ORANGE,depth=1.6)
        with m.at(z=-74*s):
            m.rod((38,0,176),(60,0,176),18,INK,14,b=2.4)
            m.rod((56,0,176),(68,0,176),14,STEEL,12,b=2)
            m.rod((67,0,176),(78,0,176),11.6,TEAL,12)
        with m.at(z=69*s):
            m.rod((37,0,55),(66,0,55),17,NAVY,12,b=1.5)
            m.rod((65,0,55),(75,0,55),12,STEEL,10,b=1.6)


def service_columns(m,s):
    # Outward splay anchors the refuelling hose and protects the counter.
    with m.at(z=48*s):
        m.box((212,0,-11),(108,75,56),RUBBER,5,12,2)
        m.box((218,0,17),(96,72,17),SLATE,4,10,2)
        with m.at((217,0,125),y=-7):
            m.panel((0,0,0),(60,67,212),NAVY,6,11,2)
            m.panel((27,0,1),(18,59,202),IVORY,3.5,10,2)
            m.panel((34,0,51),(9,46,78),ORANGE,1.8,10,2)
            face_lamp(m,(39,0,52),17,60,MINT,d=5.3)
            vent(m,(36,0,-69),38,34,3,c=STEEL)
            m.rod((30,0,-16),(43,0,-16),25,RUBBER,16,b=2.5)
            m.rod((40,0,-16),(49,0,-16),20.5,ORANGE,16,b=1.3)
            m.rod((49,0,-16),(57,0,-16),16.5,SLATE,12,b=1.3)
            m.rod((55,0,-16),(65,0,-16),12.8,SILVER,10)
            for side in (-1,1):
                bolt(m,(36,side*16,-41),2.8,STEEL)
    # The two Beziers share the same tangent at the hose's lowest bend.
    pts1 = bezier((75,275*s,176),(162,302*s,177),(105,288*s,48),(156,253*s,44),n=15)
    pts2 = bezier((156,253*s,44),(192,228.3*s,41),(215,230*s,107),(186,207*s,115),n=11)
    m.hose(np.vstack([pts1,pts2[1:]]),8.3,RUBBER,10)
    for pts,j in [(pts1,2),(pts1,4),(pts2,7)]:
        m.rod(pts[j],pts[j+1],9.6,TEAL if j!=4 else STEEL,10,b=.9)
    # A separate return line hangs behind the pressure vessel.
    start = np.array([2,254*s,55])+polar(73,159*s)
    end = rot(z=136*s) @ (np.array([239,-19*s,156])+polar(17,-35*s))
    rear = bezier(start,start+polar(75,159*s,-12),end+polar(62,101*s),end,n=16)
    m.hose(rear,7.4,RUBBER,9)
    m.rod(rear[2],rear[3],8.9,ORANGE,9)


def service_access(m):
    """Indexed hatch, handwheel and a saturated blue inspection window."""
    with m.at(z=180):
        m.box((206,0,-7),(146,248,45),RUBBER,5,24,3)
        m.box((208,0,14),(144,234,10),STEEL,2,21,3)
        m.box((250,0,19),(39,169,2.6),NAVY,.75,8,2)
        for j in range(-6,7):
            with m.at((250,j*12,20.5),z=22):
                m.box((0,0,0),(24,5.5,1.6),ORANGE if abs(j)>3 else SLATE,
                      0,1.7,1,base=False)
        m.panel((180,0,126),(76,232,229),SLATE,6,37,4)
        m.panel((202,0,129),(43,220,218),IVORY,5,41,5)
        with m.at((210,0,127),y=90):
            m.spin([(0,0),(103,0),(103,15),(100,20),(96,22),(91,22),(89,26),
                    (79,30),(74,30),(71,26),(69,19),(65,18),(63,20),(0,20)],
                   [NAVY,NAVY,RUBBER,STEEL,SILVER,STEEL,ORANGE,
                    ORANGE,EMBER,RUBBER,INK,PEARL,PEARL],36)
            for a in range(0,360,30):
                with m.at(z=a):
                    with m.at((93.5,0,22)):
                        m.drum(3.95,-1,2.4,NAVY,6)
        # A real clamping bar with two external hinges.
        for s in (-1,1):
            m.panel((232,95*s,127),(29,28,70),RUBBER,4,7,2)
            m.panel((242,95*s,127),(18,24,62),STEEL,3,6,2)
            m.rod((251,95*s,109),(251,95*s,145),8,NAVY,10,b=1.7)
            m.panel((246,64*s,127),(14,65,22),SILVER,2.7,7,2)
            for z in (103,151):
                bolt(m,(251,95*s,z),4.1,IVORY)
        with m.at((229,0,127),y=90):
            m.drum(27,-2,9,NAVY,16,2)
            m.drum(21,8,15,STEEL,14,1.7)
            m.drum(9,14,32,ORANGE,8,.8)
            for a in (0,60,120):
                m.rod(polar(24,a,27),polar(24,a+180,27),2.6,ORANGE,6)
            m.ring(27,5,24,30,ORANGE,20,b=1.25)
            m.drum(5.4,31,33,IVORY,6)
        m.panel((231,0,167),(9,73,27),NAVY,2,12,3)
        m.panel((235,0,167),(6,65,20),TEAL,1,9,3)
        m.panel((238,0,167),(4,59,16),BLUE,.6,7.4,3)
        m.panel((240.6,0,165),(1.8,50,4.1),CYAN,0,1.7,2,base=False)
        comet(m,(231,0,86),47,NAVY,star=ORANGE,depth=2.4)
        face_lamp(m,(224,0,229),74,13,HONEY,d=4.2)
        for s in (-1,1):
            with m.at((225,100*s,56),x=90):
                grip(m,(0,0,0),42,12,ORANGE,r=3)
    for s in (-1,1):
        with m.at(z=136*s):
            m.box((206,0,0),(91,82,33),RUBBER,4,12,2)
            m.panel((205,0,119),(58,73,211),NAVY,5,15,3)
            m.panel((220,0,119),(40,67,201),ORANGE if s>0 else PEARL,4,12,2)
            with m.at((239,-19*s,156),z=-35*s):
                m.rod((-8,0,0),(11,0,0),15,RUBBER,12,b=1.8)
                m.rod((10,0,0),(19,0,0),11.8,STEEL,10)
            vent(m,(240,0,58),51,51,5,c=STEEL,depth=4)
            face_lamp(m,(240,0,193),50,13,CYAN,d=3)
            if s > 0:
                m.panel((239,0,115),(10,52,43),IVORY,2.5,7,2)
                letters(m,(245,0,115),"01",25,NAVY,depth=2.6)
            else:
                # Maintenance ladder, extended over the roof lip.
                for side in (-1,1):
                    y = side*24-14
                    m.hose([(239,y,22),(258,y,22),(265,y,25),(268,y,32),
                            (268,y,291),(266,y,298),(260,y,302),(253,y,302),
                            (231,y,296),(225,y,291),(222,y,274)],
                           3.3,ORANGE,8)
                for z in range(44,286,28):
                    m.rod((268,-39,z),(268,11,z),3,STEEL,8)


def hub():
    m = Mesh()
    foundation(m)
    waist(m)
    lantern(m)
    receiver(m)
    aerial(m)
    controls(m)
    marquee(m)
    for s in (-1,1):
        tank(m,s)
        service_columns(m,s)
    service_access(m)
    return m
