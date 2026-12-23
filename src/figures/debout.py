"""Pirouette debout vers la gauche. Trois tours tenus, hors entrée et sortie."""
from rig import *
import socle_pirouette as socle
from assemblage import sweep
from postures import bras_debout, corps_debout
from transitions import rotate_pose, mix

# Les raccords extérieurs sont ceux du socle commun. Seule la partie centrée
# se joue sur une horloge différente. Le transfert droit est à 5,70 s.
START = 2.40
HOLD = 3.00
TURNS = 3
PERIOD = .60
OPEN = HOLD + PERIOD*TURNS
CHANGE = 5.70
SHIFT = socle.CHANGE - CHANGE
DURATION = round(8.80-SHIFT, 2)
RATE = 360/PERIOD

entry_rate = next(v for t,v in socle.speed if t==START)
end_rate = next(v for t,v in socle.speed if t==socle.CHANGE)
angle_in = socle.yaw(START)
angle_hold = angle_in + (HOLD-START)*(entry_rate+RATE)*.5
angle_open = angle_hold + 360*TURNS
angle_out = socle.yaw(socle.CHANGE) - 4*360
# Résoudre le premier palier d'ouverture, avec un freinage plus doux à la fin.
brake, release, release_rate = 5.04, 5.30, 190.
brake_rate = (2*(angle_out-angle_open) - RATE*(brake-OPEN)
              - release_rate*(CHANGE-brake) - end_rate*(CHANGE-release))/(release-OPEN)
assert RATE > brake_rate > release_rate > end_rate

def angle(t):
    if t<START:return socle.yaw(t)
    if t<HOLD:return angle_in+sweep(t,START,HOLD,entry_rate,RATE)
    if t<OPEN:return angle_hold+RATE*(t-HOLD)
    if t>=CHANGE:return socle.yaw(t+SHIFT)-4*360
    return (angle_open + sweep(t,OPEN,brake,RATE,brake_rate)
            + sweep(t,brake,release,brake_rate,release_rate)
            + sweep(t,release,CHANGE,release_rate,end_rate))

def upright(t):
    """Pose autour du centre fixe, dans le repère du bassin avant rotation."""
    def K(*keys):return series(t,*keys)
    # Le contact du rocker décrit un cercle de 41 mm de rayon.
    bassin = K((1.94,.053,.117,42),(2.32,.036,.10,32),(2.67,.019,.071,20),
                 (HOLD,.006,.046,7),(OPEN,.006,.046,7),
                 (5.14,.017,.065,17),(5.38,.026,.088,28),(5.66,.018,.112,37))
    buste = K((1.94,9,3,14,9),(2.33,6,2,12,3),
                         (2.70,3,1,5,0),(HOLD,.8,-.4,0,0),(OPEN,.8,-.4,0,0),
                         (5.12,2,-1,-5,-4),(5.55,7,-4,-12,-12))
    # La jambe droite balaie l'extérieur, se croise devant le tibia gauche
    # puis remonte avant de s'ouvrir. La pointe libre reste hors de la glace.
    libre = K(
        (1.94,-.535,.263,.35,50,-32),(2.19,-.504,-.152,.34,31,-35),
        (2.44,-.308,-.363,.389,23,-23),(2.66,-.061,-.277,.46,42,-14),
        (2.83,.061,-.195,.402,55,-11),(HOLD,.115,-.147,.291,49,-8),
        (OPEN,.115,-.147,.291,49,-8),(5.02,-.023,-.235,.397,49,-12),
        (5.25,-.237,-.161,.369,35,-24),(5.51,-.224,.076,.25,17,-16),
        (5.68,-.154,.151,.208,9,-7))
    d = corps_debout(*socle.point(3.40),bassin,buste,libre)
    arms(d,t)
    return d

def arms(d,t):
    """Former une couronne arrondie, puis déployer les bras pour freiner."""
    mains=series(t,
        (1.94,.639,-.066,-.087,.052),(2.28,.577,-.268,-.054,.056),
        (2.51,.419,-.372,.087,.054),(2.76,.233,-.299,.32,.034),
        (HOLD,.151,-.087,.436,0),(OPEN,.151,-.087,.436,0),
        (5.01,.361,-.137,.411,.052),(5.29,.612,-.124,.195,.065),
        (5.56,.663,-.135,.002,.062),(5.95,.653,-.144,-.099,.044))
    curved=sm(2.42,HOLD,t)*(1-sm(OPEN,5.28,t))
    bras_debout(d,mains,curved,sm(2.64,HOLD,t))

def reference(t):
    # Retirer le lacet avant interpolation pour ne jamais changer le sens du tour.
    return rotate_pose(socle.pose(t),-socle.yaw(t),O)

def pose(t):
    t=min(DURATION,max(0.,t))
    if t<=1.94:return socle.pose(t)
    if t>=6.28:return socle.pose(t+SHIFT)
    if t<START:
        d=mix(reference(t),upright(t),sm(1.94,START,t))
    elif t<=5.26:
        d=upright(t)
    else:
        normal=reference(t+SHIFT)
        d=mix(upright(t),normal,sm(5.26,5.64,t)) if t<5.64 else normal.copy()
        # Garder les bras ouverts pendant le transfert. Le geste de sortie
        # retrouve ensuite exactement les bras de la glisse d'origine.
        arms(d,t)
        if t>5.76:d=mix(d,normal,sm(5.76,6.28,t))
    return rotate_pose(d,angle(t),O)
