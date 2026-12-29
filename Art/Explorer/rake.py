"""A magnetic swarf rake with an exposed transverse induction drum."""
from hardware import *


def comb(m):
    # Eleven replaceable steel fingers flare outward from the insulated
    # busbar. The middle finger ends exactly on the tool's contact axis.
    panel(m,(74.85,0,7.),(3.07,42.81,5.19),NAVY,.84,.36,through=True)
    panel(m,(74.83,0,9.52),(2.92,42.11,.79),CERAMIC,.63,.16)
    for i in range(-5,6):
        y=i*3.73
        phase=i*1.69
        with m.at((75.03,y,7.),matrix=rot(Z,phase)):
            with m.at(O,X,Y):
                m.loft([(0.,1.56,1.77),(1.41,1.51,1.79),(2.29,1.31,1.41),
                        (6.71,1.06,.89),(7.97,.71,.56)],
                       [NAVY,MID,STEEL,ALLOY,SILVER],10,3.33)
                m.disc((0,0,2.41),Z,(1.46,1.51),.76,COPPER,.11,10,power=3.)
            with m.at((4.26,0,1.21),(.125,0,.992),X):
                panel(m,O,(4.79,1.57,.46),MID,.34,.11)
                rule(m,.07,0,.33,3.61,.61,MINT if i%2==0 else TEAL)
            stud(m,(-.26,0,2.98),Z,.42,STEEL,slot=True)


def rake():
    m=Mesh("tool6")
    handpiece(m,6,ORANGE,MID)
    # The power block sandwiches a laminated copper inductor between two
    # ceramic ends. An exposed lead terminates under the rear safety cover.
    shaft(m,12.56,30.11,(4.11,3.98),NAVY,z=7.46,power=2.54)
    for x in [14.87,26.83]:
        shaft(m,x-1.81,x+1.81,(5.17,4.82),CREAM,.36,z=7.46,power=2.76)
        shaft(m,x-.79,x+.79,(5.34,4.97),STEEL,.16,z=7.46,power=2.76)
    for i in range(6):
        x=16.89+i*1.34
        shaft(m,x,x+1.06,(4.63,4.29),COPPER,.21,z=7.46,power=2.43)
    with m.at((20.66,0,12.04)):
        panel(m,O,(10.03,4.71,1.02),NAVY,.73,.22,through=True)
        panel(m,(0,0,.47),(9.42,3.94,.64),ORANGE,.51,.13)
        for j in range(3):
            rule(m,(j-1)*1.92,0,.88,1.14,2.47,BLACK,.81)
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            with m.at((20.68,4.91,7.61),Y,-X):
                panel(m,O,(11.31,3.67,.91),NAVY,.72,.19,through=True)
                meter(m,(0,0,.51),Z,8.11,2.09,count=6,lit=5)
            path=curve((11.63,3.43,7.47),(11.56,6.25,4.33),
                       (17.14,6.61,1.04),(26.09,2.09,2.89),count=11)
            m.tube(path,.49,ORANGE,8)
    coupling(m,29.74,3.72,TEAL)
    telescopic(m,31.,54.83,r=2.26,accent=COPPER)
    coupling(m,53.43,3.21)
    panel(m,(57.34,0,7.),(6.28,8.51,6.38),MID,1.57,.34,through=True)
    panel(m,(57.56,0,10.07),(5.83,8.04,.78),CREAM,.97,.17)
    rule(m,57.56,0,10.53,2.41,5.61,TEAL)
    # Triangular load paths leave the electromagnet visible from the grip.
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            brace=np.array([(47.2,1.43,7.),(51.43,6.64,7.81),
                         (57.14,17.81,8.41),(60.83,20.28,8.52),
                         (67.44,20.64,7.14),(74.31,20.21,7.0)])
            sweep(m,brace,[1.64,1.78,2.03,2.36,2.51,2.06],1.34,
                  CREAM,u=Z,n=10)
            path=brace[1:5]+np.array([[0,0,1.61],[0,0,1.84],[0,0,2.26],[0,0,2.12]])
            sweep(m,path,.72,.32,ORANGE,u=Y)
            m.disc((67.,19.59,7.),Y,4.61,3.66,NAVY,.42,20)
            m.disc((67.,17.86,7.),Y,3.01,.76,STEEL,.19,20)
            end_cap(m,(67.,21.64,7.),Y,4.31,COPPER)
            crossbar=[(58.11,3.04,7.1),(59.41,11.71,7.2),(60.11,20.61,7.53)]
            sweep(m,crossbar,1.74,1.13,NAVY,u=Z)
    comb(m)
    return m


def armature():
    m=Mesh("tool6spin")
    with m.at(TOOLS[6]["pivot"],Y,X):
        m.disc(O,Z,3.54,34.33,NAVY,.31,24)
        # Five copper-wound cores with discrete flux return bands.
        for j in range(-2,3):
            z=j*6.39
            m.disc((0,0,z),Z,4.17,5.91,BRONZE,.24,20)
            for k in [-2,-1,0,1,2]:
                m.disc((0,0,z+k*1.04),Z,4.32,.79,COPPER,.16,20,caps=False)
        for j in range(6):
            z=(j-2.5)*6.38
            m.disc((0,0,z),Z,4.71,.94,MID,.19,20)
            m.disc((0,0,z),Z,4.78,.49,TEAL,.11,20,caps=False)
        for j in range(5):
            with m.at(matrix=rot(Z,72*j+14)):
                with m.at((4.66,0,0),X,Z):
                    panel(m,O,(30.93,2.38,1.29),NAVY,.62,.19,through=True)
                    panel(m,(0,0,.63),(29.61,1.91,.44),STEEL,.51,.11)
                    for k in [-2,-1,0,1,2]:
                        rule(m,k*5.43,0,.94,4.69,.81,MINT if j in [0,2] else ALLOY)
    return m
