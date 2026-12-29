"""An open turbine vacuum with a flared scoop and a tandem axial extractor."""
from hardware import *


def turbine():
    m=Mesh("tool2spin")
    propeller(m,29.,2.97,8.47,4.68,count=13,turn=32.,c=ALLOY,trim=TEAL)
    with m.at((29,0,7),X,Y):
        m.disc((0,0,-3.42),Z,2.61,1.38,CERAMIC,.41,20)
        m.disc((0,0,-4.14),Z,2.11,.62,TEAL,.13,20)
        stud(m,(0,0,-4.46),-Z,1.32,STEEL,slot=True)
        m.ring(O,Z,9.74,9.08,2.32,NAVY,.14,32)
        m.ring((0,0,-1.14),Z,9.72,9.31,.53,TEAL,.09,32)
    return m


def scoop(m):
    """Anti-scuff rubber lip, lip seal, and a replaceable comb filter."""
    with m.at((0,0,7),X,Y):
        cover=[(46.32,4.38,4.11),(48.15,5.42,4.27),(53.21,8.21,4.34),
               (58.13,11.41,4.47),(62.62,13.75,4.76),(65.61,14.42,4.84),
               (66.87,14.43,4.71),(67.04,13.56,3.76),(65.14,13.13,3.68),
               (62.16,12.06,3.51),(58.46,9.91,3.38),(52.53,6.73,3.14),
               (47.07,4.18,3.21)]
        m.loft(cover,[STEEL]+[CREAM]*5+[CERAMIC,NAVY,MID,SEAL,SEAL,SEAL,SEAL],
               36,3.74,caps=False,loop=True)
        m.ring((0,0,65.68),Z,(14.84,5.29),(13.91,4.36),1.77,TEAL,.19,36,power=3.74)
        m.ring((0,0,67.03),Z,(14.91,5.43),(13.03,3.61),1.94,NAVY,.34,36,power=3.74)
        m.ring((0,0,67.53),Z,(13.25,3.81),(12.82,3.41),.69,ALLOY,.09,36,power=3.74)
        m.disc((0,0,55.21),Z,(8.31,3.77),1.61,BLACK,.33,28,power=3.74)
        for j in range(-8,9):
            x=j*1.39
            m.box((x,0,63.04-.17*abs(j)),(.34,7.37-.93*(abs(j)==8),3.46),
                  STEEL,.13,.071,1)
        for j in [-1,1]:
            m.box((0,j*2.64,60.34),(22.06,.42,.83),MINT,.18,.09,1)
    with m.at((58.61,0,11.61),(-.051,0,1.),Y):
        panel(m,O,(15.81,9.17,1.23),CERAMIC,(1.11,1.11,3.59,3.59),.29,through=True)
        panel(m,(0,.21,.63),(13.76,7.43,.62),NAVY,(.97,.97,2.54,2.54),.13)
        rule(m,0,-1.61,1.02,10.81,1.12,TEAL)
        for j in range(3):rule(m,(j-1)*1.73,1.47,1.04,.83,2.08,ALLOY,-.72)
    for side in [-1,1]:
        with m.at((60.21,side*11.78,7.11),(-.47,.89*side,0),-X):
            panel(m,O,(9.88,5.23,1.91),NAVY,1.18,.27,through=True)
            panel(m,(.29,0,.96),(6.86,3.22,.61),STEEL,.61,.11)
            rule(m,.07,0,1.33,3.81,.87,ORANGE)


def vacuum():
    m=Mesh("tool2")
    handpiece(m,2,OCEAN)
    shaft(m,12.17,23.61,2.14,NAVY,.22)
    coupling(m,15.72,2.86,TEAL)
    shaft(m,19.56,23.49,2.56,ALLOY,.13)
    # Wide annular nacelle. The blades are visible from the operator's
    # side of the machine. The lower saddle carries the power connection.
    with m.at((0,0,7),X,Y):
        profile=[(22.11,11.26),(22.66,12.01),(24.31,12.47),(29.73,12.66),
                 (33.38,12.53),(36.33,11.96),(37.72,10.74),(36.13,9.86),
                 (33.37,10.33),(28.22,10.36),(23.68,10.37),(22.21,10.66)]
        m.loft(profile,[STEEL,CERAMIC,CREAM,CREAM,CREAM,CERAMIC,NAVY,
                        SEAL,SEAL,SEAL,NAVY,ALLOY],40,caps=False,loop=True)
        m.ring((0,0,22.86),Z,12.48,10.19,2.31,OCEAN,.31,40)
        m.ring((0,0,21.88),Z,11.79,10.84,.82,MINT,.18,40)
        bolt_circle(m,(0,0,21.61),-Z,12.,8,.25,NAVY,22.5)
        m.ring((0,0,33.61),Z,12.87,11.96,1.39,NAVY,.19,36)
        m.ring((0,0,34.71),Z,12.58,11.81,.93,ORANGE,.16,36)
        m.loft([(33.61,10.44),(35.49,11.41),(37.48,10.83),(39.67,8.38),
                (41.44,5.65),(42.34,4.76)],NAVY,32)
        for side in [-1,1]:
            with m.at(matrix=np.diag([side,1,1])):
                path=curve((2.94,-.07,10.31),(6.49,-3.21,14.78),
                           (6.38,-10.04,16.62),(5.34,-10.24,23.21),count=9)
                sweep(m,path,1.42,.96,MID,u=X)
                sweep(m,path[1:-1]+V(.73,-.42,0),.77,.42,ORANGE,u=X)
                with m.at((12.19,.16,29.08),X,Y):
                    panel(m,O,(10.63,8.04,2.27),CERAMIC,1.79,.31,through=True)
                    panel(m,(0,0,1.14),(9.31,6.67,.83),NAVY,1.32,.21)
                    vents(m,(0,0,1.63),Z,6.92,4.07,5,u=X,inside=STEEL,lip=ALLOY)
                with m.at((8.52,8.76,29.03),(.69,.72,0),Z):
                    panel(m,O,(8.04,7.41,1.79),NAVY,1.23,.26,through=True)
                    panel(m,(0,0,.91),(7.31,6.52,.64),CREAM,.91,.14)
                    for k in [-1,0,1]:
                        rule(m,0,k*1.17,1.31,4.41,.53,TEAL)
    with m.at((29.3,0,19.38)):
        panel(m,O,(9.04,7.36,1.4),CERAMIC,1.54,.27,through=True)
        meter(m,O+Z*.75,Z,7.13,2.53,u=Y,count=6,lit=5)
    shaft(m,41.37,47.39,4.14,MID)
    for i in range(4):
        shaft(m,41.56+i*1.41,42.56+i*1.41,4.99-.07*i,TEAL if i==0 else STEEL,.21)
    scoop(m)
    return m


def tandem_rotor():
    """Two axial stages on one shaft. Both turn around the same rig axis."""
    m=Mesh("tool5spin")
    shaft(m,30.34,51.32,2.33,NAVY,.3)
    for x,twist,c in [(34.81,32.,TEAL),(47.07,-28.,ORANGE)]:
        propeller(m,x,3.04,8.55,4.69,count=11,turn=twist,c=STEEL,trim=c)
        m.ring((x,0,7),X,9.87,9.06,2.41,NAVY,.17,32)
        m.ring((x,0,7),X,10.01,9.64,.85,c,.09,32)
    m.disc((41.,0,7),X,3.41,5.85,COPPER,.31,18)
    for j in [-1,0,1]:shaft(m,40.61+1.49*j,41.21+1.49*j,3.68,STEEL,.11,n=16)
    return m


def bell(m,side):
    # Two independent dust inlets feed the same twin-stage compressor.
    with m.at((0,8.31*side,7),X,Y):
        m.loft([(51.92,4.09,4.54,-4.05*side,0),
                (54.64,5.66,5.91,-3.1*side,0),(57.82,6.38,6.31,-1.21*side,0),
                (61.23,7.11),(66.09,7.23),(69.21,7.47),(72.42,7.81),
                (72.44,6.56),(69.11,6.24),(64.82,5.78),(60.11,5.43),
                (56.71,4.42,4.61,-1.58*side,0),(52.17,3.71,3.97,-4.05*side,0)],
               [STEEL,CERAMIC,CERAMIC,CREAM,CREAM,CREAM,CREAM,
                MID,INK,BLACK,BLACK,SEAL,SEAL],28,caps=False,loop=True)
        m.ring((0,0,72.82),Z,8.11,6.29,2.36,ORANGE,.38,28)
        m.ring((0,0,73.52),Z,7.17,6.01,.82,STEEL,.18,28)
        m.ring((0,0,69.24),Z,7.78,7.16,1.2,NAVY,.13,28)
        # Recessed stationary debris grid and non-rotating inlet guide vanes.
        m.disc((0,0,62.78),Z,6.25,1.41,SEAL,.24,24)
        m.ring((0,0,65.31),Z,5.61,5.09,.77,MINT,.11,24)
        for a in range(0,360,45):
            with m.at(matrix=rot(Z,a)):
                with m.at((3.34,0,68.13),matrix=rot(X,23.)):
                    panel(m,O,(5.51,.61,3.78),STEEL,.19,.09,through=True)
        m.loft([(63.37,1.41),(67.93,1.87),(69.47,1.58),(71.71,.86)],MID,16)
        stud(m,(0,0,71.86),Z,.74,COPPER)
        with m.at((0,7.03,64.11),Y,X):
            panel(m,O,(7.31,9.23,.99),NAVY,.91,.21,through=True)
            vents(m,(0,0,.59),Z,5.31,5.82,4,u=X,inside=ALLOY,lip=STEEL)


def extractor():
    m=Mesh("tool5")
    handpiece(m,5,ORANGE,MID)
    m.turned((0,0,7),X,[(10.61,2.69,2.36,0,1.2),(14.02,4.21,4.09),
             (20.61,5.51,5.37),(23.08,6.01,5.52),(27.03,8.77,8.44),
             (29.42,9.57,9.42)],CREAM,24,2.46,u=Y)
    shaft(m,16.31,18.29,5.46,NAVY,.23,power=2.41)
    shaft(m,17.31,18.46,5.58,ORANGE,.17,power=2.41)
    shaft(m,26.27,29.86,10.84,NAVY,.37,n=32)
    shaft(m,27.62,29.42,11.31,ORANGE,.34,n=32)
    shaft(m,51.77,54.92,10.89,MID,.29,n=32)
    shaft(m,52.18,53.44,11.16,TEAL,.19,n=32)
    m.ring((41.,0,7),X,12.04,10.82,3.59,CERAMIC,.29,32)
    m.ring((41.,0,7),X,12.14,11.61,1.48,NAVY,.11,32)
    with m.at((0,0,7),X,Y):
        for k in range(6):
            with m.at(matrix=rot(Z,60*k+30)):
                with m.at((11.42,0,40.89),X,Z):
                    panel(m,O,(29.12,3.52,1.69),NAVY,.91,.24,through=True)
                    panel(m,(0,0,.92),(26.61,2.92,.62),CREAM,.61,.11)
                    rule(m,0,0,1.32,19.71,.56,COPPER)
                    for side in [-1,1]:stud(m,(11.53*side,0,1.34),Z,.36,MID,slot=True)
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            path=curve((12.04,3.32,8.53),(15.69,8.08,7.67),
                       (17.61,9.57,7.42),(22.81,9.64,7.34),
                       (27.61,9.77,7.04),count=14)
            ribbed(m,path,.91,NAVY,STEEL,count=14,n=8)
            path=curve((26.51,9.13,6.92),(31.51,13.83,7.61),
                       (38.83,14.19,7.61),(49.34,13.71,7.42),
                       (58.61,11.47,7.44),count=18)
            m.tube(path,.97,COPPER,10)
            for k in [2,7,14]:m.beam(path[k],path[k+1],1.26,MID,12,.16)
        bell(m,side)
    # Central tie connects the two apertures and guards the splitter.
    panel(m,(63.21,0,7.1),(16.57,4.11,6.82),NAVY,.91,.27,through=True)
    panel(m,(63.32,0,10.51),(15.19,3.12,.78),ALLOY,.61,.16)
    rule(m,63.34,0,10.98,10.88,.88,ORANGE)
    return m
