"""EVA helmet. Lens, chin seal, bonded crown and ear modules in bind space."""
from scipy.interpolate import PchipInterpolator
from fittings import *


# Width and depth are independent. The lower pressure shell has room for
# the wearer's chin while the crown transitions to a round occipital dome.
STATIONS = np.array([
    [153.4,  8.1,  8.4, 2.8],
    [154.2, 11.3, 10.2, 2.7],
    [156.1, 13.4, 11.8, 2.5],
    [159.5, 14.8, 12.9, 2.1],
    [164.3, 15.6, 13.8, 1.3],
    [170.0, 16.1, 14.5, .55],
    [175.0, 16.0, 14.6, .22],
    [178.0, 15.6, 14.35,.14],
    [182.0, 14.0, 13.4, .18],
    [185.0, 11.7, 11.65,.10],
    [187.4,  8.6,  8.8, .06],
    [189.1,  5.5,  5.4, .11],
    [189.8,  2.7,  2.7, .18],
    [190.0,   .8,   .8, .18]])
SKULL = PchipInterpolator(STATIONS[:,0],STATIONS[:,1:])
POWER = 4.25


def skin(a,h,offset=0.):
    a,h = np.broadcast_arrays(a,h)
    rx,ry,x = np.moveaxis(SKULL(h),-1,0)
    return np.stack((x+(rx+offset)*np.cos(a),(ry+offset)*np.sin(a),h),axis=-1)


def glass(s,t,step=0.):
    """Aperture coordinates. The cheek edges rise toward the temples."""
    s,t = np.broadcast_arrays(s,t)
    a = s*1.29
    h = 173.05+9.68*t+(1.0-1.65*t)*s**2
    bulge = 1.1+np.cos(a)**2*(2.17-1.11*t*t)-.25*t*t
    return skin(a,h,bulge+step)


def reflection(s,t):
    """Baked low sun over a blue-black horizon, with tapered sky reflections.

    The display runtimes add specular lighting to these vertex colours.
    Errors in light angle cannot expose a transparent face behind the glass.
    """
    v = t+.205*s*s+.027*s
    pts = np.array([[-1.6, 36, 46, 45],[-.97, 15, 21, 25],
        [-.69, 20, 26, 30],[-.38, 29, 34, 39],[-.26, 21, 24, 29],
        [-.19, 37, 33, 34],[-.148, 83, 48, 36],[-.127,162, 86, 44],
        [-.095, 70, 47, 41],[-.047, 25, 32, 38],[.045, 11, 20, 30],
        [.20, 10, 22, 32],[.44, 11, 30, 42],[.65, 19, 49, 61],
        [.84, 42, 73, 79],[.94, 12, 31, 42],[1.5, 10, 19, 24]])
    rgb=np.column_stack([np.interp(v,pts[:,0],k) for k in pts.T[1:]])
    rim = np.abs(s)**4
    rgb *= (1-.44*rim)[:,None]
    # A narrow vertical shaft catches the leading edge of the low sun.
    glint = np.exp(-((s+.514)*7.8)**2-((v+.118)*9.5)**2)
    rgb += glint[:,None]*[83,59,28]
    sky = np.exp(-((v-.69)*5.5)**2-((s+.51)*3.5)**2)
    rgb += sky[:,None]*[25,34,36]
    return np.column_stack((np.minimum(rgb,255),np.full(len(s),17)))


def visor(m):
    q = circle(80, POWER)
    for path, color in [
            ([(1.184,-2.16),(1.173,-1.13),(1.146,-.53),(1.119,-.08),
              (1.091,.1),(1.045,.04),(1.012,-.15),(.98,-.43)], SEAL),
            ([(1.146,-.69),(1.134,-.22),(1.121,.16),(1.10,.29),
              (1.081,.25),(1.068,.1),(1.062,-.14)], NAVY),
            ([(1.081,.20),(1.073,.278),(1.055,.242),(1.049,.04)], COPPER),
            ([(1.052,-.09),(1.049,.21),(1.023,.28),(1.009,.17),(.988,-.05)], BLACK)]:
        m.surface([glass(*(q*r).T,z) for r,z in path],color)
    # Latitude stations resolve a fine horizon with an irregular silhouette.
    # Parameterising by t instead of z also follows the brow at the edges.
    grid = np.linspace(-.999,.999,49)
    rows = np.unique(np.r_[np.linspace(-.998,-.48,8),
                        np.linspace(-.455,.03,25),np.linspace(.061,.881,16),.946,.998])
    verts, cols = [], []
    for t in rows:
        stretch=(1+abs(grid*t)**POWER)**(-1/POWER)
        s,latitude=grid*stretch,t*stretch
        verts.append(glass(s,latitude))
        cols.append(reflection(s,latitude))
    m.surface(verts,cols,wrap=False)
    # Coating registration at the sides and muted rectangular reflections
    # from the light seals. These are conformal to the glass, not flat cards.
    def glint(a,b,h,w,c,k=0.):
        s=np.linspace(a,b,min(16,max(2,int((b-a)*36))))
        y=h-.20*s*s+k*s
        m.surface([glass(s,y-w*.5,.088),glass(s,y+w*.5,.088)],c,wrap=False)
    glint(-.764,-.322,.725,.036,paint("A0B4AD",42),.014)
    glint(-.762,-.512,.66,.014,paint("79999B",38))
    glint(-.30,-.254,.725,.036,paint("7E9395",48),.014)
    glint(.343,.804,.83,.018,paint("678893",36),-.018)
    glint(-.582,-.418,-.118,.014,paint("FED396",64),-.016)
    for sign in [-1,1]:
        for i in range(3):
            s=(.819+i*.028)*sign
            glint(s-.008,s+.008,-.31,.049 if not i else .031,ALLOY)


def crown(m):
    # The dark lower lamination is continuous underneath the two white
    # shells. A thin mechanical seam separates the removable crown.
    a = np.linspace(0,tau,56,endpoint=False)
    z = [153.4,154.2,155,156.1,158,160.3,162.4,165,168,171,175,178,180,
         182,183.5,185,186.4,187.4,188.3,189.1,189.52,189.8,190]
    m.surface([skin(a,h) for h in z],CREAM,caps=True)
    # Left and right kidney plates wick condensation to the comms blocks.
    for i in [-1,1]:
        with m.at(matrix=np.diag([1,i,1])):
            a=np.linspace(.61,2.86,30)
            rows=[]
            for t in [0,.12,.7,1]:
                rows.append(skin(a,157.4+3.35*np.sin(a*.8)+4.28*t+.52*np.cos(3*a),
                                 .2+.42*np.sin(pi*t)))
            m.surface(rows,[NAVY,CERAMIC,CERAMIC,CERAMIC],wrap=False)
            # Locking seam under the brow, raked up toward the temple.
            a=np.linspace(1.2,3.14,25)
            m.surface([skin(a,179.27+1.78*np.sin(a)+d,.17)
                       for d in [0,.29]],MID,wrap=False)
            m.surface([skin(a,179.71+1.78*np.sin(a)+d,.15)
                       for d in [0,.43]],CERAMIC,wrap=False)
    # Two offset bands continue over the crown from front to nape.
    # Follow the cross section at constant lateral distance to keep the
    # band width consistent across the whole crown.
    for y0,y1,c in [(-5.20,-3.48,ORANGE),(-2.96,-2.53,ORANGE)]:
        strip=[]
        for a in np.linspace(-1.06,1.90,50):
            # For each cross-section at fixed Y, march around the dome in XZ.
            y=np.linspace(y0,y1,6)
            lo=np.zeros_like(y)+2.
            hi=np.zeros_like(y)+24.
            for _ in range(19):
                r=(lo+hi)*.5
                x=.2+r*np.sin(a)
                z=174.45+r*np.cos(a)
                rx,ry,x0=SKULL(np.minimum(z,190.)).T
                inside=(((x-x0)/rx)**2+(y/ry)**2<1)&(z<190.)
                lo=np.where(inside,r,lo)
                hi=np.where(inside,hi,r)
            strip.append(np.stack((.2+(lo+.125)*np.sin(a),y,
                                   174.45+(lo+.125)*np.cos(a)),axis=-1))
        m.surface(strip,c,wrap=False,flip=True)


def ear(m, right):
    """Compact headset with a side latch and a stepped hearing diaphragm."""
    with m.at((-.95,13.93,172.2),Y,-X):
        panel(m,(0,-.73,0),(12.84,14.84,1.83),BLACK,(3.85,2.34,3.5,2.1),.35,through=True)
        panel(m,(.18,-.85,.92),(12.07,14.1,1.),CERAMIC,(3.7,2.6,3.1,2.21),.23)
        panel(m,(.22,-.77,1.33),(11.53,13.64,.93),CREAM,(3.27,2.26,3.29,1.98),.27)
        m.disc((-.41,1.26,1.84),Z,4.06,.55,BLACK,.14,24,caps=(False,True))
        m.disc((-.41,1.26,2.10),Z,3.56,.53,ALLOY,.17,24,caps=(False,True))
        m.disc((-.41,1.26,2.35),Z,3.09,.53,NAVY,.13,24,caps=(False,True))
        m.ring((-.41,1.26,2.65),Z,2.57,2.21,.21,COPPER,0.,24)
        m.disc((-.41,1.26,2.7),Z,1.84,.36,STEEL,.08,16,caps=(False,True))
        for j in [-1,0,1]:
            rule(m,-.41,1.26+j*.54,2.96,1.67 if j else 2.11,.26,BLACK)
        panel(m,(1.1,-4.34,1.87),(6.07,1.84,.51),INK,.36,.12)
        for j in range(3):
            rule(m,.49+j*.87,-4.31,2.2,.57,.8,TEAL if j else MINT,.18)
        rule(m,-.3,-6.3,1.88,5.71,.56,ORANGE)
        for x,y in [(-4.2,-2.33),(4.27,2.36),(4.54,-2.75)]:
            stud(m,(x,y,1.84),Z,.34,STEEL,slot=True)
    # A low tunnel carries the inspection lamp on the working side and
    # a narrower camera on the free side. No stem or antenna above the dome.
    with m.at((-2.4,12.04,180.92),(.0,.877,.48),-X):
        panel(m,(0,0,.21),(11.39,3.84,2.45),MID,(1.34,.85,1.41,.73),.34,through=True)
        panel(m,(.1,0,1.43),(10.61,3.33,.73),ORANGE if right else CERAMIC,.83,.16)
        panel(m,(.28,0,1.79),(6.49,1.1,.36),NAVY,.36,.12)
        for j in [-1,1]:
            stud(m,(j*4.02,0,1.88),Z,.35,BLACK)
        with m.at((-5.53,0,.21),-X,Y):
            panel(m,O,(3.12,2.38,.69),BLACK,.56,.18)
            if right:
                for y in [-.58,.58]:rule(m,y,0,.42,.85,1.29,ICE)
            else:
                m.disc((0,0,.45),Z,.92,.36,ALLOY,.13,12)
                m.disc((0,0,.69),Z,.68,.24,PETROL,.08,12)


def helmet():
    m=Mesh("helmet")
    crown(m)
    visor(m)
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            ear(m,side>0)
            # Rib near jaw pivot and the recessed strap attachment.
            with m.at((10.53,10.13,160.5),(.49,.79,-.32),(-.78,.53,0)):
                panel(m,O,(6.47,4.91,1.61),NAVY,1.17,.32,through=True)
                panel(m,(0,0,.84),(5.68,4.22,.75),CERAMIC,.95,.2)
                for k in [-1,0,1]:
                    rule(m,k*1.25,0,1.30,.61,2.3,SEAL,.59)
    # The chin intake is a compact faceted filter, recessed below the lens.
    with m.at((16.54,0,159.04),(.92,0,-.39),Y):
        panel(m,O,(14.8,5.92,2.35),CERAMIC,(2.12,2.12,1.22,1.22),.48,through=True)
        panel(m,(0,.17,1.07),(13.83,5.16,1.18),CREAM,(1.88,1.88,.98,.98),.28)
        panel(m,(0,.52,1.64),(9.38,2.44,.43),NAVY,.74,.11)
        for j in [-1,0,1]:
            rule(m,0,.52+.54*j,1.96,6.54 if j else 7.38,.25,STEEL)
        rule(m,0,-1.42,1.75,4.52,.39,ORANGE)
        for s in [-1,1]:stud(m,(5.58*s,.18,1.71),Z,.38,STEEL,slot=True)
    # Rear service hatch. The amber end of the beacon marks starboard.
    with m.at((-14.73,0,171.17),-X,-Y):
        panel(m,(0,0,-.75),(17.2,14.64,2.63),MID,(3.39,3.39,2.56,2.56),.58,through=True)
        panel(m,(0,0,.23),(16.9,14.29,1.89),CERAMIC,3.19,.48)
        panel(m,(0,.14,.94),(15.92,13.67,1.21),CREAM,2.81,.27)
        panel(m,(0,2.3,1.51),(13.62,2.62,.67),BLACK,.62,.17)
        for x,w,c in [(-4.5,1.25,FIRE),(.83,7.68,MINT)]:
            rule(m,x,2.3,1.93,w,.63,c)
        for side in [-1,1]:
            stud(m,(side*5.91,-2.26,1.64),Z,.38,MID,slot=True)
        serial(m,"01",(2.61,-2.02,1.65),2.41,MID)
        for j in range(4):
            rule(m,-3.95+.69*j,-1.96,1.65,.33,2.32,ALLOY,.51)
        rule(m,0,-5.47,1.65,8.65,.45,ORANGE)
    return m


if __name__ == "__main__":
    helmet().save()
