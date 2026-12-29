"""Fleet finishes. RGB is sRGB. The fourth byte encodes roughness or glow."""
from geometry import paint

# Mineral ceramic topcoat, substrate and exposed edge.
CERAMIC = paint('E6E5D9', .56)
PORCELAIN = paint('F2F2EA', .52)
PEARL = paint('C3CBC8', .56)
ASH = paint('929D9B', .61)
STONE = paint('B9B09F', .64)
# Powder-coated castings, bare steel, black oxide, composite.
VOID = paint('080E12', .83)
BLACK = paint('111A20', .61)
INK = paint('1C272D', .59)
CARBON = paint('253139', .66)
GRAPHITE = paint('35424A', .54)
STEEL = paint('53636B', .43)
TITANIUM = paint('75858A', .35)
ALLOY = paint('ADBCBB', .32)
CHROME = paint('CCD6D3', .22)
RUBBER = paint('171C20', .84)
TREAD = paint('2A3033', .83)
# Electroformed copper, heat staining, insulator, safety enamel.
COPPER = paint('B7734E', .38)
BRONZE = paint('794432', .47)
BRASS = paint('DEA673', .31)
ORANGE = paint('F26527', .49)
TANG = paint('FF8D37', .43)
RUST = paint('AF3C20', .54)
# Flight surfaces, service markings and lamps.
PETROL = paint('123F48', .45)
OCEAN = paint('16636D', .42)
JADE = paint('138C90', .45)
TEAL = paint('2EB9B5', .4)
GLASS = paint('0B1924', .14)
AQUA = paint('48ECE2', glow=.85)
ICE = paint('B2F1FA', glow=1.65)
WHITE = paint('FFF3D8', glow=1.65)
RED = paint('FE4027', glow=1.2)
AMBER = paint('FF882A', glow=.95)
