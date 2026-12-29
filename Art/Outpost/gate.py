"""Bidirectional route marker. The roadway follows local X through the arch."""
import numpy as np

from mesh import Mesh, bezier
from identity import (IVORY, PEARL, ORANGE, EMBER, GOLD, TEAL, RUBBER,
                      NAVY, SLATE, STEEL, SILVER, MINT, AQUA, HONEY,
                      HOT, LIT, bolt, vent, comet, face_lamp, chevron)


def archline(radius):
    """Tangent quarter circles and a horizontal span between the shoulders."""
    t = np.linspace(0,np.pi/2,13)
    p = np.c_[335+radius*np.cos(t),298+radius*np.sin(t)]
    return np.vstack([p*(-1,1),p[::-1]])


def ribbon(m,x,r0,r1,depth,c,b=0,*,side=None,base=False):
    path = np.vstack([archline(r1),archline(r0)[::-1]])
    m.badge((x,0,0),path,depth,c,b,side=side,base=base)


def roof_stripe(m,x):
    """A painted guide stripe follows the outer radius without buried faces."""
    yz = archline(314.65)
    normal = np.c_[np.zeros(len(yz)),(yz[:,0]-335*np.sign(yz[:,0]))/314.65,
                   (yz[:,1]-298)/314.65]
    verts = np.vstack([np.c_[np.full(len(yz),k),yz] for k in (x-6,x+6)])
    i = np.arange(len(yz)-1)
    j = i+len(yz)
    faces = np.vstack([np.c_[i,j,j+1],np.c_[i,j+1,i+1]])
    m.add(verts,np.vstack([normal,normal]),IVORY,faces)


def arc_strip(m,x,side,r0,r1,lo,hi,c,depth,segments=8):
    t = np.linspace(np.deg2rad(lo),np.deg2rad(hi),segments+1)
    def arc(r):
        return np.c_[side*(335+r*np.cos(t)),298+r*np.sin(t)]
    path = np.vstack([arc(r1),arc(r0)[::-1]])
    m.badge((x,0,0),path,depth,c,min(1.3,depth*.25))


def arch(m):
    ribbon(m,0,176,310,133,NAVY,7,side=RUBBER,base=True)
    ribbon(m,0,278,314,145,ORANGE,6,side=ORANGE,base=True)
    # Twin racing stripes run over the crown and follow the shoulder radius.
    for x in (-28,28):
        roof_stripe(m,x)
    ribbon(m,0,173,197,143,SLATE,4,side=SLATE,base=True)
    # Recessed ceiling luminaires. A passing vehicle can see the light
    # engine as well as the bright strips flush with the fascia.
    for y in (-220,0,220):
        m.box((0,y,469),(69,172,11),RUBBER,3,13,3)
        m.box((0,y,463),(49,149,6),MINT,2,10,3)
    for side in (-1,1):
        for a in (26,48,70):
            t = np.deg2rad(a)
            with m.at((0,side*(335+171*np.cos(t)),298+171*np.sin(t)),x=side*(a-90)):
                m.box((0,0,0),(58,45,9),RUBBER,2,6,2)
                m.box((0,0,-5),(42,35,4),AQUA,1,4,2)
    # Redundant orange fairings and hardware on both approach faces.
    for az in (0,180):
        with m.at(z=az):
            ribbon(m,72.1,179,189,0,MINT)
            ribbon(m,66.5,204,274,9,IVORY,2.5,side=PEARL)
            ribbon(m,73.2,286,294,0,GOLD)
            for s in (-1,1):
                # Sweeping dark inserts with amber edge tabs and panel keys.
                arc_strip(m,72.3,s,213,266,16,74,NAVY,5)
                arc_strip(m,75.5,s,225,239,24,66,ORANGE,0)
                arc_strip(m,75.5,s,245,252,24,53,TEAL,0)
                for a in (10,79):
                    t = np.deg2rad(a)
                    for r in (222,253):
                        bolt(m,(72.3,s*(335+r*np.cos(t)),298+r*np.sin(t)),
                             5.7,SLATE)
                # A black and cream enamel chequer repeated across the crown.
                m.panel((71,s*295,537),(5,95,60),IVORY,1.1,5,2,base=False)
                for i in range(5):
                    for j in range(3):
                        if (i+j)%2 == 0:
                            m.panel((74.4,s*(259+i*18),519+j*18),(0,18,18),NAVY,base=False)
                m.panel((72,s*165,537),(12,153,80),ORANGE,2.8,17,3)
                m.panel((77,s*165,537),(9,144,74),NAVY,2,15,3)
                for j in range(3):
                    chevron(m,(82.6,s*(125+j*41),537),37,50,3.5,
                            [MINT,LIT,TEAL][j],angle=0 if s>0 else 180,b=.9)
            # The central roundel overhangs both sides of the truss.
            with m.at((59,0,554),y=90):
                m.spin([(0,-8),(99,-8),(99,14),(96,22),(91,26),(87,29),
                        (79,29),(76,24),(71,24),(68,27),(0,27)],
                       [RUBBER,NAVY,ORANGE,ORANGE,EMBER,IVORY,PEARL,
                        TEAL,RUBBER,NAVY],36)
            comet(m,(88,0,548),116,ORANGE,star=HONEY,depth=7)
            for s in (-1,1):
                bolt(m,(88.2,s*83,554),4.1,STEEL)
            # Lamps below the roundel accentuate the centre at night.
            for j in (-1,0,1):
                m.rod((81,j*20,507),(87,j*20,507),6.4,RUBBER,10)
                m.rod((86,j*20,507),(89,j*20,507),4.5,MINT,10)
    # Bridge the two cast roundels with one deep barrel.
    m.rod((-55,0,554),(55,0,554),98,NAVY,36,b=3)
    m.rod((-29,0,554),(29,0,554),99.1,ORANGE,36,b=2)


def signal(m):
    m.spin([(0,0),(15,0),(16,12),(14,21),(10,25),(10,60),(12,63),
            (12,70),(10,73),(10,88),(8,92),(0,92)],
           [NAVY,RUBBER,STEEL,STEEL,IVORY,ORANGE,ORANGE,NAVY,HOT,HOT,HOT],12)
    m.drum(10.5,44,53,ORANGE,12)


def pylon(m,s):
    # The plinth starts exactly 500 cm from the centre of the roadway.
    # At this span even a smooth 54 m moon falls away by ~35 cm below
    # the foot centres. A nested support reaches through uneven regolith.
    m.box((0,s*610,-122),(144,135,88),NAVY,7,20,2)
    m.box((0,s*610,-105),(163,154,18),RUBBER,4,23,2)
    m.box((0,s*610,-80),(166,156,67),SLATE,6,24,3)
    m.box((0,s*610,-94),(171,160,10),ORANGE,2,24,2)
    m.box((0,s*610,-57),(199,187,20),RUBBER,5,25,3)
    m.box((0,s*610,-18),(235,220,88),RUBBER,9,37,4)
    m.box((0,s*610,25),(229,216,25),SLATE,6,35,4)
    m.box((0,s*609,39),(210,202,17),STEEL,4,27,3)
    shaft = [(504,38),(509,330),(523,368),(613,392),(646,351),
             (663,244),(696,89),(696,54),(682,38)]
    m.badge((0,0,0),np.array(shaft)*(-s,1),174,NAVY,9,side=SLATE,base=True)
    # Armoured orange spats and vertical guide lights carried at the inside.
    m.box((0,s*600,79),(201,190,88),ORANGE,8,27,3)
    m.box((0,s*600,95),(203,191,15),IVORY,3.5,25,3)
    m.box((0,s*600,113),(202,190.5,6),IVORY,1.2,25,3)
    with m.at((0,s*521,216),z=-s*90):
        m.panel((0,0,0),(24,157,184),RUBBER,5,18,3)
        m.panel((10,0,0),(10,140,159),STEEL,2.5,14,2)
        for j in (-1,0,1):
            m.panel((13,0,j*47),(7,105,29),NAVY,1.1,9,2)
            m.panel((16,0,j*47),(4,90,15),MINT,.8,6,2)
    # Outer spine has an accessible heat exchanger and protected cable run.
    with m.at((0,s*658,225),z=s*90):
        with m.at(y=-10):
            m.panel((0,0,0),(43,154,225),RUBBER,5,22,3)
            m.panel((16,0,0),(23,137,210),PEARL,3,17,2)
            m.panel((24,0,34),(15,121,113),ORANGE,3,14,2)
            vent(m,(33,0,34),98,89,7,c=STEEL,depth=7)
            for j in (-1,1):
                m.rod((22,40*j,-50),(41,40*j,-50),13.2,NAVY,10,b=1.8)
                m.rod((38,40*j,-50),(49,40*j,-50),10,TEAL,10)
            m.hose(bezier((45,40,-50),(84,40,-50),(90,0,-103),
                          (84,-40,-50),(45,-40,-50)),6.8,RUBBER,8)
        # Service step and light suspended clear of the outer shell.
        m.box((8,0,115),(88,136,28),NAVY,4,18,3)
        m.panel((42,0,117),(24,105,25),ORANGE,3.2,10,2)
        face_lamp(m,(55,0,117),64,13,HONEY,d=4)
        with m.at((9,0,127)):
            signal(m)
    for az in (0,180):
        with m.at(z=az):
            side = s if az==0 else -s
            fairing = [(517,119),(516,316),(525,339),(542,353),(626,353),
                       (637,340),(661,172),(651,133),(638,119)]
            m.badge((87,0,0),np.array(fairing)*(-side,1),17,IVORY,4)
            # Signal blade continued down the leg.
            m.panel((95,side*535,225),(10,30,189),NAVY,2.4,14,3)
            m.panel((100,side*535,225),(6,15,170),MINT,1.5,7,3)
            m.panel((95,side*598,264),(15,79,153),ORANGE,3,12,2)
            m.panel((101,side*598,264),(9,71,146),NAVY,2,9,2)
            for i in range(3):
                chevron(m,(106,side*598,223+i*41),37,52,5.6,
                        [TEAL,MINT,LIT][i],angle=90,b=.85)
            vent(m,(96,side*603,153),79,45,3,c=STEEL,depth=5)
            for y in (549,649):
                bolt(m,(101,side*y,68),6.5,SILVER,detail=True)
            face_lamp(m,(114.5,side*609,25),107,16,AQUA,d=5)
            m.rod((38,side*667,342),(38,side*562,447),9,STEEL,8,caps=False)


def gate():
    m = Mesh()
    arch(m)
    for s in (-1,1):
        pylon(m,s)
    return m
