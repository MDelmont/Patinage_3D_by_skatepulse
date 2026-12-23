"""Prises des spirales en Y et Biellmann. Tables propres, indépendantes des pirouettes."""
from rig import *
from postures import bras_debout, corps_debout, prise_dorsale, prise_laterale
from socle_pirouette import contact

# Carre, bascule et point de contact de la lame porteuse avant le placement sur la courbe.
APPUI = (-5.0, 5.149985459716063, -0.115)

Y_LATERAL = {
    # Repères en centièmes de seconde.
    'prise': 94, 'montee': 176,
    'deux_mains': 266,          # au-delà de la montée, une seule main tient la bottine
    # temps, cuisse, genou, ouverture, pointe
    'jambe': (
        (0,59,80,28,30),
        (42,92,98,36,29),
        (73,119,108,42,26),
        (94,134,95,52,24),
        (127,142,54,60,25),
        (176,135,2.1,69,26),
    ),
    # temps, avant, côté, torsion, inclinaison, bassin x, bassin y
    'buste': (
        (0,4,0,0,2,0.014,0.067),
        (55,18,-6,-10,8,0.029,0.093),
        (94,24,-10,-14,14,0.042,0.105),
        (129,8,-9,-7,15,0.063,0.078),
        (176,-1,-4,-1,12,0.052,0.044),
    ),
    # temps, x, y, z avant la prise
    'main_G': (
        (0,0.279,-0.19,0.33),
        (65,0.447,-0.04,0.214),
        (94,0.49,0.091,0.042),
        (176,0.369,0.008,0.36),
        (218,0.168,-0.19,0.427),
        (266,-0.125,-0.22,0.376),
    ),
    # temps, x, y, z avant la prise
    'main_D': (
        (0,-0.335,-0.23,0.246),
        (43,-0.448,-0.19,-0.038),
        (68,-0.231,-0.266,-0.28),
        (94,-0.208,-0.264,-0.277),
    ),
}

BIELLMANN = {
    # Repères en centièmes de seconde.
    'prise': 65, 'deux_mains': 119, 'fin': 168,
    # temps, avant, côté, torsion, tête, avancée du bassin, inclinaison
    'buste': (
        (0,-48,-6,-8,-33,-0.105,4),
        (43,-43,-8,-10,-31,-0.093,5),
        (65,-39,-9,-11,-24,-0.078,7),
        (97,-25,-6,-5,-12,-0.048,10),
        (119,-11,-3,-1,0,-0.024,14),
        (168,4,0,0,-7,0.006,19),
    ),
    # temps, cuisse, tibia, ouverture, pointe
    'jambe': (
        (0,46,99,31,26),
        (40,58,120,21,24),
        (65,73,137,15,21),
        (97,96,164,9,21),
        (119,116,179,4,23),
        (168,147,185,0,28),
    ),
    # temps, x, y, z avant la prise
    'main_G': (
        (0,0.388,0.133,0.3),
        (50,0.46,0.106,0.181),
        (79,0.372,0.253,0.251),
        (104,0.168,0.346,0.314),
        (119,0.082,0.33,0.32),
    ),
    # temps, x, y, z avant la prise
    'main_D': (
        (0,-0.446,0.196,0.025),
        (37,-0.31,0.282,-0.141),
        (65,-0.1,0.306,-0.142),
    ),
}

def depart():
    """Corps redressé, bras en couronne, avant de lever la jambe."""
    d=corps_debout(*contact(*APPUI),(.006,.046,7),(.8,-.4,0,0),(.115,-.147,.291,49,-8))
    bras_debout(d,(.151,-.087,.436,0),1.,1.)
    return d

def y_lateral(i):return prise_laterale(Y_LATERAL,i,contact(*APPUI),depart())
def biellmann(i):return prise_dorsale(BIELLMANN,i,contact(*APPUI))
