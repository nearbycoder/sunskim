"""Open portal truss. The centreline of the road is X at Y = 0."""
from mesh import Mesh, bezier
from hardware import (IVORY, CHALK, CLAY, ALLOY, INOX, STEEL, FRAME, CARBON, SEAL,
                      COPPER, ORANGE, RUST, MINT, LAMP, AMBER, beam, plate, fastener,
                      vent, hazard, lightbar, arrow, sunrise)


def splice(m, x, y, z, width, height, c, bolt=True):
    """Web splice plate, seen from the approaching vehicle."""
    plate(m,(x,y,z),(4,width,height),c,3.5,.56,base=True)
    if bolt:
        for k in (-1,1):
            fastener(m,(x+2,y+k*width*.32,z),2.2,INOX)


def overhead(m):
    # Through truss with a narrow maintenance walk and longitudinal cable tray.
    # There is no solid sign behind the Warren webs.
    for s in (-1,1):
        x = s*38
        m.box((x,0,500),(14,924,16),CARBON,1.5)
        m.box((x,0,590),(12,1022,13),STEEL,1.1)
        m.box((s*44,0,589),(4.5,1014,10),IVORY,.8)
        m.box((s*45,0,495),(4,915,3.5),ALLOY,.55)
        m.rod((s*24,-458,504),(s*24,458,504),3.2,COPPER,8)
        for i in range(-6,6):
            ya,yb = i*74,(i+1)*74
            za,zb = (588,503) if i%2 else (503,588)
            beam(m,(x,ya,za),(x,yb,zb),8.3,10,CLAY if i%3 else ALLOY,
                 up=(1,0,0),chamfer=.8)
        for i in range(-6,7):
            y = i*74
            if s>0:
                m.box((0,y,500 if not i%2 else 590),(75,7,7),FRAME)
            # Flush gussets where forces transfer to the upper/lower chord.
            with m.at(z=0 if s>0 else 180):
                splice(m,45,y,582 if i%2 else 511,29,23,FRAME,abs(i) in (3,5))
        for i in (-4,-2,2,4):
            with m.at(z=0 if s>0 else 180):
                lightbar(m,(45.5,74*i,501),91,10.8,MINT,depth=3.9)
        beam(m,(x,-453,590),(x,-453,498),11,12,FRAME,chamfer=1.1)
        beam(m,(x,453,590),(x,453,498),11,12,FRAME,chamfer=1.1)
    # Horizontal wind bracing between flanges. Conduit is clamped every bay.
    for j in range(-3,3):
        y = j*148
        beam(m,(-38,y,589),(38,y+148,589),6,6,FRAME)
        m.box((0,y+74,499),(70,7,9),STEEL)
        m.box((0,y+74,493),(54,21,8),SEAL,1.1,3,1)
        m.box((0,y+74,488),(42,11,3),LAMP,.5)
    # Traffic transponder. A modest painted insignia sits between lane lamps.
    m.box((0,0,548),(74,132,106),CARBON,2.5,9,1)
    m.box((0,0,606),(70,123,10),STEEL,1.4,8,1)
    for s in (-1,1):
        with m.at(z=0 if s>0 else 180):
            plate(m,(43,0,554),(23,198,89),SEAL,12,2.2,base=True)
            plate(m,(54,0,554),(10,192,83),IVORY,10,1.2)
            plate(m,(58,0,554),(8,82,81),CARBON,6,1)
            sunrise(m,(62.7,0,559),58,ORANGE,line=CHALK,depth=1.2)
            lightbar(m,(62,0,530),35,5.6,MINT,depth=1.6)
            for j in (-1,1):
                plate(m,(59,j*66,554),(4,40,61),FRAME,5,.75)
                plate(m,(61,j*66,554),(2,34,53),SEAL,4,.28)
                arrow(m,(62.6,j*66,553),38,24,MINT,angle=-90,thickness=.85)
                for z in (522,586):
                    fastener(m,(59,j*84,z),2.1,STEEL)
                plate(m,(44,j*187,588),(8,135,18),ORANGE,3,.75,base=True)
                m.panel((49,j*186,588),(3,43,17),IVORY,base=False)
            m.box((32,0,602),(67,165,6),FRAME,.8,6,1)
    # Dual whip aerials and a short amber obstruction strobe.
    for j in (-1,1):
        with m.at((0,46*j,606)):
            m.drum(7,0,10,FRAME,8)
            m.drum(2.4,9,39,INOX,6)
    m.drum(12,606,618,ORANGE,12,1.5)
    m.drum(8,617,632,FRAME,8)
    m.drum(6.4,631,647,AMBER,12,.55)
    m.drum(7.8,646,653.1,CARBON,10,.8)


def footing(m):
    # The anchor and all telescoping stages stay centred at (0, 610).
    with m.at((0,610,0)):
        m.box((0,0,-111),(132,128,110),FRAME,3.5,17,1)
        m.box((0,0,-116),(143,139,13),SEAL,1.9,16,1)
        m.box((0,0,-74),(154,152,58),STEEL,2.5,18,1)
        m.box((0,0,-92),(156,154,9),RUST,1,18,1)
        m.box((0,0,-38),(183,171,53),CARBON,3,18,1)
        m.box((0,0,-6),(235,220,51),SEAL,3.2,36,1)
        m.box((0,0,19),(231,216,16),STEEL,2.3,33,1)
        m.box((0,0,29),(198,194,10),FRAME,1.8,26,1)
        for j in (-1,1):
            for k in (-1,1):
                with m.at((j*102,k*56,27)):
                    m.drum(8,-1,2,CARBON,8)
                    m.drum(5.3,1,6,INOX,6,.45)
            with m.at(z=0 if j>0 else 180):
                lightbar(m,(116.17,0,14),77,10.4,MINT,depth=3)
                # Jack anchor. The cheeks frame a compact service door.
                m.box((62,1,48),(46,143,33),CARBON,2.5,9,1)
                plate(m,(89,0,46),(11,128,25),CLAY,4,.9)
                hazard(m,(95.2,0,47),94,14,8)


def leg(m):
    """One leg on +Y. Rotate the whole support for the opposite road side."""
    footing(m)
    for j in (-1,1):
        # From the base seats, two independent load paths meet the truss.
        x = j*45
        beam(m,(x,542,36),(x,542,347),19,18,FRAME,up=(1,0,0),chamfer=1.3)
        beam(m,(x,679,35),(x,622,367),19,19,STEEL,up=(1,0,0),chamfer=1.3)
        beam(m,(x,542,324),(x,372,500),13,15,IVORY,up=(1,0,0),chamfer=1)
        beam(m,(x,620,353),(j*38,495,590),15,14,STEEL,up=(1,0,0),chamfer=1)
        beam(m,(x,542,329),(x,622,362),10,14,FRAME,up=(1,0,0),chamfer=.8)
        beam(m,(x,542,333),(j*38,453,500),9,11,ALLOY,up=(1,0,0),chamfer=.7)
        beam(m,(j*38,460,501),(x,620,357),9,11,CLAY,up=(1,0,0),chamfer=.7)
        beam(m,(j*38,455,500),(j*38,565,470),8,12,CARBON,up=(1,0,0))
        # A tapered lattice remains open all the way down the column.
        nodes = [(543,66),(661,142),(542,214),(636,292),(542,335)]
        for a,b in zip(nodes,nodes[1:]):
            beam(m,(x,*a),(x,*b),9,12,ALLOY,up=(1,0,0),chamfer=.7)
        with m.at(z=0 if j>0 else 180):
            # Replaceable impact rail, split into sections for field repair.
            plate(m,(55,542*j,188),(12,28,284),CARBON,5,1,base=True)
            for z,h,c in [(102,87,ORANGE),(212,117,IVORY),(303,50,IVORY)]:
                plate(m,(62,542*j,z),(7,24,h),c,3,.9)
            lightbar(m,(66,542*j,234),9,139,MINT,depth=3)
            for y,z in ((661,142),(638,289)):
                splice(m,56,j*y,z,30,32,FRAME)
            plate(m,(54,j*585,345),(13,113,49),ORANGE,9,1.4,base=True)
            plate(m,(61,j*585,345),(5,82,32),CARBON,6,.7)
            lightbar(m,(64,j*585,347),54,9,LAMP,depth=2.4)
            # Reflective material at each direction change in the knee.
            with m.at((52,j*413,459),x=-j*46):
                plate(m,(0,0,0),(9,85,22),ORANGE,3,.9,base=True)
                for q in (-1,1):
                    fastener(m,(5,27*q,0),2.5)
            with m.at((46,j*531,527),x=-j*62):
                plate(m,(1,0,0),(11,131,21),IVORY,4,.95,base=True)
                hazard(m,(7.2,0,0),93,11,8)
            m.rod((35,j*571,69),(35,j*571,322),3.7,COPPER,8)
            for z in (98,221,320):
                m.box((34,j*560,z),(15,36,9),FRAME,.7)
    # Inner traffic scanner, clear of the 10 m swept vehicle prism.
    for z in (104,215,329):
        m.box((0,541,z),(105,18,13),FRAME,1)
    for z in (95,268):
        beam(m,(-44,542,z),(44,542,z+56),8,10,STEEL,up=(0,1,0))
    with m.at((0,534,0),z=-90):
        plate(m,(3,0,191),(18,74,220),CARBON,9,1.6,base=True)
        for z in (119,188,257):
            plate(m,(12,0,z),(6,64,53),CLAY,5,.7)
            lightbar(m,(15,0,z),10,44,MINT,depth=2.1)
        for k in (-1,1):
            beam(m,(18,k*34,83),(18,k*34,300),5.5,6,ORANGE,chamfer=.5)
            for z in (99,188,289):
                m.box((13,k*34,z),(14,9,8),STEEL,.75)
    # Outboard variable-frequency drive and protected service loop.
    with m.at((0,654,0),z=90):
        with m.at((0,0,198),y=-9.7):
            plate(m,(0,0,0),(34,93,227),FRAME,9,1.8,base=True)
            plate(m,(16,0,3),(16,85,200),IVORY,7,1.6)
            plate(m,(23,0,38),(6,74,114),STEEL,4,1.2)
            vent(m,(26,0,39),65,92,9,c=ALLOY,depth=4.3)
            lightbar(m,(25,0,-30),48,8,AMBER,depth=2)
            for j in (-1,1):
                m.rod((18,23*j,-68),(41,23*j,-68),10,CARBON,10)
                m.rod((37,23*j,-68),(46,23*j,-68),7.5,COPPER,10)
            m.hose(bezier((42,-23,-68),(100,-23,-72),(100,23,-72),
                          (42,23,-68),n=14),4.9,SEAL,8)
    # Cantilever, obstruction light and cable-end tensioner at the top of the leg.
    m.box((0,639,339),(99,126,17),FRAME,1.5,12,1)
    m.box((0,664,350),(102,86,8),ALLOY,1.25,9,1)
    for x in (-35,35):
        beam(m,(x,634,281),(x,693,340),9,8,STEEL,chamfer=1)
    with m.at((0,667,0)):
        m.drum(14,352,362,SEAL,10,.9)
        m.drum(9,359,404,ALLOY,10,.8)
        m.drum(9.6,377,389,ORANGE,10)
        m.drum(12,401,421,FRAME,10,.8)
        m.drum(7.8,420,448,AMBER,12,.85)
        m.drum(11,446,452,CARBON,10,.8)
        m.rod((0,0,382),(0,82,382),3.5,STEEL,8)
        m.box((0,76,383),(18,25,16),FRAME,1)
        m.box((0,78,391),(21,23,5),IVORY,.8)
        m.rod((0,84,382),(0,89.715,382),5.2,ORANGE,8)
        beam(m,(0,18,355),(0,52,382),5,5,STEEL)


def gate():
    m=Mesh()
    overhead(m)
    for angle in (0,180):
        with m.at(z=angle):
            leg(m)
    return m
