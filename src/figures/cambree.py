"""Cambrée et montée en Biellmann, deux variations de la position debout.
La prise est construite dans le repère du patin, de la prise au lâcher.
"""
from functools import lru_cache
from rig import *
from transitions import rotate_pose
from positions import between
from footwork import back
from assemblage import connect, sweep
from postures import prise_dorsale
import debout
import socle_pirouette as socle

# Repères en centièmes. Le mouvement est lu à l'envers lors de l'ouverture.
ARCH=132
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
LIFT,CATCH,TWO=(BIELLMANN[k] for k in ('fin','prise','deux_mains'))

def arch(i):return prise_dorsale(BIELLMANN,i,socle.point(3.40))

@lru_cache(None)
def sweep_back(i):
    # Ouverture du genou vers l'extérieur avant de passer la jambe derrière.
    origin=debout.upright(3.)
    dest=arch(0)
    if i<=0:return origin
    if i>=ARCH:return dest
    mid=origin.copy()
    root=origin['Bassin'].translation
    upper=rot(-20,42,-10)
    lower=rot(80,34,-8)
    free=root-X*H
    knee=free-upper@Z*TH
    mid['Cuisse.D']=tr(free,upper)
    mid['Jambe.D']=tr(knee,lower)
    mid['Genou.D']=tr(knee,between(upper,lower,.5))
    mid['Patin.D']=tr(knee-lower@Z*SH,lower@rot(24))
    # Les deux interpolations décalées font traverser la pose intermédiaire
    # sans arrêter la jambe et sans la faire passer dans le genou d'appui.
    return connect(connect(origin,mid,sm(0,79,i),1),dest,sm(30,ARCH,i),1)

def pose(t,high=False):
    n=ARCH+(LIFT if high else 0)
    rate=360/(.76 if high else .72)
    hold=3.+n/100
    end=hold+(2.28 if high else 5.76)
    onset=debout.angle(3.)
    def turn(u):return sweep(u,0,n/100,600.,rate)
    middle=onset+turn(n/100)
    opening=middle+rate*(end-hold)
    if t<=3.:return debout.pose(t)
    if t>=end+n/100:
        return rotate_pose(debout.pose(4.80+t-end-n/100),opening+turn(n/100)-debout.angle(4.80),O)
    if t<hold:
        angle=onset+turn(t-3.)
    elif t<end:
        angle=middle+rate*(t-hold)
    else:
        angle=opening+sweep(t-end,0,n/100,rate,600.)
    i=min(n,round(100*(t-3.)),round(100*(end+n/100-t)))
    d=sweep_back(i) if i<=ARCH else arch(i-ARCH)
    return rotate_pose(d,angle,O)

def build(emit):
    # Deux passages réversibles se branchent sur la position debout.
    result={}
    for tag,n,fn in [('arch',ARCH,sweep_back),('lift',LIFT,arch)]:
        rows=[fn(i) for i in range(n+1)]
        for rev in (False,True):
            name='style-'+('back-' if rev else 'front-')+tag
            poses=[back(p) for p in rows] if rev else rows
            emit(name,poses,None,None,dict(kind='style',catchFrame=CATCH if tag=='lift' else None,
                                            bothFrame=TWO if tag=='lift' else None))
            result['&'+name[6:]]=name
    return result
