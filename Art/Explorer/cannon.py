"""Solar beam service head. Reflector vanes orbit the exposed charge column."""
from hardware import *

BRASS=paint("ED9D31",61)
CHARGE=paint("FFBC38",222)
CORONA=paint("FFEF95",234)
CELL=paint("2A505D",56)

def collector():
    m=Mesh("tool3spin")
    # Two narrow synchroniser rings carry three curved reflector rails.
    # Their widest sections frame the stationary luminous charge column.
    with m.at((0,0,7),X,Y):
        for z in [35.91,56.51]:
            m.ring((0,0,z),Z,8.92,5.78,2.73,NAVY,.62,28)
            m.ring((0,0,z),Z,9.12,8.71,1.07,BRASS,.18,28)
        for i in range(3):
            with m.at(matrix=rot(Z,120.*i+21.)):
                h=np.array([0.,.10,.21,.36,.54,.7,.85,.94,1.0])
                a=np.radians(-13.+h*27.)
                r=7.23+5.23*np.sin(pi*h)**.81
                q=np.stack((r*np.cos(a),r*np.sin(a),35.97+20.48*h),axis=-1)
                m.tube(q,np.column_stack((2.65+.94*np.sin(pi*h),np.full(len(h),1.21))),
                       NAVY,12,u=Y,power=3.6,twist=22.)
                q[:,0]+=1.12
                m.tube(q[1:-1],np.column_stack((2.22+.88*np.sin(pi*h[1:-1]),np.full(len(h)-2,.84))),
                       CREAM,12,u=Y,power=3.4,twist=20.)
                with m.at((14.42,.09,46.72),X,Z):
                    with m.at(matrix=rot(Z,-14.1)):
                        m.box((0,0,-.22),(8.84,4.32,1.6),ORANGE,1.45,.43,3)
                        m.box((.11,0,.58),(6.62,1.85,.59),NAVY,.81,.19,2)
                        m.box((.13,0,.93),(5.32,.93,.29),SUN,.42,.08,2)
                # Narrow gold ribs sit between the larger ceramic vanes.
                with m.at(matrix=rot(Z,60.)):
                    path=np.stack((7.91+2.14*np.sin(pi*h),2.71*(h-.5),36.44+19.87*h),axis=-1)
                    m.tube(path,.69,BRASS,8)
                    for j in (0,-1):
                        m.disc(path[j],Z,1.32,2.11,ORANGE,.33,10)
    return m

def prism(m):
    # Forward focus cup. The split outer channels terminate at the beam plane.
    with m.at((0,0,7),X,Y):
        m.loft([(58.14,5.21),(58.63,7.44),(59.14,8.87),(61.31,9.98),
                (63.89,9.98),(65.52,9.14),(65.82,8.43)],NAVY,28)
        m.disc((0,0,60.12),Z,10.11,2.27,ORANGE,.49,28)
        m.ring((0,0,64.96),Z,9.34,6.99,2.18,ALLOY,.43,28)
        m.ring((0,0,66.24),Z,8.76,6.33,1.25,GOLD,.29,28)
        m.disc((0,0,66.23),Z,6.54,1.03,BLACK,.27,26)
        m.ring((0,0,66.81),Z,6.09,4.99,1.09,CHARGE,.22,26)
        m.ell((0,0,66.61),(4.77,4.77,3.68),CORONA,22,10)
        for i in range(4):
            with m.at(matrix=rot(Z,90*i+45.)):
                path=np.array([(8.97,0,60.86),(10.12,0,62.47),(11.12,0,65.13),
                               (11.18,0,67.46),(10.66,0,69.76),(9.65,0,71.59),(9.29,0,72.17)])
                m.tube(path,np.array([[3.03,1.82],[3.92,1.75],[3.89,1.53],[3.65,1.59],
                           [3.27,1.51],[2.63,1.38],[2.28,1.08]]),CREAM,12,u=Y,power=3.3)
                with m.at((12.09,0,65.9),X,Z):
                    m.box(O,(6.91,6.25,2.23),NAVY,2.07,.77,3)
                    m.box((-.12,0,1.04),(5.51,4.88,1.44),TEAL,1.59,.42,3)
                    for k in [-1,1]:
                        m.box((k*.99,0,1.77),(.78,3.18,.32),MINT,.32,.1,2)
                with m.at((9.47,0,71.44),(-.39,0,.921),Y):
                    m.box(O,(5.72,3.74,2.1),ORANGE,1.35,.57,3)
                    m.box((0,.08,1.06),(3.81,1.37,.62),CHARGE,.63,.25,2)

def cannon():
    m=Mesh("tool3")
    grip(m,ORANGE,YELLOW)
    m.box((5.59,0,10.26),(20.66,12.58,6.65),NAVY,4.21,1.84,4,steps=2)
    m.box((3.79,0,12.84),(15.37,11.71,4.66),CREAM,3.51,1.46,4)
    status(m,(-3.86,0,11.59),(-.79,0,.61),YELLOW,3)
    # Two guarded capacitors with recessed viewing strips.
    for s in [-1,1]:
        with m.at((1.13,s*5.64,10.34),s*Y,X):
            m.box(O,(9.28,5.06,1.76),ORANGE,1.74,.51,3)
            m.box((0,0,.91),(7.38,3.13,1.12),NAVY,1.34,.41,3)
            m.box((0,0,1.47),(5.44,1.37,.57),CHARGE,.61,.21,2)
            for i in [-1,1]:stud(m,(i*3.92,0,.94),Z,.34,STEEL)
    # Cooled charger. A push-pull magnetic switch bridges the paired cells.
    with m.at((3.52,0,14.87)):
        m.box(O,(9.54,8.84,2.08),ORANGE,2.83,.82,3)
        m.disc((0,0,1.19),Z,3.68,1.49,NAVY,.43,20)
        m.disc((0,0,1.81),Z,2.88,1.14,STEEL,.37,18)
        m.disc((0,0,2.61),Z,2.24,1.18,CHARGE,.47,18)
    m.turned((0,0,7),X,[(8.46,5.11,4.51,0,2.36),(10.48,7.24,6.03,0,1.89),
              (13.54,8.35,7.79,0,.83),(17.16,8.87,8.55),
              (26.37,8.78,8.41),(29.63,7.63,7.74),(32.87,6.17,6.32)],
             CREAM,26,2.44,u=Y)
    shaft(m,13.54,15.88,(8.76,8.27),ORANGE,.51,z=7.64,power=2.48,n=24)
    shaft(m,25.76,28.21,(9.19,8.93),NAVY,.61,power=2.39,n=24)
    shaft(m,27.84,29.15,8.66,TEAL,.33,n=24,power=2.44)
    # Repeating diagonal vents, braided coolant loops and gold feed fittings.
    for s in [-1,1]:
        with m.at((20.61,s*8.41,7.53),s*Y,X):
            m.box(O,(10.22,9.26,1.97),NAVY,3.,.74,3)
            for i in range(4):
                with m.at(((i-1.5)*1.87,0,.99),matrix=rot(Z,s*19)):
                    m.box(O,(1.05,5.36,.67),ORANGE,.46,.23,2)
                    m.box((.03,0,.36),(.54,4.44,.24),CHARGE,.22,.09,1)
        path=curve((8.7,s*5.34,9.82),(10.2,s*8.62,6.51),(14.81,s*9.87,1.25),
                   (19.24,s*9.14,-2.32),(25.08,s*6.07,-.17),count=16)
        m.tube(path,.97,PETROL,10)
        m.tube(path[2:-2],1.06,TEAL,10,caps=False)
        for k in [1,13]:m.beam(path[k],path[k+1],1.39,BRASS,12,.23)
    # A collector cell on top shows which way the tool is pointed.
    m.box((20.53,0,15.38),(13.73,9.17,2.34),NAVY,2.78,.84,3)
    m.box((20.38,0,16.56),(11.51,7.61,1.65),ORANGE,2.11,.54,3)
    m.box((20.4,0,17.29),(10.08,6.38,1.09),SEAL,1.77,.35,3)
    for k in range(4):
        for s in (-1,1):
            m.box((17.06+2.23*k,s*1.32,17.89),(1.81,2.12,.36),
                  CELL if k!=3 else GOLD,.37,.13,2)
    shaft(m,30.87,34.64,7.38,STEEL,.67,n=24)
    shaft(m,32.88,34.38,7.66,BRASS,.37,n=24)
    shaft(m,34.37,58.46,5.25,EMBER,.47,n=24)
    shaft(m,35.3,57.41,5.49,CHARGE,.45,n=24)
    for i in range(5):
        shaft(m,38.14+i*3.81,39.42+i*3.81,5.86,ORANGE,.31,n=24)
    shaft(m,44.74,47.24,6.17,CORONA,.48,n=24)
    prism(m)
    return m

if __name__=="__main__":
    cannon().save()
    collector().save()
