"""Solar cleaning equipment. Narrow coherent lance and orbiting plasma array."""
from hardware import *


CHARGE=paint("FFA94F",214)
CORONA=paint("FFE49D",222)
CELL=paint("183344",43)
SOLAR=paint("37556B",44)
ARC=paint("8CEADE",218)


def cells(m,p,length,width,rows=5):
    """Anodised photovoltaic tile with fine metal busbars."""
    with m.at(p):
        panel(m,O,(length,width,1.32),NAVY,1.22,.28,through=True)
        panel(m,(0,0,.71),(length-.94,width-.94,.61),ALLOY,.66,.14)
        panel(m,(0,0,1.07),(length-1.44,width-1.44,.47),BLACK,.44,.11)
        pitch=(length-2.41)/rows
        span=(width-2.51)*.5
        for i in range(rows):
            x=(i-(rows-1)*.5)*pitch
            for s in [-1,1]:
                rule(m,x,s*span*.5,1.39,pitch-.16,span-.21,
                     CELL if (i+s)%2 else SOLAR)
                rule(m,x,s*span*.5,1.46,.13,span-.23,ALLOY)
        rule(m,0,0,1.47,length-2.21,.17,COPPER)


def charger(m,array):
    """Two independent copper heat pipes feed an extruded radiator."""
    r=6.93 if array else 5.1
    with m.at((0,0,7),X,Y):
        m.loft([(10.41,2.87,2.79,0,1.36),(13.67,r*.79,r*.75,0,.81),
                (17.23,r,r*.93),(27.51,r,r*.93),(31.31,r*.82,r*.74)],
               MID if array else CREAM,24,2.61)
    shaft(m,15.17,16.49,(r,r*.97),COPPER,.24,z=7.27,power=2.51)
    shaft(m,27.31,28.87,(r*1.03,r*.99),NAVY,.26,power=2.61)
    for s in [-1,1]:
        with m.at(matrix=np.diag([1,s,1])):
            with m.at((21.82,r*.92,7.39),Y,-X):
                panel(m,O,(10.18,r*1.23,1.86),NAVY,.93,.26,through=True)
                panel(m,(0,0,.91),(9.61,r*1.11,.58),CREAM if array else STEEL,.73,.13)
                vents(m,(0,0,1.28),Z,7.57,r*.77,5,u=X,inside=BLACK,lip=CHARGE,slant=-.98)
            line=curve((11.73,3.07,8.41),(13.64,r+2.31,5.16),
                       (20.87,r+.93,1.71),(25.71,r-.87,1.23),
                       (30.56,r*.49,4.4),count=15)
            m.tube(line,.71,COPPER,10)
            for j in [1,11]:
                m.beam(line[j],line[j+2],.92,STEEL,10,.13)
    cells(m,(21.89,0,7+r*.91),13.77,r*1.46,5)
    shaft(m,29.41,37.81,r*.72,MID,.31)
    for j in range(6):
        x=30.24+1.26*j
        shaft(m,x,x+.61,r*(.99-j*.021),ALLOY if j%2 else BRONZE,.13)
    coupling(m,37.61,r*.85,ORANGE)


def collector():
    """Three counter-pitched bus rails orbit the protected energy column."""
    m=Mesh("tool3spin")
    with m.at((0,0,7),X,Y):
        for x in [44.22,65.76]:
            m.ring((0,0,x),Z,6.07,3.89,2.94,NAVY,.32,28)
            m.ring((0,0,x),Z,6.24,5.67,1.24,COPPER,.13,28)
        for j in range(3):
            with m.at(matrix=rot(Z,120*j+17.)):
                t=np.linspace(0,1,15)
                h=44.31+t*21.34
                a=np.radians(-33+66*t)
                r=5.27+2.13*np.sin(pi*t)
                path=np.stack((r*np.cos(a),r*np.sin(a),h),axis=-1)
                sweep(m,path,1.41+.61*np.sin(pi*t),.87,MID,u=Y,n=10)
                shell=path+np.stack((.73*np.cos(a),.73*np.sin(a),t*0.),axis=-1)
                sweep(m,shell[1:-1],1.51,.49,COPPER,u=Y,n=10)
                lead=path+np.stack((1.21*np.cos(a),1.21*np.sin(a),t*0.),axis=-1)
                m.tube(lead[2:-2],.28,CHARGE,8)
                # Bent ceramic bridge protects a single conductor turn.
                with m.at((8.31,0,55.),X,Z):
                    with m.at(matrix=rot(Z,-23.)):
                        panel(m,O,(7.53,5.01,.91),CREAM,.83,.18,through=True)
                        panel(m,(0,0,.49),(5.31,2.69,.48),NAVY,.39,.11)
                        rule(m,0,0,.82,3.81,.68,CORONA)
                with m.at(matrix=rot(Z,60.)):
                    r=5.17+.87*np.sin(pi*t)
                    phase=-a*.67
                    cable=np.stack((r*np.cos(phase),r*np.sin(phase),h),axis=-1)
                    m.tube(cable,.37,GOLD,8)
    return m


def cannon():
    m=Mesh("tool3")
    handpiece(m,3,COPPER)
    charger(m,False)
    shaft(m,38.71,42.44,5.73,NAVY,.31,n=24)
    shaft(m,40.24,42.13,6.16,CREAM,.26,n=24)
    shaft(m,42.,68.,2.93,CHARGE,.24,n=24)
    for j in range(7):
        x=44.61+3.37*j
        shaft(m,x,x+.79,3.38,BRONZE,.19)
        shaft(m,x+.18,x+.49,3.42,GOLD,.06)
    shaft(m,53.27,56.71,3.43,CORONA,.22)
    with m.at((0,0,7),X,Y):
        m.loft([(67.63,4.96),(68.21,6.09),(70.61,6.57),(72.18,6.35),
                (73.67,5.47),(75.11,4.36)],NAVY,28)
        m.disc((0,0,69.67),Z,6.69,2.31,COPPER,.26,28)
        m.disc((0,0,71.42),Z,6.74,1.13,CREAM,.17,28)
        m.disc((0,0,75.51),Z,4.51,3.31,MID,.31,24)
        m.ring((0,0,77.11),Z,4.72,3.76,1.51,GOLD,.16,28)
        m.disc((0,0,77.96),Z,3.71,1.17,CHARGE,.22,24)
        m.ring((0,0,78.67),Z,3.56,2.37,1.11,NAVY,.17,24)
        m.ell((0,0,78.19),(2.39,2.39,1.81),CORONA,24,10)
        for j in range(3):
            with m.at(matrix=rot(Z,120*j+30.)):
                path=[(5.61,0,70.41),(6.62,0,72.16),(6.86,0,73.31),
                      (6.39,0,75.51),(5.21,0,78.2),(4.92,0,79.11)]
                sweep(m,path,[2.61,2.33,2.22,2.01,1.69,1.34],.86,CREAM,u=Y,n=10)
                with m.at((7.47,0,74.49),(.946,0,.32),Z):
                    panel(m,O,(5.19,2.48,.72),NAVY,.51,.14)
                    rule(m,0,0,.44,3.61,.77,CHARGE)
    return m


def array():
    m=Mesh("tool7")
    handpiece(m,7,COPPER,NAVY)
    charger(m,True)
    # A short drum carries the phase converter. Long copper rails bridge
    # the driver, cold plate and secondary ceramic collar.
    shaft(m,38.13,55.91,5.38,NAVY,.41,n=24)
    shaft(m,39.78,42.47,7.31,CREAM,.39,n=28)
    shaft(m,42.16,43.51,7.62,COPPER,.17,n=28)
    shaft(m,52.63,55.82,7.91,CREAM,.41,n=28)
    shaft(m,54.89,56.21,8.04,ORANGE,.17,n=28)
    for j in range(6):
        with m.at((0,0,7),matrix=rot(X,60*j)):
            shaft(m,42.76,54.01,1.19,GOLD,.17,n=12,z=6.47)
            with m.at((47.91,0,7.22)):
                panel(m,O,(6.51,3.36,1.49),MID,.52,.19,through=True)
                rule(m,0,0,.84,4.44,.88,ARC)
    shaft(m,55.84,59.41,8.46,MID,.36,n=28)
    shaft(m,57.64,59.81,9.43,NAVY,.31,n=32)
    bolt_circle(m,(57.46,0,7),-X,8.87,10,.3,ALLOY,18.)
    shaft(m,59.26,78.23,3.44,MID,.27,n=24)
    for j in range(5):
        shaft(m,62.31+3.1*j,63.49+3.1*j,3.81,CHARGE,.17,n=24)
    shaft(m,78.02,82.92,3.93,COPPER,.24,n=28)
    shaft(m,81.92,83.88,3.97,NAVY,.27,n=28)
    shaft(m,83.53,84.71,3.49,ARC,.22,n=28)
    shaft(m,84.34,85.,2.41,CORONA,.13,n=28)
    return m


def plasma():
    """Six shielded beam emitters around an open annular plasma chamber."""
    m=Mesh("tool7spin")
    with m.at((0,0,7),X,Y):
        m.ring((0,0,63.24),Z,8.89,4.63,5.74,MID,.46,32)
        m.ring((0,0,61.31),Z,9.34,8.53,1.37,GOLD,.17,32)
        m.ring((0,0,65.87),Z,8.23,5.11,1.71,NAVY,.24,32)
        m.ring((0,0,66.72),Z,7.77,6.93,.86,ARC,.12,32)
        m.ring((0,0,73.51),Z,14.21,12.63,2.98,STEEL,.31,48)
        m.ring((0,0,73.36),Z,14.42,13.64,1.39,COPPER,.13,48)
        m.ring((0,0,74.91),Z,13.86,12.83,.85,CHARGE,.13,48)
        for j in range(6):
            with m.at(matrix=rot(Z,60*j+15)):
                path=[(7.39,-1.91,63.23),(9.11,-1.94,63.82),
                      (12.69,-.93,65.94),(14.64,0,69.27),(14.78,.14,72.66)]
                sweep(m,path,[2.43,2.51,2.86,2.69,2.41],1.13,NAVY,u=Y,n=10)
                # Faceted tabs at the rear make the active spin legible
                # from the player's viewpoint.
                with m.at((11.34,-1.41,64.27),(.57,0,-.82),Y):
                    panel(m,O,(5.78,6.93,1.13),CREAM,.92,.21,through=True)
                    panel(m,(0,.02,.53),(4.53,4.71,.63),MID,.63,.13)
                    for k in [-1,0,1]:rule(m,0,k*1.01,.92,2.87,.54,
                                          ARC if k==0 else STEEL)
                # Each orbital head carries one stationary local lens,
                # rotating in concert with its neighbouring heads.
                with m.at((14.56,0,73.51),(-.17,0,.986),Y):
                    m.loft([(-5.54,1.77),(-4.16,2.61),(-1.41,2.73),
                            (3.04,2.69),(4.77,2.34),(6.48,1.96)],
                           [NAVY,STEEL,CREAM,CREAM,NAVY,NAVY],16)
                    m.disc((0,0,3.96),Z,2.67,1.17,COPPER,.16,16)
                    m.disc((0,0,6.31),Z,2.18,1.47,MID,.24,16)
                    m.disc((0,0,7.06),Z,1.68,.89,ARC,.19,16)
                    m.ell((0,0,7.39),(1.31,1.31,.72),CORONA,12,6)
                with m.at((17.47,.06,72.69),(.986,0,.17),Z):
                    panel(m,O,(8.69,4.37,1.07),NAVY,.91,.17,through=True)
                    rule(m,.13,0,.63,5.64,.92,TEAL if j%2 else ORANGE)
    return m
