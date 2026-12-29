"""Turbine vacuum. A common driveshaft carries the impeller and compressor."""
from hardware import *

def turbine():
    m=Mesh("tool2spin")
    # Canted paddles in the annular exhaust. The tint changes along the
    # blade pitch so a slowly spinning rotor is visible even in shadow.
    with m.at((0,0,7),X,Y):
        m.loft([(13.88,2.1),(14.25,3.48),(15.26,3.93),(17.69,4.35),
                (19.06,3.71)],NAVY,22)
        m.disc((0,0,14.82),Z,3.81,1.33,TEAL,.39,20)
        m.disc((0,0,14.16),Z,2.94,.91,ALLOY,.32,18)
        m.disc((0,0,13.61),Z,1.68,.61,MINT,.22,16)
        for i in range(10):
            with m.at(matrix=rot(Z,36*i)):
                t=np.linspace(0,1,8)
                phi=np.radians(-29.5*t**1.4)
                r=3.+6.77*t
                p=np.stack((r*np.cos(phi),r*np.sin(phi),15.66+.58*t),axis=-1)
                radius=np.column_stack((.77+.84*t,1.74+.14*t))
                col=[PETROL,OCEAN,TEAL,AQUA,AQUA,TEAL,OCEAN,PETROL]
                m.tube(p,radius,col,8,u=Y,twist=-35.,power=3.2)
        m.torus((0,0,16.42),Z,10.49,.34,TEAL,32,6)
    return m

def scoop(m):
    # Closed-section lip, bell throat and debris grate. Its shape fans out
    # laterally but contracts vertically as it reaches the cleaning plane.
    with m.at((0,0,7),X,Y):
        outer=[(43.87,5.24,5.27),(45.04,6.94,5.43),(48.82,10.21,5.47),
           (52.17,13.75,5.62),(55.61,16.59,6.12),(57.91,17.15,6.27),
           (59.34,17.1,6.35),(60.28,16.47,5.85)]
        inner=[(60.28,15.6,4.84),(59.2,15.28,4.61),(57.12,14.92,4.6),
           (55.09,14.47,4.35),(51.47,11.43,4.08),(48.04,8.11,3.96),
           (44.83,5.32,3.96),(43.87,4.23,3.9)]
        m.loft(outer+inner,[CERAMIC]+[CREAM]*7+[NAVY,MID]+[SEAL]*6,36,3.91,caps=False,loop=True)
        m.ring((0,0,59.47),Z,(17.69,6.89),(15.32,4.46),2.41,NAVY,.46,36,power=3.91)
        m.ring((0,0,61.04),Z,(17.15,6.53),(15.11,4.29),1.92,ORANGE,.46,36,power=3.91)
        m.ring((0,0,60.66),Z,(15.26,4.44),(14.87,4.11),1.76,TEAL,.13,36,power=3.91)
        m.disc((0,0,51.11),Z,(11.88,4.59),1.19,BLACK,.4,28,power=3.71)
        for i in range(-5,6):
            x=i*2.49
            m.box((x,0,56.89-abs(i)*.08),(.64,8.45 if i!=0 else 8.7,2.56),
                  STEEL,.29,.2,2)
        for k in (-1,1):
            m.box((0,k*3.31,55.47),(25.93,.81,.51),MINT,.37,.16,2)
        for k in (-1,1):
            with m.at((k*12.86,-4.78,56.32),(.39*k,-.84,-.38),Z):
                m.box(O,(9.76,3.68,2.98),NAVY,1.63,.76,2)
                m.box((.35,0,1.23),(7.42,2.52,1.45),STEEL,1.07,.54,2)
    # Raised air guide on the upper surface of the scoop.
    with m.at((52.91,0,12.49),(-.095,0,1.),X):
        m.box(O,(10.46,14.2,1.79),NAVY,2.74,.7,3)
        m.box((.12,0,.89),(8.71,12.88,1.08),ORANGE,2.23,.39,3)
        for i in range(3):
            with m.at((-.65+i*1.69,0,1.41),matrix=rot(Z,-8)):
                m.box(O,(.81,7.87,.33),EMBER,.34,.13,2)
                m.box((.07,0,.19),(.5,5.37,.22),MINT if i==2 else TANGERINE,.19,.08,2)

def vacuum():
    m=Mesh("tool2")
    grip(m,NAVY,TEAL,short_guard=True)
    shaft(m,11.63,13.16,1.93,STEEL,.23,n=16)
    # The lower struts support the stator without obscuring its rotor.
    for s in (-1,1):
        brace=curve((7.98,s*3.27,8.11),(9.42,s*4.03,4.95),(9.27,s*5.6,-1.28),
                    (11.91,s*6.24,-3.62),count=10)
        m.tube(brace,1.13,NAVY,10)
        m.tube(brace[2:-2],1.24,ALLOY,10)
    m.box((3.79,0,9.18),(17.31,10.66,5.61),CREAM,3.28,1.41,4)
    m.box((4.26,0,11.71),(12.91,9.66,2.91),NAVY,2.26,1.01,3)
    status(m,(-3.32,0,10.64),(-.81,0,.59),TEAL,2)
    m.box((4.88,0,13.15),(6.18,6.22,1.14),STEEL,2.1,.42,3)
    m.box((4.86,0,13.79),(4.38,4.67,1.07),ORANGE,1.67,.53,3)
    for s in (-1,1):
        with m.at((3.04,s*5.08,9.12),s*Y,X):
            m.box(O,(8.22,3.94,1.02),NAVY,1.45,.32,3)
            meter(m,(0,0,.56),Z,6.84,2.76,u=X,light=MINT,count=3,lit=3)
    # Broad aircraft-style fan cowling. Exhaust is open to the rear.
    m.turned((0,0,7),X,[(11.59,12.12),(12.05,13.11),(13.51,13.71),(17.17,13.92),
               (25.57,13.71),(29.33,12.71),(31.11,11.22),(30.03,9.19),
               (25.13,8.06),(20.12,10.64),(18.,11.38),(12.77,11.42),(11.59,11.79)],
             [STEEL,CREAM,CREAM,CREAM,CREAM,CERAMIC,CERAMIC,NAVY,
              NAVY,SEAL,SEAL,MID,MID],32,u=Y,caps=False,loop=True)
    m.ring((12.38,0,7),X,13.39,11.11,2.28,ORANGE,.51,32)
    m.ring((11.42,0,7),X,12.43,11.58,.84,MINT,.23,32)
    m.ring((16.51,0,7),X,14.12,13.41,1.43,STEEL,.26,32)
    m.ring((26.4,0,7),X,13.93,12.88,2.04,NAVY,.36,32)
    shaft(m,19.21,29.11,10.76,BLACK,.47,n=26)
    shaft(m,28.51,31.33,12.77,ORANGE,.68,n=28)
    bolt_circle(m,(11.52,0,7),-X,12.8,8,.39,NAVY,22.5)
    # Exposed shroud relief, rotor bearings and inspection lid.
    for s in (-1,1):
        rosette(m,(21.56,s*13.03,6.78),s*Y,5.73,NAVY,MINT,count=4)
        with m.at((21.52,s*9.88,15.79),(0,s*.756,.655),X):
            m.box(O,(8.83,8.01,1.92),NAVY,2.32,.67,3)
            for i in range(3):
                with m.at(((i-1)*2.24,0,.99),matrix=rot(Z,-s*16)):
                    m.box(O,(1.19,5.76,.79),TEAL,.47,.27,2)
        with m.at((21.32,s*8.89,-2.75),(0,s*.67,-.74),X):
            m.box(O,(9.17,6.23,2.81),STEEL,2.13,.87,3)
            m.box((.12,.13,1.38),(6.3,3.69,.89),ORANGE,1.35,.37,2)
    with m.at((21.48,0,20.23)):
        m.box(O,(13.1,11.55,2.57),NAVY,3.92,.81,4)
        m.box((0,0,1.34),(10.66,9.17,1.73),ORANGE,2.92,.66,4)
        m.box((0,0,2.19),(6.48,2.3,.62),CREAM,1.04,.24,2)
        for i in (-1,1):stud(m,(0,i*3.18,2.21),Z,.5,STEEL)
    # Closed compressor behind the fan and ribbed flexible joint.
    m.turned((0,0,7),X,[(29.62,11.94),(32.86,11.11),(35.84,8.21),(37.55,5.83)],NAVY,24,u=Y)
    shaft(m,36.,46.87,4.67,PETROL,.36)
    for i in range(5):
        shaft(m,36.24+i*1.71,37.61+i*1.71,5.98-i*.14,
              TEAL if i in (0,4) else STEEL,.4,n=20)
    scoop(m)
    return m

if __name__=="__main__":
    vacuum().save()
    turbine().save()
