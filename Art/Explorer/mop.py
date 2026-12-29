"""Hydraulic spin mop with a helical arrangement of gathered fabric tendrils."""
from hardware import *

FOAM=paint("C7F8DF",149)
THREAD=paint("84E5CB",154)
SURF=paint("41CAB7",149)
PINE=paint("149D9B",154)
DEEP=paint("107373",152)

def tuft(m,cast,seed,count,r0,r1,x0,x1,w,h,swing,tones):
    # A tuft unrolls into a flattened, gently rounded ribbon. Radial bloom
    # and twist differ on each layer to prevent interlocking spokes.
    angle=tau*seed/count
    t=np.array([0,.19,.38,.59,.76,.876,.948,1.0])
    phase=angle+np.radians(swing)*(t*t*.51+t*.49)
    radius=r0+(r1-r0)*(1-(1-t)**1.72)+np.sin(t*pi)*(.64+.26*sin(seed*3.))
    axial=x0+(x1-x0)*t
    path=np.stack((radius*np.cos(phase),radius*np.sin(phase),axial),axis=-1)
    a=np.array([.63,.84,1.08,1.12,1.06,.94,.75,.45])
    b=np.array([.88,1,1.,1.12,1.04,.87,.66,.36])
    m.tube(path,np.column_stack((a*w,b*h)),
           [tones[0],tones[0],tones[1],tones[1],tones[2],tones[2],tones[3],tones[3]],8,
           u=V(-sin(angle),cos(angle),0),caps=(False,True),power=2.55,twist=cast)

def mop_head():
    m=Mesh("tool1spin")
    with m.at((0,0,7),X,Y):
        m.loft([(58.74,3.94),(59.31,6.98),(60.54,10.11),(61.42,11.28),(63.6,11.35),
                (64.76,10.71),(65.63,9.68)],OCEAN,28)
        m.disc((0,0,61.8),Z,11.76,2.65,ORANGE,.64,32)
        m.disc((0,0,63.66),Z,11.48,1.36,CREAM,.39,32)
        for i in range(8):
            with m.at(matrix=rot(Z,45*i)):
                with m.at((7.16,0,59.94),(.47,0,-1.),X):
                    m.box(O,(4.38,2.33,.9),TEAL,1.06,.38,2)
                m.box((11.26,0,61.7),(1.36,2.02,2.16),NAVY,.51,.37,2)
        groups=[(DEEP,PINE,SURF,THREAD),(DEEP,SURF,THREAD,FOAM),
                (OCEAN,THREAD,FOAM,WHITE),(PETROL,PINE,SURF,THREAD)]
        for i in range(22):
            tuft(m,-15.,i,22,9.61,14.51+.77*sin(i*3.4),63.16,73.84+1.17*sin(i*4.6),
                 2.12,2.03,25.,groups[(i//2)%4])
        for i in range(15):
            tuft(m,-26.,i+.51,15,6.7,10.71+.58*cos(i*1.7),63.55,75.38+.79*cos(i*4.71),
                 2.16,2.01,29.,groups[(i+2)%4])
        for i in range(10):
            tuft(m,-26.,i,10,4.,6.84,64.52,76.3+.71*sin(i*2.2),
                 2.18,2.21,35.,groups[(i//2+1)%4])
        for i in range(5):
            tuft(m,-34.,i+.63,5,2.29,2.81,64.28,76.72+.28*cos(i*2.8),
                 2.04,2.25,42.,groups[2])
        m.ell((0,0,74.26),(2.18,2.18,2.69),FOAM,12,8)
    return m

def mop():
    m=Mesh("tool1")
    grip(m,TEAL,ORANGE)
    # Cyan metered water reservoir in a cream carriage.
    m.box((3.77,0,9.38),(17.45,10.35,5.59),TEAL,3.41,1.37,4)
    m.box((.79,0,12.14),(9.21,10.84,5.36),CREAM,3.18,1.48,4)
    status(m,(-3.51,0,11.87),(-.79,0,.61),AQUA,1)
    m.turned((0,0,12.96),X,[(-.75,3.35),(.86,4.79),(2.54,5.3),(5.34,5.31),
               (18.85,5.26),(21.49,4.83),(23.48,3.76),(24.77,2.96)],
             [PETROL,OCEAN,OCEAN,TEAL,TEAL,OCEAN,PETROL,PETROL],24,u=Y)
    for x in (4.1,19.9):
        shaft(m,x-1.24,x+1.11,5.81,CREAM,.46,z=12.96)
        shaft(m,x-.62,x+.36,5.97,ORANGE,.22,z=12.96)
    # Gauge and glints are inset along the cylindrical reservoir.
    for s in (-1,1):
        with m.at((12.05,s*4.86,14.62),(0,s*.93,.37),X):
            m.box(O,(12.15,3.91,.79),PETROL,1.62,.34,3)
            m.box((0,0,.35),(10.93,2.38,.47),TEAL,.94,.19,3)
            m.box((-1.94,0,.63),(6.8,1.65,.29),AQUA,.72,.11,2)
            for j in range(4):
                m.box((j*2.21-3.31,.01,.81),(.29,1.46 if j%2==0 else 1.02,.21),NAVY,.11,.06,1)
        with m.at((12.1,s*2.66,17.5),(0,s*.5,.87),X):
            m.box(O,(10.24,.61,.27),AQUA,.27,.1,2)
    shaft(m,22.08,25.29,4.16,NAVY,.56,z=12.96)
    shaft(m,24.61,26.14,3.26,ORANGE,.39,z=12.96)
    shaft(m,26.,27.17,2.1,ALLOY,.25,z=12.96)
    # An exposed return line echoes the cooling line on the suit.
    for s in [-1,1]:
        path=curve((3.7,s*4.23,10.45),(6.21,s*8.53,7.46),(14.27,s*8.65,5.36),
                   (21.38,s*6.7,2.94),(24.89,s*3.1,5.79),count=15)
        m.tube(path,1.05,NAVY,10)
        m.tube(path[2:-2],1.13,ORANGE,10,caps=False)
        for j in [1,12]:
            m.beam(path[j],path[j+1],1.33,ALLOY,12,.16)
        rosette(m,(3.63,s*5.15,10.78),s*Y,2.73,CREAM,MINT,count=3)
    # Low-slung pump housing and double telescopic wand.
    m.turned((0,0,7),X,[(10.08,3.92,4.45),(14.59,5.19,4.66),
                (18.93,5.69,5.01),(23.12,5.47,4.73),(26.54,4.5,4.13),
                (28.32,3.61,3.43)],CREAM,20,2.67,u=Y)
    for s in (-1,1):
        with m.at((12.22,s*4.86,9.41),s*Y,X):
            m.box(O,(12.77,3.17,1.55),NAVY,1.25,.59,3)
            m.box((0,.02,.71),(9.54,1.56,.81),TEAL,.69,.27,2)
            for j in (-1,1):
                stud(m,(j*5.28,0,.75),Z,.42,ALLOY)
    shaft(m,26.26,57.68,2.46,STEEL,.34)
    coupling(m,28.39,4.17,TEAL)
    shaft(m,30.34,39.21,3.11,ALLOY,.28)
    for i in range(3): shaft(m,31.03+2.05*i,32.34+2.05*i,3.41,NAVY,.23)
    coupling(m,40.23,3.65,ORANGE)
    shaft(m,42.,51.16,2.74,CREAM,.19)
    m.box((46.48,0,9.64),(7.67,1.81,.77),OCEAN,.76,.24,2)
    m.box((46.43,0,10.08),(5.72,.81,.27),MINT,.37,.11,2)
    coupling(m,51.53,3.63,TEAL)
    m.turned((0,0,7),X,[(52.92,3.24),(54.75,4.66),(56.43,6.41),(57.75,6.69),
             (58.23,6.54)],NAVY,24,u=Y)
    shaft(m,54.66,56.38,5.59,CREAM,.36)
    shaft(m,57.24,58.56,6.98,TEAL,.38)
    bolt_circle(m,(57.07,0,7),-X,5.98,6,.39,SILVER,30)
    return m

if __name__=="__main__":
    mop().save()
    mop_head().save()
