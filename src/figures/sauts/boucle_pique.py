"""Boucle piqué. Appel arrière extérieur droit, piqué gauche."""
from rig import *
from membres import SIDES, TIP, arc, complete, interpoler_appui, leg, move, slerp, transform
from sauts.moteur import Saut, geste, rotation_ajoutee

# Les temps des tables du geste complet sont en secondes. Zéro est le dernier
# contact avec la glace et 0,52 la réception. Le vol est étiré à la durée
# demandée par la fiche. Modifier une table ici touche tous les niveaux de cette
# famille. Pour un seul saut, utiliser le champ « gestes » de sa fiche.
# Avant le décollage, les tables « elan_ » règlent le bassin et les patins. Leurs clés
# négatives dans les tables générales n'ont alors pas d'effet visible.
GESTES = {
    'pointe_G': (.079,.062,0),
    'depart': (0,.038,1.055),    # bassin au décollage, m
    'avance_bassin': 25,         # degrés rattrapés au début du vol
    'pointe': (-.123,.042,0),
    # Vitesse (m/s) et rayon (m) de la courbe.
    'courbe_appel': (3.58,9.6),
    'courbe_sortie': (3.58,9.6),
    'vitesse': 3.48,             # vitesse horizontale en vol, m/s
    'impulsion': 660,            # rotation au départ, degrés/s
    'ouverture': .81,            # fraction du vol où la réception se prépare
    # Silhouette plus ouverte des simples.
    'simple': dict(bras=(.047,-.37,-.127), jambe=(.026,-.197,-.72), pied=(39,0,15), dosage=.79),
    # temps, x, y, hauteur, orientation
    'elan_bassin': (
        (-1.62,-.03,.032,.958,-5),
        (-1.22,-.047,.063,.922,-2),
        (-.84,-.054,.046,.948,4),
        (-.52,-.048,.078,.881,6),
        (-.32,-.037,.102,.817,2),
        (-.235,-.024,.103,.810,-3),
        (-.16,-.021,.096,.835,-2),
        (-.10,-.016,.071,.876,12),
        (-.06,-.013,.051,.923,30),
        (-.03,-.008,.042,.98,53),
        (0,0,.038,1.055,85),
        (.08,0,.038,1.285,181),
    ),
    # temps, x, y, z, pointe, orientation du patin gauche
    'elan_piqueur': (
        (-1.62,.206,.28,-.713,37,11),
        (-1.16,.176,.41,-.663,45,17),
        (-.85,.158,.226,-.706,30,11),
        (-.54,.207,.421,-.604,43,17),
        (-.35,.248,.497,-.52,56,21),
        (-.25,.182,.549,-.523,62,15),
        (-.16,.121,.528,-.605,59,9),
        (-.104,.118,.282,-.65,56,12),
        (-.06,.112,.166,-.712,54,30),
        (-.03,.085,.081,-.76,53,49),
        (0,.056,-.083,-.83,55,74),
        (.054,.01,-.11,-.84,52,124),
    ),
    # temps, bascule, carre, rotation, x, y, levée du patin droit
    'elan_porteur': (
        (-1.62,0,-9,0,-.023,0,0),
        (-.84,0,-10,0,-.025,0,0),
        (-.34,0,-13,0,-.032,0,0),
        (-.16,0,-12,0,-.03,.012,0),
        (-.11,-1,-9,3,-.03,.035,0),
        (-.06,-5,-5,13,-.049,.101,0),
        (-.034,4,-3,31,-.081,.144,.029),
        (-.016,16,-1,50,-.113,.143,.052),
        (0,29,0,69,-.139,.132,.075),
        (.05,36,0,124,-.142,.038,.17),
    ),
    # temps, buste avant, buste côté, orientation du bassin, torsion, tête, menton
    'corps': (
        (-2,7,6,0,-12,-32,-4),
        (-1.47,5,8,2,-23,-45,-6),
        (-1,7,8,0,-35,-42,-6),
        (-.53,13,9,-7,-45,-21,-9),
        (-.32,16,8,-11,-42,-3,-9),
        (-.16,15,7,-8,-21,14,-10),
        (-.09,12,4,5,7,17,-8),
        (-.04,7,2,31,26,12,-5),
        (0,3,0,60,35,3,-2),
        (.065,1,0,122,22,0,-1),
        (.145,0,-1,216,6,0,-1),
        (.275,0,-1,398,1,0,0),
        (.41,0,-1,580,-9,-3,-1),
        (.466,3,-2,646,-18,-9,-2),
        (.52,9,-4,697,-30,-12,-7),
        (.60,15,-9,719,-41,-13,-10),
        (.72,20,-11,727,-34,-10,-15),
        (1.03,20,-10,726,-22,14,-20),
        (1.62,16,-8,723,-10,32,-21),
        (2.35,12,-8,720,6,30,-15),
        (2.8,8,-6,718,16,6,-13),
    ),
    # temps, côté, avant, hauteur
    'bassin_appel': (
        (-2,.038,.007,.982),
        (-1.6,.062,.032,.946),
        (-1,.055,.012,.980),
        (-.61,.062,.042,.925),
        (-.245,.071,.084,.832),
        (-.16,.06,.085,.847),
        (-.105,.050,.064,.874),
        (-.05,.039,.037,.951),
        (0,.021,.014,1.055),
        (.1,.018,0,1.29),
    ),
    # temps, côté, avant, hauteur. La clé 0,52 est le point de contact et reste fixe.
    'bassin_reception': (
        (.42,.09,.007,1.26),
        (.52,.091,.009,1.012),
        (.574,.057,.063,.889),
        (.667,-.031,.126,.795),
        (.76,-.044,.115,.806),
        (1.04,-.050,.086,.854),
        (1.5,-.047,.042,.923),
        (2.16,-.062,.026,.964),
        (2.8,-.028,.018,.929),
    ),
    # temps, carre, bascule, rotation
    'lame_G': (
        (-2,8,0,0),
        (-1,11,0,0),
        (-.22,13,0,0),
        (-.16,13,0,0),
        (-.112,9,0,2),
        (-.072,6,8,9),
        (-.041,2,23,26),
        (0,0,36,55),
        (.072,0,49,135),
        (.16,0,53,250),
    ),
    # temps, x, y, z, pointe, orientation (repère du bassin)
    'patin_G': (
        (-.075,.13,.016,-.71,8,-8),
        (0,.112,-.013,-.774,37,-3),
        (.065,.022,-.131,-.735,47,5),
        (.146,-.083,-.173,-.803,37,14),
        (.32,-.085,-.165,-.815,37,13),
        (.416,-.074,-.171,-.802,36,13),
        (.466,-.02,-.167,-.776,40,17),
        (.52,.186,-.103,-.731,32,28),
        (.579,.305,.001,-.612,34,41),
        (.68,.327,.44,-.476,57,38),
        (.81,.248,.645,-.498,66,21),
        (1.2,.224,.738,-.423,85,16),
        (1.74,.22,.716,-.458,84,19),
        (2.35,.206,.64,-.559,64,20),
        (2.8,.207,.50,-.638,48,17),
    ),
    # temps, x, y, z, pointe, orientation
    'patin_D_appel': (
        (-2,-.134,.239,-.741,27,-7),
        (-1.57,-.254,.423,-.67,44,-17),
        (-1,-.137,.103,-.748,22,-9),
        (-.70,-.167,.17,-.695,32,-9),
        (-.38,-.207,.581,-.609,57,-14),
        (-.267,-.217,.641,-.543,66,-16),
        (-.16,-.158,.599,-.622,60,-11),
        (-.094,-.126,.297,-.65,57,-2),
        (-.041,-.137,.081,-.722,56,15),
        (0,-.14,-.024,-.831,57,40),
        (.05,-.13,0,-.8,55,78),
    ),
    # temps, x, y, z, pointe, carre, orientation
    'patin_D': (
        (0,-.042,.149,-.828,57,0,-20),
        (.053,-.027,.073,-.850,52,0,-7),
        (.131,.008,.043,-.852,37,0,-5),
        (.388,.008,.043,-.852,37,0,-4),
        (.45,-.03,.026,-.846,31,-2,-1),
        (.52,-.092,-.008,-.829,17,-5,18),
        (.556,-.114,-.01,-.743,3,-8,10),
        (.596,-.108,-.036,-.707,0,-11,1),
        (.68,-.103,-.096,-.625,0,-13,0),
        (1.13,0,0,-.7,0,-12,0),
        (2.8,0,0,-.7,0,-10,0),
    ),
    # temps, x, y, z, coude (repère du buste)
    'main_G': (
        (-2,.456,-.263,-.104,0),
        (-1.54,.474,-.221,-.026,0),
        (-.97,.466,-.207,.092,0),
        (-.56,.459,-.229,.016,0),
        (-.286,.427,-.292,-.125,0),
        (-.16,.329,-.347,-.214,0),
        (-.07,.197,-.382,-.224,0),
        (0,.077,-.407,-.095,0),
        (.059,-.119,-.312,-.036,.1),
        (.13,-.219,-.173,-.060,.7),
        (.368,-.221,-.166,-.059,.7),
        (.439,-.171,-.252,-.099,.3),
        (.52,.31,-.311,-.185,0),
        (.64,.455,-.123,-.183,0),
        (.92,.515,.027,-.135,0),
        (1.43,.524,.028,.012,0),
        (2.07,.474,-.135,.19,0),
        (2.8,.467,-.108,.16,0),
    ),
    # temps, x, y, z, coude (repère du buste)
    'main_D': (
        (-2,.481,.071,-.201,0),
        (-1.61,.475,.118,-.115,0),
        (-1.12,.479,-.015,.031,0),
        (-.57,.465,.128,.03,0),
        (-.352,.428,.14,-.19,0),
        (-.23,.315,.049,-.402,0),
        (-.16,.195,-.155,-.39,0),
        (-.087,.052,-.323,-.336,0),
        (0,-.043,-.382,-.207,0),
        (.074,-.16,-.281,-.149,.3),
        (.151,-.193,-.178,-.167,.6),
        (.369,-.193,-.172,-.164,.6),
        (.447,-.102,-.249,-.236,.2),
        (.52,.263,-.318,-.227,0),
        (.661,.368,-.286,-.206,0),
        (.882,.437,-.247,-.159,0),
        (1.52,.493,-.159,-.103,0),
        (2.2,.468,.038,-.131,0),
        (2.8,.465,.076,-.217,0),
    ),
}

def appel(T, t):
    """Dehors arrière droit, piqué gauche, puis tirage du talon droit."""
    b,bz = arc(T['courbe_appel'],t)
    B = rot(z=bz)
    x,y,z,yaw = series(t,*T['elan_bassin'])
    P = b+B@V((x,y,z))
    hip = rot(z=bz+yaw)
    d = transform(complete(geste(T,t)),P,hip)
    # La pointe gauche reste fixe sur la glace après le contact.
    x,y,z,fp,ry = series(t,*T['elan_piqueur'])
    r = rot(fp,0,bz+ry)
    f = sm(-.23,-.16,t)
    foot = (P+B@V((x,y,z))).lerp(V(T['pointe_G'])-r@TIP,f)
    if t<-.16:
        h = P+hip@X*H
        if (foot-h).length>.857:foot = h+(foot-h).normalized()*.857
        foot.z = max(foot.z,floor(r)+.016*(1.-f))
    leg(d,1,'.G',foot,r)
    # La lame droite quitte la glace avant la pointe gauche.
    tilt,edge,turn,x,y,air = series(t,*T['elan_porteur'])
    r = B@rot(tilt,edge,turn)
    foot = b+B@V((x,y,floor(r)+air))
    leg(d,-1,'.D',foot,r)
    return d

def vol(saut, x):
    """Vol du 3T, départ depuis les deux jambes de l'appel."""
    T,duree = saut.gestes,saut.vol
    if x<=0:return appel(T,x)
    if x>=duree:return saut.reception(T,x-duree,saut.arrivee())
    u = clamp(x/duree)
    d = complete(geste(T,.52*u))
    P = V(T['depart'])+V((0,T['vitesse']*x,-saut.chute()*u+4.905*x*(duree-x)))
    spin = (saut.tours-2)*rotation_ajoutee(u)+T['avance_bassin']*(1-sm(0,.15,x))
    d = transform(d,P,rot(z=spin)@d['Bassin'].to_3x3())
    if x<.138:
        q = appel(T,0)
        ref = q['Bassin'].inverted()
        s = sm(0,.138,x)
        for side,k in SIDES:
            init = d['Bassin']@ref@q['Patin'+k]
            target = d['Patin'+k]
            leg(d,side,k,init.translation.lerp(target.translation,s),slerp(init,target,s))
    return d

def raccord(source, saut, lien):
    """Reprise sur le dehors arrière droit, d'une réception quelconque vers ce saut."""
    duree = lien['duration']
    ecart = .08+lien['lead']+duree
    # Superposer la courbe de sortie du premier saut et celle de l'appel.
    b,angle = arc(source.gestes['courbe_sortie'],ecart)
    point = source.arrivee()
    base = b+V((-.070+(point.x-.021),1.89+(point.y-1.899),0))
    M1 = tr(base,rot(z=angle))
    def pose(t):
        after = .08+t
        incoming = source.apres(after)
        outgoing = move(saut.relatif(after-ecart),M1)
        if t<=0:return incoming
        if t>=duree:return outgoing
        return interpoler_appui(incoming,outgoing,sm(0,duree,t))
    return pose

def creer(fiche):
    return Saut(fiche, GESTES, appel, vol=vol, depart=GESTES['depart'])
