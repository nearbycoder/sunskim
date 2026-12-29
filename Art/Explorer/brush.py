"""Powered transverse bristle roller. Spin around +Y through (54,0,7)."""
from hardware import *

def roller():
    m=Mesh("tool0spin")
    with m.at((54,0,7),Y,X):
        m.loft([(-10.53,2.03),(-10.23,3.95),(-9.63,4.51),(9.63,4.51),
                (10.23,3.95),(10.53,2.03)],PETROL,20)
        for s in (-1,1):
            m.disc((0,0,s*9.65),Z,4.62,1.13,NAVY,.32,20)
            m.disc((0,0,s*10.26),Z,3.59,.86,YELLOW,.29,20)
        # Helical bands of independently flared bristle bundles. A repeating
        # half-step staggers the tufts and gives the drum a flowing cadence.
        hues=[(OCEAN,TEAL,AQUA),(OCEAN,TEAL,AQUA),(GOLD,TANGERINE,YELLOW),
              (GOLD,YELLOW,CREAM),(GOLD,YELLOW,WHITE),(GOLD,YELLOW,CREAM)]
        for j in range(12):
            for i in range(10):
                phase=30*j+i*5.6
                with m.at(matrix=rot(Z,phase)):
                    with m.at((0,0,(i-4.5)*1.85),X,Y):
                        a,b,c=hues[j%6]
                        n=7
                        m.loft([(4.13,.76,.71,0.,0.),(5.74,1.14,.78,.07,.02),
                                (8.72,1.94,.92,.33,.05),(8.97,1.67,.78,.36,.05)],
                               [a,b,c,c],n,2.7,caps=(False,True),phase=pi*.5)
    return m

def brush():
    m=Mesh("tool0")
    grip(m,ORANGE,TEAL)
    # Orange motor casing rises behind the drive shaft, with the rear charge
    # readout tilted up toward the operator's eye line.
    m.box((5.18,0,10.62),(21.65,11.62,7.46),ORANGE,3.44,1.93,4,steps=2)
    m.box((3.6,0,14.04),(15.84,10.71,3.51),CREAM,3.22,1.13,4)
    status(m,(-4.72,0,11.74),(-.85,0,.526),ORANGE,0)
    m.box((3.18,0,15.54),(8.33,6.57,1.71),NAVY,2.16,.68,3)
    m.box((3.27,0,16.33),(6.72,4.88,1.38),TEAL,1.82,.53,3)
    for i in (-1,0,1): m.box((3.27+1.41*i,0,17.),(.64,3.16,.31),AQUA,.28,.1,2)
    for s in (-1,1):
        with m.at((2.12,s*5.41,10.8),s*Y,X):
            m.box(O,(11.23,5.37,1.56),CREAM,2.04,.55,3)
            m.box((-.4,.12,.75),(6.71,2.07,.46),NAVY,.92,.15,2)
            for j in range(3):
                m.box((-2.41+j*2.06,.12,1.01),(1.43,.94,.28),MINT if j!=2 else TEAL,.34,.09,2)
    # Gear hub, vented flange and the telescoping lance.
    m.turned((0,0,7),X,[(9.24,4.0,4.5,0,1.7),(10.26,5.72,6.02,0,1.09),
                (12.24,6.47,6.66,0,.61),(18.7,6.41,6.54,0,.19),
                (21.84,5.53,5.67),(23.31,4.24,4.28)],CREAM,24,2.49,u=Y)
    shaft(m,11.72,13.55,(6.83,7.04),NAVY,.41,z=7.64,power=2.49,n=24)
    ribs(m,16.31,6.29,7.64,3,step=1.43,h=4.04)
    for s in [-1,1]:
        rosette(m,(9.36,s*5.45,10.22),s*Y,2.62,ORANGE,MINT,count=3)
    shaft(m,21.4,39.91,3.17,STEEL,.25)
    coupling(m,23.34,4.89,TEAL)
    shaft(m,25.45,33.69,3.43,ALLOY,.23)
    m.box((29.88,0,10.21),(7.36,2.04,.99),NAVY,.83,.26,2)
    m.box((29.99,0,10.69),(4.91,1.18,.32),MINT,.46,.11,2)
    coupling(m,35.67,4.45,ORANGE)
    m.turned((0,0,7),X,[(36.94,3.27,3.61),(38.26,4.22,4.19),
               (41.22,5.66,4.7),(43.83,6.54,3.81)],NAVY,20,2.7,u=Y)
    # A split die-cast yoke leaves the roller and the nozzle visible.
    for s in [-1,1]:
        path=np.array([[38.2,s*2.7,7.29],[40.88,s*5.29,7.8],[42.59,s*8.84,8.76],
             [44.55,s*11.87,9.44],[47.58,s*12.5,9.57],[51.4,s*12.79,8.64],
             [54.,s*12.95,7.]])
        m.tube(path,np.array([[2.88,1.97],[3.17,1.92],[3.22,1.89],[3.06,1.81],
                              [2.74,1.65],[2.92,1.69],[3.12,1.66]]),CREAM,12,u=Z,power=2.76)
        m.tube(path[[2,3,4,5]]+V(0,s*1.47,.31),.65,ORANGE,8)
        m.disc((54,s*11.16,7),Y,2.33,.84,STEEL,.16,16)
        m.disc((54,s*12.94,7),Y,4.33,3.69,NAVY,.73,22)
        rosette(m,(54,s*14.54,7),s*Y,3.98,ORANGE,MINT)
    # Backguard is formed to the drum clearance. Tip colour helps the
    # player identify which edge of the roller is in contact.
    a=np.linspace(radians(157),radians(207),10)
    path=np.array([54+10.2*np.cos(a),np.zeros(len(a)),7+10.2*np.sin(a)]).T
    m.tube(path,np.tile([10.6,.71],(len(a),1)),ORANGE,16,u=Y,power=5.2)
    m.beam(path[0]-Y*10.85,path[0]+Y*10.85,.91,NAVY,12,.28)
    m.beam(path[0]-Y*4.28,path[0]+Y*4.28,.99,TEAL,12,.18)
    m.box((42.22,0,11.2),(5.7,9.73,1.61),ORANGE,1.97,.58,3)
    for i in range(3):
        m.box((42.33,(i-1)*2.14,12.03),(3.23,1.02,.33),NAVY,.43,.12,2)
    return m

if __name__=="__main__":
    brush().save()
    roller().save()

