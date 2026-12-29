"""Separate rigid leg pieces with sewn gaiters and lugged overshoes."""
from fittings import *

def boot(m):
    # The toe rolls upward toward its tip. Heel and metatarsal tread blocks
    # touch z=0, keeping a stable contact patch beneath the foot.
    lugs=[(-13.45,4.0,14.22),(-8.6,4.18,19.4),(-3.85,3.6,20.66),
          (2.34,4.03,20.68),(7.16,4.04,20.53),(11.92,4.14,18.88),(15.65,2.56,12.76)]
    for i,(x,w,d) in enumerate(lugs):
        m.box((x,0,1.25),(w,d,2.5),RUBBER,1.13,.48,2)
    m.loft([(1.21,15.9,9.5,.25,0),(1.63,17.03,10.2,.21,0),(2.8,17.54,10.84,.25,0),
            (4.79,17.64,10.91,.32,0),(5.66,17.12,10.56,.17,0)],SEAL,32,3.55)
    m.loft([(4.15,17.62,10.94,.32,0),(4.69,17.79,11.12,.32,0),(5.96,17.65,11.07,.24,0),
            (6.75,16.96,10.44,.28,0)],ORANGE,32,3.55)
    m.loft([(6.03,16.82,10.77,.29,0),(7.07,17.02,10.95,.26,0),
            (8.92,16.68,10.7,.1,0),(10.63,15.79,10.45,-.21,0),(12.42,14.32,10.08,-.95,0),
            (14.74,12.57,9.63,-2.15,0),(18.06,10.64,9.42,-3.23,0),
            (21.45,10.03,9.22,-3.6,0)],CREAM,32,3.17)
    # The molded side reinforcements and their two inclined stitch channels.
    for s in [-1,1]:
        with m.at((.48,s*9.34,11.72),s*Y,X):
            with m.at(matrix=rot(Z,19*s)):
                m.box(O,(15.77,7.86,2.25),CERAMIC,2.51,.72,3)
                m.box((-.06,.05,1.05),(13.21,5.67,1.34),CREAM,1.83,.56,3)
            for k in range(2):
                with m.at((1.99+k*2.74,0,1.62),matrix=rot(Z,16*s)):
                    m.box(O,(1.35,3.96,.39),ORANGE,.59,.11,2)
        # Service access catches below the ankle.
        with m.at((-6.5,s*9.37,15.79),s*Y,X):
            m.disc(O,Z,3.52,1.94,NAVY,.57,16)
            m.disc((0,0,.86),Z,2.78,1.27,ALLOY,.36,16)
            stud(m,(0,0,1.61),Z,1.48,STEEL,slot=True)
    path=np.array([(8.41,-10.03,8.35),(8.6,-9.68,10.64),(9.05,-8.55,12.81),
                   (9.32,-6.87,14.23),(9.51,-4.16,15.07),(9.55,0,15.37),
                   (9.51,4.16,15.07),(9.32,6.87,14.23),(9.05,8.55,12.81),
                   (8.6,9.68,10.64),(8.41,10.03,8.35)])
    m.tube(path,np.tile([2.34,1.18],(len(path),1)),NAVY,10,u=(-.87,0,.49),power=3.1)
    m.tube(path,np.tile([1.15,1.36],(len(path),1)),ORANGE,10,u=(-.87,0,.49),power=3.1)
    with m.at((9.55,0,15.37),(.5,0,.866),Y):
        m.box((0,-.11,1.41),(5.96,3.59,1.39),MID,1.01,.32,2)
        m.box((0,-.12,2.12),(3.54,1.47,.32),MINT,.61,.1,2)
    with m.at((-14.19,0,10.26),(-1.,0,.29),-Y):
        m.box(O,(16.07,8.12,2.97),NAVY,2.5,1.1,3)
        m.box((0,-.23,1.36),(11.8,3.45,1.19),STEEL,1.36,.45,3)
        for i in (-1,0,1): m.box((i*3.1,-.24,1.99),(1.7,2.43,.55),TEAL,.54,.13,2)
    # The ankle opening is offset toward the heel.
    with m.at((-3.25,0,20.2),(.18,0,1.)):
        m.disc(O,Z,(11.26,10.46),4.84,NAVY,1.24,24,power=2.51)
        m.disc((0,0,1.43),Z,(11.43,10.68),2.64,ORANGE,.69,24,power=2.51)
        m.disc((0,0,2.92),Z,(10.81,10.01),1.4,CERAMIC,.38,24,power=2.51)

def leg(side=1):
    m=Mesh("legR" if side>0 else "legL")
    with m.at((0,13*side,0),matrix=np.diag([1,side,1])):
        with m.at((0,1.38,0),matrix=rot(Z,6.)):
            boot(m)
        # A soft diamond quilting pattern lies behind the sliding knee cup.
        quilt(m,(-3.58,1.23,20.),(3.01,.8,34.85),8.62,7.79,folds=3,base=OLIVE,depth=.085)
        m.disc((2.42,.77,31.18),(.16,0,1.),(9.32,9.14),2.23,MID,.63,20)
        quilt(m,(3.08,.8,34.6),(1.82,.4,45.),8.8,8.61,folds=2,base=INK,crest=STEEL,depth=.078)
        m.ell((.18,0,54.55),(9.8,9.58,10.65),NAVY,20,10)
        # Hard thigh cuff with a contrasting piping strip and side pocket.
        with m.at((1.55,.33,46.33),(-.17,0,1.)):
            m.loft([(-5.53,9.84,9.45),(-4.63,10.38,9.84),(2.43,10.81,10.42),
                    (4.25,10.43,10.08),(4.77,10.0,9.63)],CREAM,24,2.35)
            m.disc((0,0,-3.85),Z,(10.53,10.13),1.58,ORANGE,.37,24,power=2.35)
            with m.at((-.17,9.84,.37),Y,X):
                m.box(O,(10.65,8.06,3.2),NAVY,2.53,.97,3)
                m.box((0,-.13,1.36),(8.63,6.42,2.15),TEAL,1.66,.61,3)
                m.box((0,-1.31,2.52),(6.15,1.21,.61),MINT,.47,.18,2)
        # The rear bellows are visible between the thigh ring and boot collar.
        with m.at((3.01,.75,34.),(.04,0,1.)):
            m.disc(O,Z,(9.97,9.87),5.86,SEAL,1.31,20)
            for i in [-1,1]:
                m.disc((0,0,i*1.81),Z,(10.08,9.98),1.37,STEEL,.47,20)
            with m.at((8.63,0,.25),X,Y):
                m.box(O,(16.71,13.93,6.86),NAVY,5.11,2.16,4,steps=2)
                m.box((0,.26,2.69),(15.37,12.43,4.29),CREAM,4.17,1.46,4,steps=2)
                m.box((0,-1.53,4.68),(10.96,5.16,1.33),CERAMIC,2.13,.58,3)
                m.box((0,-1.64,5.27),(8.16,1.71,.52),ORANGE,.77,.19,2)
                for i in [-1,1]:stud(m,(i*5.43,2.93,4.7),Z,.58,STEEL)
            with m.at((-.33,9.74,0),Y,X):
                m.disc(O,Z,4.44,2.24,ORANGE,.56,16)
                m.disc((0,0,1.07),Z,3.28,1.18,NAVY,.31,16)
                stud(m,(0,0,1.72),Z,1.92,ALLOY,slot=True)
    return m

if __name__=="__main__":
    leg(-1).save()
    leg(1).save()
