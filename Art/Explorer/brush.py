"""Field brooms. A narrow helical roller and a split pair of wide sweepers."""
from hardware import *


STRAW=paint("DAC894",151)
FIBRE=paint("B69B64",157)
SISAL=paint("946840",155)
GRAPHITE=paint("485B62",158)
SEA=paint("3B908D",158)


def tufts(m,lo,hi,r,rows,hand,wide):
    """Six lanes of individually fanned, keyed bristle bundles.

    Flat facets, staggered ends and finer flyaway strands read as stiff
    fibres. Opposite handedness on the two wide rolls feeds the centre.
    """
    pitch=(hi-lo)/rows
    for j in range(rows):
        z=lo+pitch*(j+.5)
        offset=hand*(j/(rows-1)-.5)*(67 if wide else 86)
        for k in range(6):
            a=60*k+offset
            with m.at(matrix=rot(Z,a)):
                f=sin(4.33*j+23.47*k)
                g=sin(1.812*j-3.76*k)
                if wide:
                    c1,c2=[(STEEL,GRAPHITE),(PETROL,SEA),(INK,STEEL),
                           (BRONZE,COPPER),(MID,ALLOY),(PETROL,TEAL)][k]
                else:
                    c1,c2=[(SISAL,STRAW),(SISAL,FIBRE),(BRONZE,GOLD),
                           (SISAL,CREAM),(PETROL,SEA),(SISAL,STRAW)][k]
                c2=shade(c2,1+.073*g)
                # Ten flared fibre groups per root. The tips are irregularly
                # cut and raked in the direction opposite the drive. Reuse
                # corner vertices for the tip so the web budget stays small.
                cr = np.array([[-1,-1],[1,-1],[1,1],[-1,1]])
                for strand in range(10):
                    t=strand%5-2
                    u=strand//5-.5
                    e=sin(j*3.25+strand*21.441+k*31.285)
                    h=cos(j*1.83+strand*13.74+k*2.22)
                    rad=r-.28+.16*e+.16*g-.128*abs(t)
                    top=np.column_stack((np.full(4,rad),
                            t*.967-.79+.17*h+cr[:,0]*(.38+.057*f),
                            z+u*pitch*.5+.052*e+cr[:,1]*(pitch*.22)))
                    root=np.column_stack((np.full(4,2.91),t*.41+cr[:,0]*.27,
                                          z+u*pitch*.42+cr[:,1]*(pitch*.22)))
                    outer = np.column_stack((np.zeros(4),cr))
                    normal=unit(np.vstack((outer,outer+V(1.39,0,0))))
                    tone=shade(c2,1.+.137*h)
                    m.add(np.vstack((root,top)),normal,[c1]*4+[tone]*4,
                          [[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],
                           [3,0,4],[3,4,7],[4,5,6],[4,6,7]])


def roller(wide=False):
    n=4 if wide else 0
    m=Mesh(f"tool{n}spin")
    pivot=TOOLS[n]["pivot"]
    with m.at(pivot,Y,X):
        drives=[(-23.83,-2.63,-1),(2.63,23.83,1)] if wide else [(-14.12,14.12,1)]
        for lo,hi,s in drives:
            m.disc((0,0,(lo+hi)*.5),Z,3.27,hi-lo,NAVY,.22,20)
            for y in [lo+.48,hi-.48]:
                m.disc((0,0,y),Z,3.64,.86,COPPER if wide else ORANGE,.17,20)
            tufts(m,lo+1.,hi-1.,7.87 if wide else 8.86,12 if wide else 16,s,wide)
    return m


def motor(m,wide):
    # O-ring over a finned electric drive, capped by a ceramic cowling.
    r=4.63 if wide else 4.11
    m.turned((0,0,7),X,[(11.25,2.97,2.78,0,1.37),(13.2,r*.91,r*.85,0,.67),
             (15.2,r,r),(22.11,r,r),(24.22,r*.89,r*.9),(26.31,r*.68,r*.69)],
             [NAVY,STEEL,CREAM,CREAM,CREAM,CERAMIC],20,2.37,u=Y)
    shaft(m,13.4,14.84,r*1.01,ORANGE if not wide else TEAL,.19,z=7.32,power=2.33)
    shaft(m,22.17,23.41,r*1.02,MID,.21,power=2.34)
    for s in [-1,1]:
        with m.at((18.56,r*.94*s,7.49),s*Y,-X):
            panel(m,O,(6.52,5.36,.97),CERAMIC,.82,.21)
            vents(m,(0,0,.55),Z,4.51,3.19,4,u=X,slant=-s*.71)
    with m.at((18.43,0,7+r)):
        panel(m,O,(6.67,4.96,1.07),NAVY,.97,.26)
        rule(m,0,0,.61,4.57,1.28,TEAL if wide else ORANGE)


def backguard(m,x,r,lo,hi,c):
    """Open guard. Two curved stays protect the inspection gap so the
    operator can see the roll accelerating from the first-person camera."""
    a=np.linspace(radians(119),radians(196),12)
    path=np.column_stack((x+r*np.cos(a),np.full_like(a,(lo+hi)*.5),7+r*np.sin(a)))
    sweep(m,path[7:],(hi-lo)/2,.54,c,u=Y,n=12,power=6.)
    for s in [-1,1]:
        stay=path+s*Y*((hi-lo)*.5-1.22)
        sweep(m,stay[:9],1.19,.57,c,u=Y,n=8)
        m.beam(stay[0],stay[1],.85,STEEL,10,.14)
    m.beam(path[0]-Y*((hi-lo)*.5),path[0]+Y*((hi-lo)*.5),.49,NAVY,10,.11)
    m.beam(path[-1]-Y*((hi-lo)*.5),path[-1]+Y*((hi-lo)*.5),.61,ALLOY,10,.14)


def brush():
    m=Mesh("tool0")
    handpiece(m,0)
    motor(m,False)
    coupling(m,26.35,2.96)
    telescopic(m,27.44,56.37)
    coupling(m,55.53,2.73)
    shaft(m,56.13,60.8,(3.48,2.91),NAVY,.34,power=2.7)
    backguard(m,72.,10.41,-14.96,14.96,ORANGE)
    # The open yoke leaves both the helical brush and the shield visible.
    for s in [-1,1]:
        with m.at(matrix=np.diag([1,s,1])):
            path=np.array([(55.16,2.01,7.),(56.7,4.04,7.45),(58.71,10.89,8.44),
                           (60.37,14.53,8.72),(62.72,15.95,8.61),
                           (67.32,16.07,7.81),(72.,16.07,7.)])
            sweep(m,path,[1.69,1.73,1.88,2.12,1.93,1.74,2.44],1.18,CREAM,u=Z,n=10)
            sweep(m,path[1:-1]+V(0,0,1.72),.61,.32,STEEL,u=Y)
            m.disc((72,15.89,7),Y,3.65,2.89,MID,.41,20)
            m.disc((72,14.55,7),Y,2.25,.46,ALLOY,.13,16)
            end_cap(m,(72,17.43,7),Y,3.52)
    with m.at((59.42,0,9.05),(-.25,0,.97),Y):
        panel(m,O,(10.47,5.81,1.86),NAVY,1.22,.27,through=True)
        panel(m,(0,0,.88),(9.89,5.14,.67),CERAMIC,.98,.18)
        vents(m,(0,0,1.29),Z,6.96,3.12,5,u=X)
    return m


def wide_brush():
    m=Mesh("tool4")
    handpiece(m,4,TEAL,NAVY)
    motor(m,True)
    # An open ladder frame with two parallel rails resists twist across
    # the wider drum. A small cable spool feeds the centre gearbox.
    panel(m,(26.22,0,7.08),(5.17,10.14,6.07),NAVY,1.43,.37,through=True)
    panel(m,(26.12,0,10.07),(4.89,9.72,.72),ORANGE,.87,.15)
    for x in [35.74,49.22]:
        panel(m,(x,0,7.),(2.64,9.94,3.82),STEEL,.71,.24,through=True)
        panel(m,(x,0,8.81),(2.46,7.61,.62),CERAMIC,.54,.11)
    for s in [-1,1]:
        shaft(m,27.13,57.2,1.38,ALLOY,.14,y=s*2.98,n=16)
        shaft(m,36.15,48.94,1.61,NAVY,.17,y=s*2.98,n=16)
        coupling(m,30.24,1.86,ORANGE,y=s*2.98)
        coupling(m,53.48,1.84,STEEL,y=s*2.98)
    panel(m,(57.71,0,7.38),(5.9,11.93,6.49),MID,1.46,.32,through=True)
    panel(m,(57.71,0,10.57),(5.51,10.97,.97),CREAM,1.23,.19)
    vents(m,(57.71,0,11.15),Z,7.41,3.07,5,u=Y)
    m.turned((0,0,7),X,[(58.3,3.82,3.04),(64.3,2.38,3.79),
             (70.,2.22,3.84),(78.,2.22,3.99),(80.9,2.18,3.59)],
             NAVY,20,3.,u=Y)
    m.disc((80.,0,7),Y,4.36,4.48,MID,.41,20)
    panel(m,(70.86,0,10.76),(17.18,3.86,.89),ORANGE,.82,.24)
    rule(m,70.06,0,11.32,10.37,.87,NAVY)
    for s in [-1,1]:
        with m.at(matrix=np.diag([1,s,1])):
            backguard(m,80.,9.61,2.11,25.07,CREAM)
            # Split arms flare toward outboard bearings.
            path=np.array([(56.54,4.09,7.41),(58.86,8.27,8.12),
                           (65.31,20.32,9.28),(68.11,24.34,9.91),
                           (71.33,25.66,9.66),(75.92,25.77,8.07),(80.,25.78,7.)])
            sweep(m,path,[2.16,1.98,1.81,2.32,2.36,1.96,2.43],1.38,NAVY,u=Z)
            sweep(m,path[1:-1]+V(0,0,1.79),.96,.52,ORANGE,u=Y)
            path2=[(58.59,3.42,8.07),(62.31,6.87,8.63),(70.82,10.96,9.84)]
            sweep(m,path2,1.24,.79,STEEL,u=Z)
            m.disc((80.,25.71,7.),Y,3.97,2.96,STEEL,.31,20)
            m.disc((80.,24.23,7.),Y,2.46,.42,NAVY,.09,16)
            end_cap(m,(80,27.23,7),Y,3.9,ORANGE)
            with m.at((70.32,14.32,7.56),(-.998,0,.04),-Y):
                panel(m,O,(9.73,2.34,1.09),NAVY,.53,.19,through=True)
                for j in range(5):
                    rule(m,(j-2)*1.53,0,.63,.94,1.31,TEAL if j<4 else ALLOY,.38)
    return m
