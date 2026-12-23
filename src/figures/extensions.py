"""Variations debout avant. Prise de la bottine en Y, puis extension en I.
Temps locaux en centièmes, positions en mètres. Même rig pour les deux appuis.
"""
from functools import lru_cache
from rig import *
from transitions import rotate_pose
from footwork import back
from assemblage import sweep
from postures import prise_laterale
import debout
import socle_pirouette as socle

EXTENSION = {
    # Repères en centièmes de seconde.
    'prise': 94, 'montee': 176, 'deux_mains': 266, 'fin': 288,
    # Écarts ajoutés entre le Y et le I.
    'redresser_jambe': (36,-.9,-53,-3),
    'redresser_buste': (-6,9,1,-2,-.031,.003),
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
RAISE,END,FIRST=(EXTENSION[k] for k in ('montee','fin','prise'))
SECOND=EXTENSION['deux_mains']-RAISE

@lru_cache(None)
def extension(i):return prise_laterale(EXTENSION,i,socle.point(3.40),debout.upright(3.))

def pose(t,vertical=False):
    # Les deux ailes du mouvement reprennent les repères exacts de la debout.
    n=END if vertical else RAISE
    period=.69 if vertical else .80
    rate=360/period
    hold=3.+n/100
    end=hold+period*3
    turn=sweep(n,0,n,600.,rate)/100
    onset=debout.angle(3.)
    opening=onset+turn+1080.
    if t<=3.:return debout.pose(t)
    if t>=end+n/100:
        return rotate_pose(debout.pose(4.80+t-end-n/100),opening+turn-debout.angle(4.80),O)
    if t<hold:
        angle=onset+sweep(t-3.,0,n/100,600.,rate)
    elif t<end:
        angle=onset+turn+rate*(t-hold)
    else:
        angle=opening+sweep(t-end,0,n/100,rate,600.)
    i=min(n,round(100*(t-3.)),round(100*(end+n/100-t)))
    return rotate_pose(extension(i),angle,O)

def build(emit):
    clips={}
    for tag,a,b,grip in [('side',0,RAISE,FIRST),('vertical',RAISE,END,SECOND)]:
        rows=[extension(i) for i in range(a,b+1)]
        for rev in (False,True):
            name='style-'+('back-' if rev else 'front-')+tag
            poses=[back(p) for p in rows] if rev else rows
            emit(name,poses,None,None,dict(kind='style',gripFrame=grip))
            clips['&'+name[6:]]=name
    return clips
