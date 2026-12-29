"""Relay 01. Automated exchange below a trussed tracking and comms station."""
import numpy as np
from mesh import Mesh, bezier, polar, rect, rgb, unit
from hardware import (IVORY, CLAY, DUST, INOX, ALLOY, STEEL, FRAME, CARBON,
                      SEAL, VOID, ORANGE, RUST, COPPER, BRONZE, GLASS, TEAL,
                      MINT, AMBER, RED, LAMP, beam, plate, fastener, lightbar,
                      vent, hazard, sunrise, grab)
from instruments import letters, keypad, scope, switch


def foundation(m):
    """Steel keel with a sealed, chamfered cabin on the four bearing pads."""
    m.box((0,0,-21),(346,342,80),CARBON,4,56,1)
    m.box((1,0,17),(387,379,21),FRAME,3.5,54,1)
    m.box((0,0,33),(369,365,21),STEEL,2,51,1)
    m.box((0,0,136),(360,356,204),CARBON,4,51,1)
    m.box((0,0,233),(406,411,22),SEAL,2.6,67,1)
    m.box((0,0,246),(413,413,12),ALLOY,1.5,62,1)
    m.box((0,0,253),(398,396,8),FRAME,1.1,58,1)
    for s in (-1,1):
        for t in (-1,1):
            m.box((152*s,148*t,-5),(89,88,48),SEAL,2.9,15,1)
            m.box((152*s,148*t,23),(87,86,17),STEEL,1.5,13,1)
            beam(m,(171*s,160*t,26),(155*s,147*t,238),19,24,FRAME,
                 up=(s,0,0),chamfer=1.45)
            m.box((168*s,157*t,55),(29,30,47),ORANGE,1.35,5,1)
            m.rod((187*s,136*t,38),(187*s,136*t,229),5,ALLOY,8)
        with m.at(z=90*s):
            for i in (-1,0,1):
                y=82*i
                plate(m,(178,y,134),(12,79,179),IVORY if i else CLAY,6,1.4)
                plate(m,(184,y,202),(4,67,26),FRAME,3,.45)
                vent(m,(186,y,202),60,19,3,c=ALLOY,depth=2.2)
                if i:
                    plate(m,(185,y,113),(4,62,85),CLAY,4,.7)
                    grab(m,(187,y,96),29,6,1.5,FRAME)
                else:
                    letters(m,(185,0,138),"01",35,CARBON)
        with m.at(z=0 if s>0 else 180):
            # Front and rear drip edges line up with the service spine.
            m.box((195,0,239),(20,270,13),IVORY,1.5,5,1)
            for j in (-1,1):
                m.box((186,j*119,134),(17,21,190),ALLOY,1.5,4,1)
                plate(m,(194,j*119,128),(7,19,98),CARBON,3,.6)
                lightbar(m,(198,j*119,128),7,65,MINT,depth=2.5)


def threshold(m):
    """Non-slip counter deck with a grounded front approach."""
    m.box((233,0,-8),(141,224,40),SEAL,2.8,27,1)
    m.box((242,0,12),(137,222,11),FRAME,1.9,22,1)
    m.box((260,0,18),(115,218,6.5),STEEL,.93,21,1)
    m.box((305.9,0,9),(28,172,16),CARBON,1.25,8,1)
    m.box((317.4,0,16.5),(5,164,3.5),ORANGE,.58)
    m.box((289,0,21),(52,167,3),SEAL,.56,6,1)
    for n in range(-9,10):
        with m.at((291,n*8,22.8),z=15):
            m.box((0,0,0),(37,4.2,1.4),ALLOY if abs(n)<8 else ORANGE,base=False)
    for s in (-1,1):
        m.box((258,s*93,24),(85,11,12),CARBON,.97)
        m.box((263,s*93,30),(62,5,2.8),MINT,.42)


def terminal(m):
    threshold(m)
    plate(m,(208,0,125),(76,224,217),FRAME,17,2.3,base=True)
    plate(m,(241,0,128),(39,207,206),IVORY,11,1.7)
    # Replaceable scanner cassette and recessed mechanical fasteners.
    plate(m,(262,0,166),(25,182,106),CARBON,7,1.7,base=True)
    plate(m,(273,0,165),(10,164,96),STEEL,6,1.35)
    plate(m,(277,0,165),(5,137,82),VOID,3,.8)
    scope(m,(280,0,165),126)
    for s in (-1,1):
        for z in (127,202):
            fastener(m,(278,75*s,z),2.05,ALLOY,washer=True)
        m.panel((278.5,75*s,165),(2,8,48),SEAL,base=False)
        if s>0:
            for i in range(4):
                m.panel((280,75,148+i*11),(1.6,5,5),MINT if i==3 else STEEL,
                        base=False)
        else:
            m.panel((279.7,-75,165),(1.3,3.8,29),ORANGE,base=False)
        # Handrails are shielded behind the front plane of the switch.
        m.box((221,s*105,131),(66,14,187),STEEL,1.45,3,1)
        plate(m,(249,104*s,131),(20,18,185),CLAY,4,1.6)
        with m.at((259,s*104,134),x=90):
            grab(m,(0,0,0),72,15,2.6,ORANGE)
        for z in (66,203):
            fastener(m,(259,104*s,z),3.2,FRAME,washer=True)
        # Covered data/power line to the cabinet below the controls.
        m.rod((259,s*82,45),(259,s*82,127),4.5,COPPER,10)
        for z in (52,83,119):
            m.rod((259,s*82,z-4),(259,s*82,z+4),6.7,FRAME,8)
    # The control shelf projects 25 cm from the display glass.
    plate(m,(275,0,96),(43,146,44),FRAME,7,2,base=True)
    plate(m,(297,0,97),(7,140,40),CLAY,5,1.1)
    plate(m,(301,0,97),(3,132,34),CARBON,4,.53)
    keypad(m,(302.5,29,99),columns=6,pitch=8.3)
    switch(m,(305.6,-43,101),8.6)
    lightbar(m,(302.6,-14,103),9,17,AMBER,depth=1.75)
    for j in range(3):
        m.panel((303,12+16*j,86),(1,13,2),ALLOY,base=False)
    # Physical drop slot with a copper shutter and a black rubber lip.
    plate(m,(259,0,52),(16,126,49),STEEL,5,1,base=True)
    plate(m,(267,0,51),(8,109,36),SEAL,4,1)
    plate(m,(271,0,51),(4,99,19),VOID,2,.6)
    m.box((274,0,58),(7,93,4),COPPER,.56)
    m.box((274,0,41),(15,103,5),FRAME,.61)
    hazard(m,(271.4,0,35.7),69,4.3,10)
    # Hood carries its light engine on the underside, out of the operator's eye.
    m.box((244,0,226),(96,219,14),FRAME,1.5,8,1)
    m.box((268,0,220),(37,165,7),SEAL,1.2,4,1)
    m.box((276,0,216.5),(13,138,2.2),LAMP,.4,2,1)
    for s in (-1,1):
        m.box((274,s*89,188),(15,5,76),FRAME,.63)
        beam(m,(239,109*s,177),(277,107*s,226),7,6,ALLOY,chamfer=.7)


def marquee(m):
    """Exchange identifier with a folded front return and four cantilever brackets."""
    for s in (-1,1):
        m.box((232,s*119,239),(105,18,16),FRAME,1.6)
        beam(m,(174,s*124,192),(260,s*124,239),10,9,ALLOY,chamfer=.8)
        beam(m,(181,s*105,254),(270,s*105,294),8,10,STEEL,chamfer=.8)
        m.box((210,s*106,262),(37,15,18),CARBON,1.2)
    plate(m,(272,0,272),(22,330,74),CARBON,9,1.8,base=True)
    plate(m,(281,0,272),(7,322,67),ALLOY,7,.96)
    plate(m,(284,0,272),(4,318,62),SEAL,5,.7)
    # Stencil silhouettes with real bridges through the counters.
    letters(m,(287,7,273),"RELAY",43.5,rgb("F8F5DC",glow=.42),
            gap=1.65,depth=1.7,side=CLAY)
    sunrise(m,(286.8,130,272),43,ORANGE,line=IVORY,depth=1.3)
    m.panel((286.8,103,272),(1.3,1.55,46),STEEL,base=False)
    plate(m,(286,-118,272),(2,62,50),ORANGE,4,.43)
    letters(m,(287.5,-116,272),"01",31,VOID,depth=.65)
    for s in (-1,1):
        for z in (249,295):
            fastener(m,(286,152*s,z),1.9,STEEL)
        m.box((270,151*s,306),(23,25,8),STEEL,.96,4,1)
        m.box((269,151*s,311),(16,15,4),AMBER,.64,3,1)
    m.box((265,0,310),(35,264,6),CLAY,.81,5,1)


def radiator(m,side):
    """Separate skids carry a heat exchanger and a nitrogen receiver bank."""
    with m.at(z=side*90):
        m.box((239,0,-3),(128,171,52),SEAL,3,21,1)
        m.box((251,0,21),(134,167,14),STEEL,1.45,16,1)
        m.box((247,0,33),(127,154,13),CARBON,1,12,1)
        for s in (-1,1):
            y=s*70
            m.box((258,y,129),(11,11,193),FRAME,1.25)
            m.box((258,y,126),(12,12,24),ORANGE,.85)
            m.box((252,y,221),(105,12,13),STEEL,1.25)
            m.box((296,y,129),(8,11,188),ALLOY,.73)
            m.rod((284,y,36),(284,y,212),3.75,COPPER,8)
            for z in (53,187):
                m.box((291,y,z),(31,13,10),FRAME,.71)
            beam(m,(207,y,34),(253,y,112),8,9,ALLOY,
                 up=(0,1,0),chamfer=.64)
        m.box((246,0,221),(127,155,11),CARBON,1.2,9,1)
        m.box((255,0,228),(112,152,8),IVORY,1.16,7,1)
        m.box((297,0,231),(26,130,4.8),ORANGE,.67,3,1)
        m.box((256,0,33),(92,136,12),STEEL,1.3,7,1)
        if side>0:
            # Slatted radiator behind a bolted rectangular frame. Tubes return
            # through the visible gap under the lower header.
            plate(m,(264,0,147),(62,118,133),FRAME,6,1.6,base=True)
            plate(m,(295,0,150),(8,118,119),IVORY,4,.85)
            vent(m,(300,0,146),102,88,12,c=ALLOY,depth=5.6)
            lightbar(m,(299,0,199),67,6,MINT,depth=1.85)
            for s in (-1,1):
                m.rod((274,s*42,77),(274,s*42,93),11,BRONZE,10)
                m.hose(bezier((274,s*42,82),(274,s*42,50),
                              (233,s*39,61),(231,s*39,34),n=11),5.55,SEAL,8)
                for z in (102,199):
                    fastener(m,(299,53*s,z),2.36,STEEL)
            m.rod((283,-51,63),(283,51,63),6.7,COPPER,8)
        else:
            # Cylinder saddles and tiedown bands. Straight-sided bottles under
            # an impact canopy keep their shutoff valves clear of the steelwork.
            for i in (-1,0,1):
                with m.at((258,41*i,0)):
                    m.spin([(0,36),(14,36),(18.5,46),(18.5,181),(16,187),
                            (8,193),(8,204),(0,204)],
                           [SEAL,STEEL,IVORY if i else CLAY,CLAY,STEEL,
                            BRONZE,CARBON],14,soft=22)
                    m.drum(11,200,209,ORANGE,10,1)
                    for z in (73,157):
                        m.drum(19.4,z-5,z+5,STEEL,14,.67)
                    m.drum(18.92,119,128,ORANGE,14)
            m.rod((258,-62,208),(258,62,208),4.2,COPPER,8)
            for z in (69,161):
                m.box((288,0,z),(18,148,11),CARBON,1)
                m.box((298,0,z),(6,139,9),ALLOY,.84)
            plate(m,(297,0,111),(11,43,82),FRAME,4,.8,base=True)
            plate(m,(304,0,112),(6,40,71),CLAY,4,.72)
            letters(m,(307.4,1,124),"02",19,CARBON)
            hazard(m,(307.5,0,93),31,7,4)
        # Face plates on both ends of the skid identify the shutoff and service port.
        for j in (-1,1):
            with m.at((248,76*j,0),z=j*90):
                plate(m,(5,0,141),(14,83,144),IVORY,8,1.3,base=True)
                plate(m,(11,0,123),(7,63,80),FRAME,5,1.02)
                vent(m,(15,0,106),50,29,4,c=ALLOY,depth=3.4)
                m.panel((12.6,0,190),(2.7,75,17),ORANGE,base=False)
                for q in (-1,1):
                    m.rod((13,q*17,143),(23,q*17,143),10,CARBON,10)
                    m.rod((22,q*17,143),(28,q*17,143),7.6,COPPER,10)
                # A clear service loop returns into the pressure-frame bulkhead.
                m.hose(bezier((26,17,143),(85,23,150),(66,j*58,78),
                              (82,j*77,88),n=12),4.2,SEAL,8)
                m.rod((81,j*72,88),(81,j*101,88),7.1,STEEL,8)
                m.hose(bezier((26,-17,143),(51,-17,151),(61,j*30,206),
                              (85,j*72,187),n=13),3.5,BRONZE,8)
                m.rod((82,j*62,189),(89,j*85,184),6.3,CARBON,8)
        # Raised crash guards set the fixed 644 cm width at a serviceable height.
        for j in (-1,1):
            m.box((312,j*58,128),(9,7,178),FRAME,.87)
            for z in (44,211):
                m.box((307,j*58,z),(22,11,12),STEEL,.72)
                fastener(m,(318,j*58,z),2.6)
        for z in (54,200):
            m.box((315,0,z),(14,126,8),STEEL,.83)
            m.box((321,0,z),(1.8,58,4),RUST if z==54 else CLAY,base=False)


def access(m):
    """A dogged pressure door with a separate emergency ladder."""
    with m.at(z=180):
        m.box((218,0,0),(124,214,28),CARBON,2.7,18,1)
        m.box((226,0,15),(103,201,9),STEEL,1.45,15,1)
        for n in range(-6,7):
            m.box((252,n*12,20),(31,5,1.9),ALLOY if abs(n)<5 else ORANGE,
                  .22,base=False)
        plate(m,(194,0,125),(43,190,217),FRAME,17,2.3,base=True)
        plate(m,(214,0,125),(21,178,209),CLAY,15,1.8)
        plate(m,(224,0,124),(9,158,198),SEAL,13,1.35)
        plate(m,(228,0,124),(11,141,185),IVORY,12,1.5)
        for s in (-1,1):
            m.panel((234,58*s,124),(3,7,140),CLAY,base=False)
            for z in (65,179):
                plate(m,(234,68*s,z),(14,43,17),STEEL,3,.7,base=True)
                m.rod((241,69*s,z-18),(241,69*s,z+18),6.4,FRAME,10,b=.85)
                fastener(m,(241,s*54,z),2.65)
        plate(m,(235,0,174),(7,77,37),CARBON,7,1)
        plate(m,(239,0,174),(4,65,26),GLASS,5,.62)
        m.panel((241.25,0,169),(0,61,1.33),TEAL,base=False)
        with m.at((235,0,111),y=90):
            m.drum(21,-3,8,FRAME,16,1.5)
            m.drum(10,7,24,STEEL,10,.75)
            m.ring(24,4.6,18,23,ORANGE,22,b=.83)
            for a in range(0,360,120):
                m.rod((0,0,21),polar(22,a,21),2.3,ORANGE,6)
            m.drum(6.5,22,26,INOX,8)
        hazard(m,(234,0,54),71,7,9)
        lightbar(m,(225,0,221),72,7,MINT,depth=2.4)
        # The last section wraps over the observation deck. Standoffs are
        # fixed to the lower chassis and the rear corners of the truss.
        m.box((215,-147,-6),(77,77,28),SEAL,1.5,10,1)
        m.box((215,-147,11),(75,74,10),STEEL,1.13,9,1)
        m.box((231,-147,17),(38,61,4),FRAME,.72,4,1)
        for k in range(-2,3):
            m.box((230,-147+8*k,19.5),(32,4,1.58),ALLOY,base=False)
        m.box((177,-147,394),(93,70,14),FRAME,1.3,6,1)
        m.box((174,-147,402),(88,69,4),ALLOY,.54,4,1)
        beam(m,(144,-163,348),(210,-163,390),7,9,STEEL,
             up=(0,1,0),chamfer=.64)
        m.rod((209,-179,399),(209,-179,489),2.11,STEEL,7)
        for z in (443,489):
            m.rod((119,-165,z),(209,-179,z),2.01,ORANGE if z==489 else STEEL,7)
        for y in (-172,-123):
            m.box((226,y,23),(12,11,18),FRAME,.94)
            for z in (38,162,232,388):
                m.box((196,y,z),(68,7,8),FRAME,.75)
            m.hose([(226,y,20),(226,y,416),(221,y,427),(208,y,431),
                    (181,y,430),(174,y,421),(174,y,394)],2.35,ORANGE,7)
        for z in range(45,404,27):
            m.rod((226,-173,z),(226,-122,z),2.1,ALLOY,7,caps=False)


def truss(m):
    """Lattice transfer frame, insulated cable core and clipped-corner catwalk."""
    m.box((-12,0,327),(124,110,156),CARBON,2.3,17,1)
    for angle in (0,90,180,270):
        with m.at((-12,0,0),z=angle):
            plate(m,(59,0,321),(12,88,110),STEEL,4,1,base=True)
            vent(m,(65,0,340),68,55,7,c=ALLOY,depth=3.7)
            m.box((66,0,286),(6,74,12),ORANGE,.84)
            for j in (-1,1):
                m.rod((67,j*40,251),(67,j*40,392),3.65,COPPER,8)
            # A perimeter truss pitches inward with the upper deck.
            for j in (-1,1):
                beam(m,(134,j*120,253),(114,0,383),9.5,11,ALLOY,up=(1,0,0),
                     chamfer=.75)
                m.box((132,j*119,260),(31,29,16),STEEL,1.2)
            beam(m,(134,122,255),(114,108,389),15,16,FRAME,
                 up=(1,0,0),chamfer=1.14)
            beam(m,(132,119,254),(132,-119,254),11,14,CARBON,chamfer=.78)
            m.box((127,0,383),(96,19,14),FRAME,1.15)
            beam(m,(121,0,350),(171,0,390),7.5,10,FRAME,chamfer=.75)
            m.box((116,0,376),(17,29,18),ORANGE,1.4)
            # Scaled rails with a kick plate, intermediate rail and capped posts.
            m.box((166,0,398),(9,242,10),STEEL,.8)
            for z in (443,489):
                m.rod((165,-119,z),(165,119,z),1.65 if z==443 else 2.15,
                      STEEL if z==443 else ORANGE,7)
                if angle!=90:  # Service access replaces this rail segment.
                    m.rod((165,119,z),(119,165,z),1.65 if z==443 else 2.15,
                          STEEL if z==443 else ORANGE,7)
            for y in (-119,0,119):
                m.rod((165,y,396),(165,y,490),2.11,STEEL,7)
                m.rod((165,y,398),(165,y,412),3.35,CARBON,7)
            m.box((163,0,389),(13,233,9),CLAY,.75)
            for y in (-93,93):
                lightbar(m,(170,y,389),35,6,MINT,depth=1.65)
    m.box((-12,0,391),(340,340,14),CARBON,1.45,48,1)
    m.box((-12,0,399),(329,329,6),ALLOY,.8,46,1)
    m.box((-12,0,405),(274,274,9),SEAL,1.3,40,1)
    # A bundled riser joins the ground-side thermal plant to the deck. The
    # access side remains open. Each pipe enters a common split-clamp support.
    for j in range(3):
        with m.at((-87,-83-10*j,0)):
            m.hose([(34,0,254),(34,0,281+j*9),(25,0,290+j*9),
                    (9,0,290+j*9),(0,0,299+j*9),(0,0,388)],3.1,
                   COPPER if j!=1 else ALLOY,8)
    for x,z in ((-53,273),(-87,334),(-87,371)):
        m.box((x,-93,z),(13,36,8),FRAME,.7)
        m.box((x,-70,z),(9,22,9),STEEL,.73)


def cabin(m):
    """An octagonal instrument room with visor glazing and narrow thermal mullions."""
    with m.at((-12,0,0)):
        m.box((0,0,460),(211,211,109),SEAL,1.9,50,1)
        m.box((0,0,417),(237,237,22),IVORY,1.45,55,1)
        m.box((0,0,511),(268,268,18),FRAME,1.5,61,1)
        m.box((0,0,522),(282,282,12),IVORY,1.3,68,1)
        m.box((0,0,530),(258,258,9),CLAY,1.4,65,1)
        m.box((0,0,536),(220,220,9),STEEL,1.08,53,1)
        # Each pane tilts outwards towards the projecting roof. The faint
        # horizon band is in the actual vertex stream, visible without textures.
        lower,upper = rect(224,224,52,1),rect(253,253,59,1)
        blue = rgb("243E49",.2)
        ice = rgb("4A626D",.19)
        black = rgb("12242F",.21)
        for i in range(8):
            j=(i+1)%8
            a=np.r_[lower[i],425]
            b=np.r_[lower[j],425]
            c=np.r_[upper[j],506]
            d=np.r_[upper[i],506]
            n = unit(np.cross(b-a,d-a))
            def row(t):
                return a+t*(d-a),b+t*(c-b)
            stops = [(0,black),(.33,blue),(.365,ice),(.395,blue),(.69,blue),(1,black)]
            for (t0,col),(t1,nextcol) in zip(stops,stops[1:]):
                a0,b0=row(t0)
                a1,b1=row(t1)
                m.add([a0,b0,b1,a1],n,[col,col,nextcol,nextcol],[(0,1,2),(0,2,3)])
            beam(m,a+n,d+n,6.75,7.4,CLAY,up=n,chamfer=.58)
            if np.linalg.norm(b-a)>94:
                beam(m,(a+b)*.5+n,(c+d)*.5+n,4.25,5,STEEL,up=n,chamfer=.4)
        for a in (0,90,180,270):
            with m.at(z=a):
                m.box((133,0,518),(13,130,8),CARBON,1)
                m.box((139,0,518),(4,86,5),ORANGE,.68)
                for s in (-1,1):
                    fastener(m,(139.5,s*55,518),1.7)
                m.box((108,0,536),(21,110,9),CLAY,1.21)
                for y in (-35,35):
                    m.box((108,y,543),(23,19,7),FRAME,.7)
        # Service ladder transfer deck and a compact heat dump at the rear.
        m.box((-117,0,540),(64,105,21),FRAME,1,5,1)
        for j in range(-5,6):
            m.box((-117,j*8,553),(52,3.5,9),ALLOY,.55)


def receiver(m):
    """Azimuth bearing, fork drive and a 314 cm segmented parabolic reflector."""
    with m.at((-12,0,0),z=24):
        m.drum(84,535,552,CARBON,24,1.7)
        m.drum(70,548,567,ALLOY,24,1.2)
        m.drum(72,560,570,BRONZE,24,.8)
        m.drum(63,568,581,FRAME,20,1.25)
        for i in range(12):
            with m.at(polar(76,30*i,552)):
                m.drum(3.8,-1,3.5,INOX,6)
        m.box((0,0,586),(102,125,20),FRAME,2.4,10,1)
        for j in (-1,1):
            for x in (-35,35):
                beam(m,(x,j*48,586),(0,j*35,677),12,14,CLAY,
                     up=(0,1,0),chamfer=1.2)
            m.rod((0,j*26,676),(0,j*48,676),23,CARBON,16,b=1.6)
            m.rod((0,j*44,676),(0,j*51,676),18,ORANGE,16,b=.9)
            m.rod((0,j*49,676),(0,j*53,676),12,STEEL,10)
            m.rod((0,j*52,676),(0,j*55,676),6,INOX,8)
            m.hose(bezier((-29,j*41,589),(-96,j*62,617),
                          (-36,j*45,665),(0,j*32,669),n=14),3.35,SEAL,8)
            m.rod((-24,j*41,586),(-41,j*45,595),5.3,COPPER,8)
        m.rod((0,-34,676),(0,34,676),17,STEEL,14)
        m.rod((39,0,583),(80,0,650),6.4,ALLOY,10)
        m.rod((39,0,583),(62,0,621),9.4,FRAME,10)
        m.rod((59,0,616),(64,0,624),10.1,ORANGE,10)
        m.rod((80,-11,650),(80,11,650),7.5,ALLOY,10)
        # Elevation is baked once. The hub is a passive prop in both runtimes.
        with m.at((0,0,676),y=48):
            m.drum(25,-5,34,STEEL,18,1.5,top=36)
            m.drum(52,28,38,CARBON,24,1.4)
            m.drum(47,36,45,CLAY,24,1.2)
            # z = r² / 4f, f = 130 cm. The feed aperture faces the dish pole.
            radii = (0,31,62,93,124,155)
            def z(r):
                return 47 + r*r/520
            top = [(r,z(r)) for r in radii]
            bottom = [(r,z(r)-4.25) for r in radii]
            m.spin(bottom+top[::-1],
                   [FRAME]*5+[STEEL]+[IVORY]*5,64,soft=50)
            # Radial stringers under each seam and a small clip at the rim.
            for i in range(16):
                with m.at(z=i*22.5):
                    for a,b in zip(radii[1:],radii[2:]):
                        beam(m,(a,0,z(a)-7),(b,0,z(b)-7),3.5,9.2,
                             ALLOY,up=(0,0,1))
                        beam(m,(a,0,z(a)+.28),(b,0,z(b)+.28),.91,.8,
                             DUST,up=(0,0,1))
                    m.box((154,0,z(155)-3),(9,11,13),STEEL,.65)
                    if not i%4:
                        m.box((153,0,z(155)+3),(13,17,7),ORANGE,.75)
                    if i%4==2:
                        beam(m,(35,0,29),(114,0,z(114)-9),6.1,6.1,STEEL,
                             chamfer=.62)
            for r in (73,126):
                m.ring(r,3,z(r)-10,z(r)-3,STEEL,48)
            m.spin([(150,87.5),(157,88.5),(157,94),(154,96),(151,96)],
                   [CARBON,ALLOY,CLAY,CLAY],64,soft=22)
            for angle in (0,90,180,270):
                m.spin([(157.1,89),(157.1,93.8)],ORANGE,4,
                       arc=(angle-12,angle+12),caps=False)
            m.drum(30,45,53,STEEL,24,.8)
            m.drum(23,51,57,SEAL,24,.76)
            m.drum(19,55,59,BRONZE,20,.67)
            for angle in (30,150,270):
                with m.at(z=angle):
                    beam(m,(139,0,z(139)-1),(10,0,186),3.6,4.9,FRAME,
                         up=(0,1,0),chamfer=.51)
                    m.box((138,0,z(139)+1),(17,12,7.5),STEEL,.94)
                    m.rod((140,0,z(139)),(126,0,z(139)+11),3.65,COPPER,8)
            m.drum(14,170,181,COPPER,14,1,top=8)
            m.drum(10,179,195,CARBON,14,1.05)
            m.drum(11.5,188,196,ORANGE,14,.53)
            m.drum(6,194,200,ALLOY,12,.53)


def mast(m):
    """Independent coaxial whip with two stacked directional antennas."""
    with m.at((-94,-174,0)):
        m.box((0,5,397),(64,50,21),FRAME,1.3,9,1)
        m.drum(19,405,425,STEEL,16,1.33)
        m.drum(13,423,572,CARBON,12)
        m.spin([(0,535),(14,535),(14,563),(14,574),(0,574)],
               [STEEL,IVORY,ORANGE,FRAME],12)
        m.drum(7.4,570,762,ALLOY,10)
        m.drum(8,675,693,ORANGE,10)
        m.drum(8,742,767,FRAME,10)
        m.drum(4.65,756,886,IVORY,10)
        m.drum(5.1,853,877,ORANGE,10)
        m.drum(2.17,884,946,STEEL,8)
        m.drum(4.2,941,951,RED,10)
        m.drum(3.3,949,956,FRAME,8)
        for z,angle,size in ((704,32,62),(815,-42,44)):
            with m.at((0,0,z),z=angle):
                beam(m,(-20,0,0),(size,0,0),5,5,FRAME,chamfer=.59)
                for j in range(4):
                    x=(.23+.22*j)*size
                    h=(.67-j*.101)*size
                    m.rod((x,-h,3.5),(x,h,3.5),1.51,ALLOY,6)
                    m.box((x,0,2),(4.6,5.5,6),SEAL)
        m.rod((-15,0,409),(-15,0,703),2.13,COPPER,7)
        for z in (432,551,619,688):
            m.box((-8,0,z),(23,10,6),STEEL,.55)
        for j in (-1,1):
            beam(m,(0,0,567),(j*53,56,405),6,6,STEEL,chamfer=.56)


def hub():
    m=Mesh()
    foundation(m)
    terminal(m)
    marquee(m)
    for s in (-1,1):
        radiator(m,s)
    access(m)
    truss(m)
    cabin(m)
    receiver(m)
    mast(m)
    return m
