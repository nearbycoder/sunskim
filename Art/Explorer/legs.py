"""Hip-mounted leg pair with shaped flight trousers and EVA overshoes."""
from fittings import *


def boot(m):
    # Earth-facing tread is split at the instep. Toe length and flare are
    # asymmetric fore/aft, as on a lasted work boot.
    for i,(x,w,d) in enumerate([(-7.4,2.63,8.68),(-4.31,2.74,11.33),
            (-1.14,2.15,11.39),(4.26,2.06,11.4),(7.16,2.38,12.36),
            (10.24,2.55,12.53),(13.42,2.46,12.05),(16.4,2.31,10.41),
            (18.81,1.82,7.46)]):
        m.box((x,0,.83),(w,d,1.66),SEAL,.39,.23,1)
    m.loft([(.93,13.64,5.98,5.54,0),(1.35,14.4,6.64,5.48,0),
            (2.18,14.94,6.88,5.62,0),(3.57,15.08,6.93,5.71,0),
            (4.27,14.77,6.71,5.73,0)],RUBBER,28,3.46)
    m.loft([(3.7,14.97,6.94,5.71,0),(4.21,15.07,7.02,5.74,0),
            (4.8,14.89,6.93,5.72,0),(5.25,14.43,6.77,5.48,0)],STEEL,28,3.41)
    m.loft([(4.82,14.51,6.79,5.51,0),(6.63,14.52,6.85,5.53,0),
            (8.14,13.72,6.86,5.04,0),(9.14,12.38,6.53,3.99,0),
            (10.04,10.32,6.23,2.81,0),(12.44,8.41,6.21,1.63,0),
            (15.16,7.37,6.22,.13,0),(18.3,6.97,6.21,-.48,0)],INK,28,2.97)
    # The toe guard has a swept-back aft seam instead of a horizontal band.
    q=circle(24,3.05)
    rows=[]
    for z,rx,ry,x,rake in [(4.01,6.87,6.58,13.5,-.28),(4.66,7.68,7.12,13.31,-.27),
              (6.75,7.35,7.03,13.23,-.36),(8.42,6.36,6.71,13.17,-.69),
              (9.58,5.46,6.18,12.81,-.88),(10.42,4.49,5.71,12.31,-.96),
              (10.83,3.39,4.94,11.42,-.64)]:
        rows.append(np.column_stack((x+q[:,0]*rx,ry*q[:,1],z+rake*q[:,0])))
    m.surface(rows,[NAVY,STEEL,CERAMIC,CREAM,CREAM,CREAM,CREAM],caps=True)
    # Instep web and locking cleat.
    path=np.array([(7.11,-6.31,6.2),(7.74,-6.45,8.87),(8.38,-5.49,10.48),
                 (8.47,-3.11,11.37),(8.51,0,11.59),(8.47,3.11,11.37),
                 (8.38,5.49,10.48),(7.74,6.45,8.87),(7.11,6.31,6.2)])
    sweep(m,path,1.64,.69,NAVY,u=(-.91,0,.44),n=10)
    with m.at((8.51,0,11.92),(.42,0,.91),Y):
        panel(m,O,(6.47,3.87,1.16),ALLOY,.82,.17)
        panel(m,(0,0,.68),(5.49,2.85,.59),NAVY,.57,.12)
        rule(m,0,0,1.06,3.61,.87,ORANGE)
    with m.at((6.97,0,13.28),(.91,0,.42),Y):
        panel(m,O,(8.31,6.89,1.99),STRAP,1.04,.32,through=True)
        panel(m,(0,.31,.92),(7.61,5.28,1.29),CERAMIC,.83,.23)
        for j in [-1,0,1]:
            rule(m,0,j*1.14+.36,1.64,5.07,.54,NAVY)
    # A reinforced heel counter closes around the outer ankle bearing.
    with m.at((-7.62,0,9.64),(-.99,0,.1),-Y):
        panel(m,O,(11.92,10.2,3.33),NAVY,(1.61,1.61,2.18,2.18),.38,through=True)
        panel(m,(0,.27,1.31),(10.28,8.45,1.32),CERAMIC,1.73,.31)
        panel(m,(0,.4,2.03),(8.45,3.14,.53),MID,.66,.14)
        rule(m,0,.41,2.39,5.72,.83,ORANGE)
    for s in [-1,1]:
        with m.at(matrix=np.diag([1,s,1])):
            with m.at((-.43,5.89,10.04),Y,-X):
                panel(m,O,(12.36,8.74,2.06),CERAMIC,(1.04,1.2,2.47,3.71),.39,through=True)
                m.disc((1.41,1.04,1.01),Z,3.07,.67,NAVY,.16,16,caps=(False,True))
                m.disc((1.41,1.04,1.4),Z,2.27,.64,ALLOY,.18,12,caps=(False,True))
                stud(m,(1.41,1.04,1.79),Z,1.26,MID,slot=True)
                for j in range(2):
                    rule(m,-4.19+j*1.17,-.97,1.14,.61,3.86,STRAP,1.31)
    with m.at((-.47,0,16.31),(.119,0,1.)):
        m.disc(O,Z,(7.33,6.71),2.51,NAVY,.44,20,power=2.41)
        m.disc((0,0,.81),Z,(7.49,6.91),1.53,CREAM,.31,20,power=2.41)
        m.disc((0,0,1.29),Z,(7.52,6.93),.47,ORANGE,.11,20,power=2.41)


def shin(m):
    textile(m,[(15.4,5.79,5.42,-.55,2.89),(20.4,5.93,5.73,.19,2.78),
               (25.,6.34,6.03,.7,2.61),(31.,7.19,6.74,1.25,2.19),
               (36.,7.42,6.84,1.49,2.07),(41.,7.21,6.72,1.99,1.83),
               (46.,6.44,6.23,2.49,1.57)],CLOTH,folds=6,depth=.52,n=24)
    # Anterior shin armour curves around the tibia. The sides drop away
    # to reveal the insulated gaiter and two separate tension belts.
    with m.at((1.26,2.17,31.),(.115,-.046,1.),X):
        for h,r in [(-7.01,6.66),(6.63,7.39)]:
            m.disc((0,0,h),Z,(r+.32,r),2.78,STRAP,.33,20,power=2.23)
            m.disc((0,0,h+.44),Z,(r+.39,r+.085),.43,STEEL,.1,20,power=2.23)
            with m.at((-.37,r,h),Y,-X):
                panel(m,O,(5.82,3.92,1.39),MID,.63,.19)
                panel(m,(0,0,.68),(4.53,2.92,.57),ALLOY,.48,.13)
                rule(m,0,0,1.04,2.84,.89,NAVY)
        a=np.linspace(-1,1,19)
        rows=[]
        for t,d in [(0,-.9),(.036,.26),(.071,.55),(.24,.69),(.61,.87),
                    (.9,.95),(.98,.72),(1.,-.63)]:
            angle=a*(.93+.27*t)
            r=6.77+.62*t+.41*np.sin(pi*t)+d+.42*np.exp(-abs(a)*6.1)
            z=-10.81+21.64*t+np.abs(a)**2*(2.55-4.23*t)
            rows.append(np.stack((r*np.cos(angle),r*np.sin(angle),z),axis=-1))
        m.surface(rows,[RUBBER,MID,CREAM,CREAM,CREAM,CREAM,CERAMIC,NAVY],wrap=False)
        # A stiffener and off-centre orange wear stripe inlaid in the shell.
        with m.at((8.27,0,-1.37),(.998,0,-.053),Y):
            panel(m,O,(3.22,15.91,1.52),CERAMIC,1.27,.26,through=True)
            rule(m,.53,1.21,.85,.49,10.21,ORANGE)
        with m.at((-.57,-6.45,.24),-Y,X):
            panel(m,O,(4.13,7.41,1.29),MID,.63,.18)
            for j in [-1,0,1]:rule(m,0,j*1.31,.73,2.27,.54,ALLOY)


def knee(m):
    with m.at((2.86,1.57,50.42),(-.015,-.045,1.),X):
        m.ell(O,(7.41,6.91,9.38),RUBBER,22,12,2.45)
        for j in [-1,0,1]:
            m.disc((0,0,j*2.91),Z,(7.67,7.31),1.81,INK,.49,22,power=2.21)
        with m.at((6.11,0,.19),X,Y):
            panel(m,O,(12.83,15.15,4.21),NAVY,(3.31,3.31,2.34,2.34),.77,through=True)
            panel(m,(0,.24,1.93),(11.74,13.8,2.49),CREAM,(3.07,3.07,2.09,2.09),.54)
            panel(m,(0,-1.48,3.14),(8.67,8.61,.84),CERAMIC,(2.54,2.54,1.12,1.12),.19)
            rule(m,0,4.18,3.29,6.21,.65,ORANGE)
            for s in [-1,1]:
                stud(m,(s*4.61,3.87,3.32),Z,.35,STEEL,slot=True)
        with m.at((.74,6.58,0),Y,-X):
            panel(m,O,(8.94,11.12,2.21),NAVY,(2.98,2.11,2.11,2.87),.43,through=True)
            m.disc((0,0,1.11),Z,3.56,.83,STEEL,.19,16,caps=(False,True))
            m.disc((0,0,1.56),Z,2.73,.76,CERAMIC,.15,12,caps=(False,True))
            stud(m,(0,0,2.02),Z,1.49,MID,slot=True)
            rule(m,.09,-4.37,1.18,3.31,.47,TEAL)


def thigh(m):
    textile(m,[(53.,6.66,6.26,2.68,1.49),(59.,7.76,7.22,2.68,1.18),
              (65.,8.04,7.47,2.16,1.07),(72.,8.68,7.96,1.51,.88),
              (80.,9.16,8.51,.82,.61),(87.,9.84,8.96,.11,.19),
              (94.,9.66,8.71,-.66,0.),(98.,8.35,7.88,-.89,0.)],
            WEAVE,folds=6,depth=.59,n=28,power=2.24,bias=2.04)
    m.ell((-.64,.22,93.01),(9.42,8.27,7.66),WEAVE,20,10,2.21)
    with m.at((1.58,.84,72.87),(-.096,-.034,1.),X):
        # Restraint webbings slip behind the upper thigh pocket.
        for h,rs in [(-10.82,(8.57,7.96)),(8.23,(9.92,9.29))]:
            m.disc((0,0,h),Z,rs,3.63,NAVY,.46,24,power=2.31)
            m.disc((0,0,h+.14),Z,(rs[0]+.07,rs[1]+.07),1.69,
                   ORANGE if h<0 else STRAP,.22,24,power=2.31)
        with m.at((.68,7.89,.19),(.12,.992,.066),-X):
            panel(m,O,(13.49,22.9,2.45),STRAP,(3.6,1.61,2.3,2.75),.39,through=True)
            panel(m,(0,.21,1.23),(12.31,21.81,2.67),CERAMIC,(3.51,1.34,1.94,2.46),.57)
            panel(m,(0,.14,2.26),(11.13,20.46,1.61),CREAM,(3.2,1.29,1.73,2.27),.37)
            panel(m,(-.01,5.89,3.02),(10.19,6.84,.76),KHAKI,1.21,.21)
            panel(m,(-.32,4.04,3.48),(4.71,4.13,.69),MID,.71,.17)
            rule(m,-.32,3.58,3.92,2.81,.94,ORANGE)
            for j in range(3):rule(m,-3.71+j*.91,-6.67,3.14,.48,3.7,STEEL,-.71)
            rule(m,1.33,-6.71,3.14,3.85,.44,NAVY)
            rule(m,1.67,-7.56,3.14,3.17,.44,NAVY)
        # The diagonal flat-felled seam is cut on the bias of the thigh.
        path=np.array([(6.77,4.67,-9.28),(7.72,4.13,-5.11),(8.21,3.89,-2.),
                       (8.86,3.,2.19),(9.43,2.15,6.74)])
        sweep(m,path,.57,.25,CLOTH,u=Y,n=6)


def leg(side=1):
    m=Mesh("legR" if side>0 else "legL")
    with m.at((0,PIVOTS["legR"][1]*side,0),matrix=np.diag([1,side,1])):
        with m.at((-.35,2.86,0),matrix=rot(Z,7.)):
            boot(m)
        shin(m)
        knee(m)
        thigh(m)
    return m


if __name__ == "__main__":
    leg(-1).save()
    leg(1).save()
