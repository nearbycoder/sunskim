"""Fitted pressure garment, chest harness and modular EVA life-support pack."""
from fittings import *


CHEST = np.array([
    [119.,  10.9,14.4,  .04,0.],
    [122.,  11.9,15.4,  .14,0.],
    [126.,  12.3,16.6,  .26,0.],
    [130.,  12.7,17.2,  .38,0.],
    [135.,  13.6,18.1,  .29,0.],
    [140.,  13.5,18.9,  .12,0.],
    [143.,  13.2,19.1, 0.,0.],
    [147.,  12.2,18.5, -.51,0.],
    [150.,  10.1,16.4, -.75,0.],
    [151.6,  8.1,13.3, -.78,0.]
])


def chest_at(y, h, depth=0.):
    y,h = np.broadcast_arrays(y,h)
    rx,ry,ox = (np.interp(h,CHEST[:,0],v) for v in CHEST.T[1:4])
    x = rx*np.maximum(.01,1-abs(y/ry)**2.55)**(1/2.55)+ox+depth
    return np.stack((x,y,h),axis=-1)


def pressure_suit(m):
    # Separately shaped groin, ribbed waist and insulated upper chest.
    m.loft([(85.2,4.2,6.7,-1.,0),(87.,8.1,13.3,-1.,0),
            (90.,10.63,16.78,-.85,0),(94.,11.52,17.64,-.67,0),
            (97.5,11.48,17.38,-.3,0),(102.,10.67,16.36,-.33,0),
            (107.,10.36,15.39,-.2,0)],WEAVE,32,2.4)
    with m.at((10.55,0,94.5),(.99,0,-.14),Y):
        panel(m,O,(4.34,8.72,.82),KHAKI,(1.34,1.34,.53,.53),.2)
        rule(m,1.2,.53,.49,.22,6.32,CLOTH)
    textile(m,[(102,10.55,15.9,0,0),(107,10.86,15.43,-.12,0),
               (111,10.65,15.02,-.29,0),(116,10.97,15.16,-.08,0),
               (122,11.64,16.19,0,0),(126,12.19,16.9,.2,0)],
            CLOTH,folds=5,depth=.55,n=32,power=2.53)
    for s in [-1,1]:
        # Elastic panel and bias binding either side of the midline.
        with m.at((10.48,4.3*s,113.5),(.98,.12*s,-.042),Y):
            panel(m,O,(3.16,17.7,.75),STRAP,.82,.19)
            rule(m,-s*.88,0,.45,.24,15.77,KHAKI)
        for j in range(2):
            with m.at((8.77,10.7*s,110.63+j*6.),(.8,.57*s,-.1),Y):
                with m.at(matrix=rot(Z,18*s)):
                    panel(m,O,(8.7,3.85,1.46),MID,.92,.26)
                    panel(m,(0,.41,.62),(7.2,2.86,.68),STRAP,.62,.17)
    m.loft(CHEST,CERAMIC,32,2.55)
    # Fixed sleeve bearings sink into each arm at full extension.
    for s in [-1,1]:
        m.disc((0,s*17.77,141.2),s*Y,(8.45,8.64),5.35,RUBBER,1.41,20,u=X,power=2.2)
        m.disc((0,s*18.58,141.2),s*Y,(8.62,8.69),1.22,STEEL,.29,20,u=X,power=2.2)


def breastplate(m):
    # A sloping laminated breastplate. The top curves away from the neck
    # bearing and the lower edge rises outward to clear the waist hoses.
    s=np.linspace(-1,1,29)
    rows=[]
    for t,depth in [(0.,-.58),(.014,.69),(.042,1.02),(.15,1.18),(.3,1.27),
                    (.52,1.16),(.68,1.1),(.83,.98),(.94,.89),(.987,.68),(1.,-.22)]:
        y=s*(13.97+1.05*np.sin(t*pi))
        h=121.26+4.35*s*s+t*(25.79-1.88*s*s)
        rows.append(chest_at(y,h,depth-.46*s**4))
    m.surface(rows,[RUBBER,STEEL]+[CREAM]*8+[CERAMIC],wrap=False)
    for offset,thick,c in [(1.35,.64,ORANGE),(2.23,.26,BRONZE)]:
        y=s*13.78
        path=[]
        for z in [0,thick]:
            h=121.26+4.35*s*s+offset+z
            path.append(chest_at(y,h,1.38-.44*s**4))
        m.surface(path,c,wrap=False)
    # Left breast carries the sunrise registration over a cut service door.
    with m.at((14.61,-4.89,137.55),(.997,-.124,.021),Y):
        panel(m,O,(10.82,12.34,1.66),NAVY,(2.63,1.29,1.24,2.1),.32)
        panel(m,(0,.04,.88),(10.02,11.67,.68),CREAM,(2.36,1.04,1.02,1.9),.15)
        badge(m,(0,-.92,1.28),Z,8.64,ORANGE,NAVY)
        rule(m,0,-4.39,1.32,5.62,.29,TEAL)
        for x,y in [(-3.51,3.94),(3.54,-4.58)]:stud(m,(x,y,1.33),Z,.28,MID)
    # Slightly upturned medical gauge with glove-operated pull clip.
    with m.at((14.92,4.71,136.72),(.952,.175,.239),Y):
        panel(m,O,(8.71,11.75,2.33),BLACK,(1.36,2.12,1.18,1.33),.35,through=True)
        panel(m,(0,.14,1.13),(7.91,10.9,.96),STEEL,(.85,1.71,.79,.84),.26)
        panel(m,(0,1.34,1.64),(7.1,6.93,.46),NAVY,.86,.11)
        serial(m,"01",(1.18,2.28,1.97),2.9,WHITE)
        rule(m,-1.92,3.45,1.97,1.59,.35,MINT)
        for k in range(3):rule(m,-1.92,2.47-.64*k,1.97,1.59,.29,TEAL)
        for j in range(6):
            rule(m,2.35-.94*j,-.87,1.97,.58,.84,MINT if j<5 else STEEL,.27)
        panel(m,(.03,-3.47,1.57),(5.82,2.13,.62),BLACK,.46,.14)
        panel(m,(-.16,-3.37,2.11),(3.19,1.36,.74),ORANGE,.32,.14)
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            # Broad textile load webbing follows the curve over the shoulder.
            path=np.array([(10.3,12.5,125.4),(11.75,12.75,128.55),
                    (11.95,13.32,133.79),(12.35,13.51,138.74),(11.84,13.86,143.23),
                    (10.41,14.13,146.5),(7.15,14.34,149.16),(3.92,14.43,150.33),
                    (.32,14.28,150.65),(-3.91,14.07,150.16),(-7.52,13.74,148.73),
                    (-11.14,13.47,146.34),(-14.88,12.54,141.8)])
            sweep(m,path,1.94,.73,NAVY,u=Y,n=10)
            tape=path.copy()
            tape[:5,0]+=.72
            tape[5:9]+=np.array([[.68,0,.36],[.39,0,.62],[.21,0,.69],[0,0,.73]])
            tape[9:]+=np.array([[-.18,0,.69],[-.49,0,.6],[-.68,0,.34],[-.72,0,0]])
            sweep(m,tape,1.49,.19,ORANGE if side>0 else STRAP,u=Y)
            with m.at((12.42,13.44,138.8),(.92,.37,.07),Y):
                panel(m,O,(5.83,7.41,2.03),MID,1.02,.33)
                panel(m,(0,0,.94),(4.87,6.37,.69),ALLOY,.64,.15)
                panel(m,(0,.07,1.35),(3.79,4.87,.58),NAVY,.45,.09)
                panel(m,(0,0,1.72),(4.54,1.64,.68),CERAMIC,.35,.13)
                rule(m,.78,.01,2.13,1.45,.65,ORANGE)
            with m.at((11.46,13.04,128.61),(.87,.45,-.16),Y):
                panel(m,O,(5.62,3.29,1.7),STEEL,.94,.28)
                rule(m,0,.02,.93,3.05,.74,SEAL)


def neck(m):
    # Low stack of pressure seal, cam ring, bearing and flexible cowl.
    m.disc((1.,0,149.94),Z,(13.23,13.74),3.38,SEAL,.82,32,power=2.22)
    m.disc((1.,0,150.29),Z,(13.61,14.13),1.08,ALLOY,.27,32,power=2.22)
    m.disc((1.,0,151.37),Z,(13.33,13.88),1.53,NAVY,.46,32,power=2.22)
    m.disc((1.,0,151.68),Z,(13.45,14.01),.45,ORANGE,.11,32,power=2.22)
    m.disc((1.,0,152.46),Z,(12.88,13.34),.95,STEEL,.25,32,power=2.22)
    m.loft([(152.36,12.49,12.08,1.,0),(153.41,12.24,11.89,1.,0),
            (154.15,10.96,10.81,1.,0),(156.5,10.51,10.21,1.41,0),
            (158.65,10.61,10.32,1.76,0)],RUBBER,32,2.16)
    for i in [-1,1]:
        with m.at((13.62,5.21*i,150.85),(.921,.35*i,.08),Y):
            panel(m,O,(4.21,4.94,1.4),NAVY,.74,.19)
            panel(m,(0,.12,.79),(3.61,3.63,.87),CREAM,.53,.21)
            stud(m,(0,.12,1.34),Z,.64,STEEL,slot=True)


def belt(m):
    m.disc((-.28,0,102.53),Z,(11.88,17.32),6.58,NAVY,.98,32,power=2.58)
    m.disc((-.23,0,102.56),Z,(12.06,17.5),4.96,STRAP,.44,32,power=2.58)
    with m.at((12.01,0,102.34),X,Y):
        panel(m,O,(11.3,7.72,2.17),SEAL,1.44,.28)
        panel(m,(0,.1,1.04),(10.48,6.9,1.18),ALLOY,1.17,.32)
        panel(m,(0,.1,1.61),(7.47,4.6,.78),NAVY,.97,.22)
        panel(m,(0,.28,2.03),(5.84,2.66,.58),ORANGE,.53,.13)
        for i in [-1,0,1]:rule(m,i*.91,.28,2.41,.29,1.49,EMBER,.31)
    for s in [-1,1]:
        with m.at(matrix=np.diag([1,s,1])):
            with m.at((8.25,12.51,100.29),(.78,.59,-.09),Y):
                panel(m,O,(10.1,11.11,4.35),RUBBER,1.76,.56,through=True)
                panel(m,(0,-.15,1.41),(9.45,10.52,3.32),CLOTH,1.56,.49)
                panel(m,(0,2.49,3.03),(9.33,4.88,1.16),WEAVE,1.08,.29)
                panel(m,(0,-.21,3.66),(2.72,6.27,.62),NAVY,.58,.15)
                panel(m,(0,-1.77,4.03),(3.28,2.23,.79),STEEL,.49,.17)
                rule(m,0,-1.78,4.48,2.06,.68,ORANGE if s==1 else TEAL)
            with m.at((-1.71,16.85,101.4),Y,X):
                panel(m,O,(8.19,8.63,2.41),NAVY,1.35,.39)
                panel(m,(0,.44,1.13),(6.89,6.54,.92),CERAMIC,.97,.26)
                rule(m,0,.43,1.73,4.11,.69,STRAP)
            with m.at((-9.16,9.6,99.51),(-.88,.46,-.08),-Y):
                panel(m,O,(10.88,9.93,4.01),MID,1.33,.58,through=True)
                panel(m,(0,0,1.87),(9.82,9.03,1.77),CERAMIC,1.11,.23)
                panel(m,(0,-1.66,2.71),(9.27,2.18,.42),NAVY,.36,.12)
                rule(m,0,-1.62,3.,4.6,.68,ORANGE)


def hoses(m):
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            # Supply and return connectors key differently to the same suit.
            key=ORANGE if side<0 else TEAL
            with m.at((13.62,7.86,126.48),(.79,.37,-.49),Y):
                m.disc(O,Z,3.49,2.16,NAVY,.38,12)
                m.disc((0,0,1.04),Z,3.05,1.13,ALLOY,.19,12)
                m.disc((0,0,1.65),Z,2.72,.68,key,.16,16)
                m.disc((0,0,2.43),Z,2.13,1.21,STEEL,.15,16)
            # The spiral sheathing follows a spline from the quick-release
            # chest valve under the arm to the lower lateral manifold.
            path=curve((15.59,8.91,125.16),(22.31,11.94,121.4),
                       (20.31,15.31,113.3),(10.26,18.9,111.17),
                       (-1.,18.45,111.45),(-9.78,16.84,111.68),
                       (-15.92,14.22,115.3),count=48)
            ribbed(m,path,1.31,INK,MID,count=39,n=9)
            for k in [2,42]:
                m.beam(path[k],path[k+3],1.69,ALLOY,12,.13)
                m.beam(path[k+1],path[k+2],1.76,key,12,.08)
            with m.at((4.04,17.16,112.25),Y,-X):
                panel(m,O,(3.26,5.03,3.18),NAVY,.54,.25,through=True)
                rule(m,0,0,1.67,1.44,3.14,CERAMIC)


def backpack(m):
    """Load frame carries the scrubber box between two protected cylinders."""
    with m.at((-13.28,0,127.66),-X,-Y):
        panel(m,(0,0,-.68),(32.29,42.17,7.94),NAVY,(3.9,3.9,4.23,4.23),.91,through=True)
        panel(m,(0,.22,2.39),(31.11,41.4,4.04),STEEL,(3.1,3.1,3.9,3.9),.67)
        panel(m,(0,.61,6.05),(22.88,40.72,10.74),BLACK,(2.76,2.76,4.01,4.01),.76,through=True)
        panel(m,(0,.89,10.11),(22.73,39.82,4.71),CERAMIC,(2.56,2.56,3.91,3.91),.62)
        panel(m,(0,5.51,12.16),(22.35,29.93,2.69),CREAM,(1.74,1.74,3.46,3.46),.54)
        # Offset vertical safety stripe with a narrow parallel witness mark.
        rule(m,6.99,5.42,13.59,1.5,28.92,ORANGE)
        rule(m,5.76,5.42,13.59,.33,28.92,ORANGE)
        panel(m,(-1.47,7.3,13.52),(15.41,16.74,.72),CERAMIC,(2.8,1.21,2.4,1.),.16)
        panel(m,(-1.47,7.3,13.97),(14.78,16.17,.42),NAVY,(2.8,1.21,2.4,1.),.11)
        badge(m,(-1.54,5.81,14.24),Z,12.88,YELLOW,AQUA)
        for u,v in [(-7.39,13.52),(4.14,1.43)]:
            stud(m,(u,v,14.28),Z,.39,ALLOY,slot=True)
        # Status strip and covered fan slots under the main service door.
        meter(m,(-3.71,-4.23,13.6),Z,10.16,2.57,u=X,count=8,lit=6)
        serial(m,"01",(3.75,-4.24,13.63),2.29,INK)
        for s in [-1,1]:
            for y in [16.54,-6.81]:
                stud(m,(9.56*s,y,13.61),Z,.39,STEEL,slot=True)
        panel(m,(0,-13.48,12.34),(19.66,7.45,1.55),NAVY,1.32,.27)
        for j in [-1,0,1]:
            panel(m,(0,-13.41+j*1.69,13.2),(15.95,1.01,.69),STEEL,.31,.14)
        for s in [-1,1]:
            panel(m,(s*6.18,-18.19,12.19),(5.48,1.84,1.39),ORANGE,.43,.18)
        # Recessed titanium carrying bail in the gap above the air bottles.
        sweep(m,[(-5.8,18.96,5.34),(-5.8,21.61,5.34),(-4.7,22.7,5.34),
                 (4.7,22.7,5.34),(5.8,21.61,5.34),(5.8,18.96,5.34)],
              1.08,.68,STEEL,u=Z)
        m.box((0,22.69,5.34),(7.6,1.66,2.43),RUBBER,.38,.19,2)
        for side in [-1,1]:
            with m.at(matrix=np.diag([side,1,1])):
                # Longitudinal bottles, lightweight clamp bands and valves.
                with m.at((13.49,.0,7.02),Y,X):
                    m.loft([(-16.38,1.67),(-15.54,2.94),(-13.44,3.73),
                            (-12.4,3.85),(12.43,3.85),(14.3,3.36),
                            (15.53,2.41),(15.92,1.69)],PETROL,20)
                    for j in [-1,1]:
                        m.disc((0,0,10.94*j),Z,4.12,3.26,NAVY,.31,18)
                        m.disc((0,0,10.94*j),Z,4.21,1.31,ALLOY,.24,18)
                        m.disc((0,0,13.27*j),Z,3.97,.88,COPPER,.17,18)
                    m.disc((0,0,16.12),Z,2.25,1.68,STEEL,.21,12)
                    m.disc((0,0,17.17),Z,1.52,1.28,ORANGE,.15,12)
                    m.disc((0,0,-16.31),Z,2.62,1.76,STEEL,.34,14)
                    m.disc((0,0,-17.56),Z,1.83,1.41,NAVY,.21,12)
                # Protective rail sits proud of the bottle's most vulnerable edge.
                panel(m,(13.23,0,10.44),(4.71,19.52,1.61),NAVY,.88,.26,through=True)
                panel(m,(13.23,0,11.29),(4.16,18.91,.69),CERAMIC,1.11,.15)
                rule(m,13.14,2.29,11.73,.91,9.71,MID)
                for j in [-1,1]:stud(m,(13.22,7.74*j,11.75),Z,.39,MID)
                rule(m,13.19,-5.16,11.73,2.67,1.66,ORANGE)
                m.tube(curve((13.49,17.53,7.02),(13.49,22.06,7.02),
                       (8.5,21.65,7.02),(7.95,18.33,7.02),count=11),.77,STEEL,8)
                panel(m,(12.21,-17.42,5.44),(7.84,5.42,7.93),NAVY,
                      (1.07,1.71,1.04,1.21),.36,through=True)
                panel(m,(12.21,-17.53,9.04),(7.52,4.29,1.51),ALLOY,.86,.31)
                rule(m,12.22,-17.59,9.87,4.11,.89,SEAL)


def body():
    m=Mesh("body")
    pressure_suit(m)
    breastplate(m)
    neck(m)
    belt(m)
    hoses(m)
    backpack(m)
    return m


if __name__ == "__main__":
    body().save()
