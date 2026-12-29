"""Pressure suit torso and service pack, character space in centimetres."""
from fittings import *

def torso(m):
    m.loft([(48.,8.2,11.),(49.,12.,17.8),(52.,14.3,20.8),(57.5,15.7,22.1),
            (65.,16.1,22.35),(72.,15.13,20.62),(82.,15.85,21.1),
            (92.,15.94,22.),(99.,13.72,19.),(105.,10.6,14.)],INK,28,2.65)
    # Broad welts and expansion bellows above the load webbing.
    for i,c in enumerate([OLIVE,OLIVE,SAGE]):
        m.disc((0,0,68.1+i*2.92),Z,(16.-i*.085,21.97-i*.13),3.7,c,1.13,28,power=2.7)
    shell=[(74.1,14.7,19.93),(74.42,15.7,21.07),(76.1,16.18,21.61),(83.,17.3,22.6),
            (91.,17.55,23.17),(95.,16.96,23.76),(98.,16.13,23.25),
            (101.,15.13,21.3),(103.2,13.38,17.69)]
    m.loft(shell,CREAM,32,2.54)
    m.disc((0,0,75.86),Z,(16.45,21.72),1.16,CERAMIC,.42,28,power=2.54)
    m.disc((0,0,78.03),Z,(16.94,22.20),2.62,ORANGE,.35,32,power=2.54)
    for s in [-1,1]:
        # Soft black sleeve gasket is fixed to the body and nests in the pauldron.
        m.disc((0,s*21.2,90.5),Y,(13.,12.56),6.1,BLACK,1.34,20,power=2.24)
        m.disc((0,s*23.2,90.5),Y,(12.74,12.4),2.8,ORANGE,.73,20,power=2.24)
        # Webbing over the front edge of each shoulder.
        strap=[]
        for z,y0,offset in [(78.03,14.23,-.97),(79.72,14.51,0.),(83.,15.34,0.),
                            (88.75,16.2,0.),(91.,16.32,0.),(95.,16.12,0.),
                            (98.,15.91,0.),(100.52,15.29,0.),(101.63,14.74,-.89)]:
            h,xs,ys=np.array(shell).T
            rx,ry=np.interp(z,h,xs),np.interp(z,h,ys)
            y=s*y0+np.array([-1.91,-1.91,-1.67,0,1.67,1.91,1.91,0])
            x=rx*(1-abs(y/ry)**2.54)**(1/2.54)+offset+np.array([-.67,.29,.55,.68,.55,.29,-.67,-.67])
            strap.append(np.stack((x,y,np.full(len(x),z)),axis=-1))
        m.surface(strap,NAVY)
        with m.at((14.97,s*16.32,89.9),(.89,.48*s,0),Y):
            m.box(O,(5.36,5.78,1.8),STEEL,.89,.36,2)
            m.box((0,0,.74),(3.76,3.66,1.1),BLACK,.79,.28,2)
            m.box((0,-.33,1.36),(4.5,1.23,.55),ORANGE,.42,.16,2)
    # Pressure collar stack, seals and four externally replaceable clamps.
    m.disc((0,0,101.91),Z,(19.5,23.7),5.1,NAVY,1.44,32,power=2.23)
    m.disc((0,0,103.28),Z,(20.,24.1),1.68,ORANGE,.47,32,power=2.23)
    m.disc((0,0,104.69),Z,(19.38,23.36),1.16,ALLOY,.38,32,power=2.23)
    m.disc((0,0,106.74),Z,(19.02,23.17),3.96,SEAL,1.17,32,power=2.23)
    m.torus((0,0,106.74),Z,(18.98,23.04),.51,TEAL,32,6,power=2.23)
    for s in (-1,1):
        with m.at((17.95,s*8.5,103.7),(1.,s*.33,0),Y):
            m.box(O,(4.65,5.24,2.53),CERAMIC,1.,.46,2)
            m.box((0,.03,1.3),(2.9,3.35,.64),CREAM,.62,.23,2)
            stud(m,(0,.03,1.7),Z,.75,STEEL,slot=True)
    # Front badge module. The seals continue under the rim of the service door.
    with m.at((16.75,0,89.53),X,Y):
        m.box(O,(22.,18.72,6.15),NAVY,4.77,1.39,4,steps=2)
        m.box((0,.11,2.61),(20.54,17.01,2.65),CERAMIC,4.05,.76,3)
        m.box((0,.21,3.58),(19.32,15.89,1.47),CREAM,3.58,.47,3)
        m.disc((3.25,1.27,4.29),Z,5.19,.64,ORANGE,.24,24)
        m.disc((3.25,1.27,4.68),Z,4.62,.44,NAVY,.17,24)
        badge(m,(3.25,.65,4.93),Z,8.45,YELLOW,TEAL,u=X)
        meter(m,(-3.1,-5.,4.37),Z,9.97,2.34,u=X,count=5,lit=4)
        for i in range(3):
            m.box((-5.05,4.86-i*2.48,4.34),(5.28,1.42,.53),MID,.58,.16,2)
            m.box((-4.84,5.13-i*2.48,4.58),(4.07,.42,.28),STEEL,.15,.06,1)
        for i in [-1,1]: stud(m,(i*7.51,-5.55,4.34),Z,.46,STEEL)
    # The cross-body coolant line leaves the badge and returns to the suit
    # through the service fitting on the opposite side of the waist.
    hose=curve((15.,-11.15,84.55),(22.4,-10.73,84.6),(22.6,-12.13,76.),
               (23.9,-13.85,69.),(17.1,-15.13,67.),(13.4,-14.3,67.1),count=17)
    m.tube(hose,1.4,OCEAN,12)
    m.tube(hose[2:14],1.425,TEAL,12,caps=False)
    for p in (0,1,2,12,13,14,15):
        m.beam(hose[p],hose[p+1],1.69 if p in (0,1,14,15) else 1.6,
               NAVY if p in (0,1,14,15) else ALLOY,12,.12)

def belt(m):
    m.disc((0,0,62.16),Z,(17.16,23.69),8.84,SEAL,1.62,32,power=2.8)
    m.disc((0,0,62.53),Z,(17.51,23.95),5.73,STEEL,.67,32,power=2.8)
    with m.at((17.73,0,62.46),X,Y):
        m.box(O,(13.3,9.7,4.7),NAVY,2.42,.98,3)
        m.box((0,0,2.02),(11.32,7.37,1.67),ALLOY,1.72,.52,2)
        m.box((0,0,2.72),(8.95,5.37,1.33),SEAL,1.29,.38,2)
        m.box((0,.5,3.36),(6.78,2.95,1.11),ORANGE,.89,.34,2)
    for s in (-1,1):
        with m.at((12.92,s*17.62,61.58),(.79,s*.61,0),Y):
            m.box(O,(10.7,12.71,7.24),NAVY,2.1,1.32,3,steps=2)
            m.box((0,1.8,2.69),(10.35,8.83,3.45),OLIVE,1.83,.91,3)
            m.box((0,3.2,4.19),(9.8,2.1,.79),SAGE,.77,.21,2)
            m.box((0,-1.72,4.51),(3.65,5.14,1.18),NAVY,.88,.35,2)
            m.box((0,-2.22,5.14),(2.67,1.85,.31),TANGERINE,.42,.12,2)
        with m.at((-1.33,s*22.06,60.4),s*Y,X):
            m.box(O,(11.02,13.28,7.4),ORANGE,2.03,1.21,3)
            m.box((.18,1.23,3.37),(10.92,7.19,2.05),CREAM,1.67,.57,3)
            m.box((.07,-1.45,4.),(4.06,2.73,1.3),NAVY,.85,.36,2)

def backpack(m):
    # Convertible field pack with twin air bottles and a quick-release cover.
    with m.at((-19.25,0,82.56),-X,-Y):
        m.box((0,0,.18),(40.55,47.64,14.15),NAVY,8.8,3.18,5,steps=2)
        m.box((0,0,6.8),(37.61,45.7,8.4),ORANGE,7.88,2.08,4)
        m.box((0,0,9.62),(34.92,43.52,8.53),SEAL,7.76,2.15,4)
        m.box((0,1.67,12.83),(32.97,37.29,7.85),CREAM,6.8,2.15,5,steps=2)
        m.box((0,3.94,16.34),(29.46,29.86,2.15),CERAMIC,5.47,.93,4)
        m.box((0,4.,17.05),(28.33,28.65,1.73),CREAM,4.98,.74,4)
        # Mission crest is sized for the over-the-shoulder camera.
        m.disc((0,6.22,17.93),Z,9.52,1.01,NAVY,.36,28)
        m.disc((0,6.22,18.49),Z,8.32,.54,PETROL,.13,28)
        badge(m,(0,5.83,18.82),Z,15.8,YELLOW,AQUA,u=X)
        meter(m,(0,-6.17,17.94),Z,17.21,3.22,u=X,count=6,lit=5)
        for sx in [-1,1]:
            for sy in [-1,1]:
                stud(m,(11.32*sx,4.+11.37*sy,17.92),Z,.67,STEEL,slot=True)
        # Lower vent and orange pull tab are reachable with a pressure glove.
        m.box((0,-15.2,14.58),(26.53,8.75,4.65),NAVY,2.94,1.05,3)
        for j in range(6):
            with m.at(((j-2.5)*3.27,-14.76,16.99),matrix=rot(Z,-17)):
                m.box(O,(1.54,4.8,.65),STEEL,.67,.2,2)
        m.box((0,-19.35,15.35),(12.55,3.22,3.8),ORANGE,1.03,.54,2)
        for s in (-1,1):
            with m.at((s*18.77,0,5.3),Y,X):
                m.loft([(-20.53,2.91),(-19.35,4.48),(-16.36,5.65),(13.57,5.65),(16.75,4.96),(18.49,3.05)],TEAL,18)
                for y in (-16.28,12.56):
                    m.disc((0,0,y),Z,5.97,3.49,NAVY,.66,18)
                    m.disc((0,0,y+.21),Z,6.10,1.35,ALLOY,.3,18)
                m.disc((0,0,18.56),Z,3.7,2.51,STEEL,.38,14)
                m.disc((0,0,20.4),Z,2.46,1.73,TANGERINE,.33,14)
            # Wrapped hose ends disappear into the pack's side ports.
            path=curve((s*18.76,16.7,5.3),(s*18.8,25.7,5.47),
                       (s*9.1,25.22,9.9),(s*9.14,19.7,10.3),count=13)
            m.tube(path,1.4,NAVY,9)
            m.tube(path[3:9],1.45,ORANGE,9,caps=False)
            m.box((s*16.61,2.82,12.5),(4.9,14.48,3.83),ORANGE,1.75,.94,3)
            m.box((s*16.92,2.75,14.46),(3.05,10.98,1.23),NAVY,1.12,.42,2)
            m.box((s*16.92,3.11,15.09),(1.48,6.68,.48),MINT,.61,.17,2)
            # Skid plate and twin base couplings.
            with m.at((s*10.7,-19.8,7.36),-Y,X):
                m.disc(O,Z,5.15,5.4,STEEL,.78,16)
                m.disc((0,0,2.6),Z,4.48,1.67,ORANGE,.32,16)
                m.disc((0,0,3.39),Z,3.63,.51,SEAL,.17,16)

def body():
    m=Mesh("body")
    torso(m)
    belt(m)
    backpack(m)
    return m

if __name__=="__main__":
    body().save()
