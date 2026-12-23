"""Entrée, appui et sortie communs aux pirouettes. Temps en secondes, unités en mètres.

Chaque position garde ainsi la même entrée et la même sortie, ce qui permet de
les combiner. La partie centrale appartient à chaque figure. Modifier ce fichier
touche toutes les pirouettes.
"""
from types import SimpleNamespace
from rig import *

CHANGE=7.12
# temps, carre, bascule, point de contact le long de la lame
CONTACT = (
    (0,8,0,-.013),
    (.7,12,.1,-.027),
    (1.21,17,.24,-.035),
    (1.50,16,.39,-.035),
    (1.66,6,1.3,-.085),
    (1.82,-3,3.8,-.115),
    (2.21,-6,5,-.115),
    (3.36,-5,5.15,-.115),
    (5.8,-5,5.1,-.115),
    (6.65,-4,4.7,-.115),
    (6.92,-3,3.2,-.115),
    (7.12,0,.7,-.085),
    (7.4,0,0,-.01),
)

ENTREE = {
    # temps, vitesse de rotation (degrés/s)
    'vitesse': (
        (0,22),
        (.64,45),
        (1.2,88),
        (1.6,163),
        (1.86,262),
        (2.4,363),
    ),
    # temps, tibia, cuisse, écart latéral
    'jambe_appui': (
        (0,15,20,.143),
        (.54,18,24,.185),
        (1.1,24,30,.231),
        (1.47,30,37,.224),
        (1.6,29,36,.168),
        (1.84,23,26,.093),
        (2.11,18,18,.112),
        (2.4,17,13,.091),
    ),
    # temps, élévation, balayage, genou, rotation, pointe
    'jambe_libre': (
        (0,29,9,10,-10,21),
        (.68,36,13,6,-14,24),
        (1.22,43,12,5,-16,22),
        (1.60,45,11,5,-13,22),
        (1.78,46,19,6,-15,21),
        (1.96,47,63,8,-20,20),
        (2.12,46,108,8,-22,19),
        (2.27,43,148,6,-19,20),
        (2.43,42,165,5,-15,21),
    ),
    # temps, buste avant, buste côté, torsion, tête, menton
    'buste': (
        (0,11,6,-16,24,-14),
        (.7,16,10,-21,31,-18),
        (1.44,18,11,-22,37,-19),
        (1.6,17,8,-12,33,-17),
        (1.9,10,4,14,12,-11),
        (2.21,8,3,18,-2,-7),
        (2.42,10,1,10,0,-9),
    ),
    # temps, x, y, z, coude
    'main_G': (
        (0,.395,-.32,-.069,0),
        (.81,.405,-.328,.013,0),
        (1.55,.426,-.298,-.02,0),
        (1.99,.495,-.066,-.095,0),
        (2.43,.423,-.295,-.106,0),
    ),
    # temps, x, y, z, coude
    'main_D': (
        (0,.481,.105,-.161,0),
        (.81,.478,.17,-.109,0),
        (1.55,.482,.172,.028,0),
        (1.90,.47,.128,-.134,0),
        (2.20,.42,-.238,-.134,0),
        (2.47,.371,-.337,-.105,0),
    ),
}

SORTIE = {
    # temps, vitesse de rotation (degrés/s)
    'vitesse': (
        (6.52,870),
        (6.68,810),
        (6.9,389),
        (7.12,45),
        (7.45,25),
        (8.8,18),
    ),
    # temps, tibia, cuisse, écart latéral
    'jambe_appui': (
        (6.54,10,7,.06),
        (6.74,7,5,.06),
        (6.925,12,11,.055),
        (7.12,20,23,.044),
        (7.3,30,33,.042),
    ),
    # temps, élévation, balayage, genou, rotation, pointe
    'jambe_libre': (
        (6.55,35,181,63,-3,19),
        (6.77,33,182,61,-3,18),
        (6.89,31,179,59,-3,17),
        (7.02,27,176,48,-4,10),
        (7.12,24,176,44,-4,0),
    ),
    # temps, buste avant, buste côté, torsion, tête, menton
    'buste': (
        (6.55,5,0,2,0,-4),
        (6.77,4,0,0,0,-3),
        (7.08,9,-3,-9,-18,-9),
        (7.42,17,-8,-24,0,-17),
        (7.94,19,-9,-15,12,-21),
        (8.46,14,-7,4,26,-18),
        (8.8,12,-5,10,24,-15),
    ),
    # temps, x, y, z, coude
    'main_G': (
        (6.54,-.178,-.192,-.084,.8),
        (6.79,-.193,-.177,-.078,.8),
        (7.10,.131,-.385,-.18,.1),
        (7.37,.464,-.119,-.205,0),
        (7.88,.516,-.02,-.029,0),
        (8.34,.493,-.043,.152,0),
        (8.80,.44,-.211,.159,0),
    ),
    # temps, x, y, z, coude
    'main_D': (
        (6.54,-.138,-.19,-.177,.71),
        (6.79,-.154,-.195,-.171,.69),
        (7.10,.146,-.361,-.219,.2),
        (7.37,.391,-.264,-.214,0),
        (7.88,.496,-.124,-.133,0),
        (8.34,.478,.085,-.153,0),
        (8.8,.449,.156,-.177,0),
    ),
}

# Clés de passage du socle seul. Elles fixent les tangentes et l'angle entre
# l'entrée et la sortie. Aucune position tenue ne les affiche.
PASSAGE = {
    # temps, vitesse de rotation (degrés/s)
    'vitesse': (
        (2.84,461),
        (3.4,625),
        (4.08,752),
        (5.16,734),
        (5.8,677),
        (6.13,699),
    ),
    # temps, tibia, cuisse, écart latéral
    'jambe_appui': (
        (2.66,24,28,.077),
        (2.98,33,57,.069),
        (6.06,38,77,.06),
        (6.28,27,42,.059),
    ),
    # temps, élévation, balayage, genou, rotation, pointe
    'jambe_libre': (
        (2.72,50,171,4,-12,23),
        (3.03,64,174,3,-12,23),
        (6.12,63,174,6,-16,24),
        (6.32,46,174,25,-10,20),
    ),
    # temps, buste avant, buste côté, torsion, tête, menton
    'buste': (
        (2.97,24,1,3,0,-19),
        (3.4,40,1,0,1,-32),
        (5.8,40,1,0,1,-32),
        (6.27,19,1,2,2,-17),
    ),
    # temps, x, y, z, coude
    'main_G': (
        (2.87,.266,-.415,-.16,.01),
        (3.40,-.091,-.464,-.172,.18),
        (5.8,-.122,-.367,-.148,.51),
        (6.24,-.121,-.377,-.119,.6),
    ),
    # temps, x, y, z, coude
    'main_D': (
        (2.87,.228,-.435,-.173,.06),
        (3.40,-.064,-.464,-.181,.19),
        (5.8,-.102,-.377,-.153,.54),
        (6.24,-.096,-.404,-.169,.59),
    ),
}

def contact(edge,pitch,dy):
    """Cheville et orientation du patin pour un point de lame posé sur la glace."""
    R=rot(pitch,edge);o=-(R@V((.002 if edge>0 else -.002,dy,0)))
    z=floor(R)
    for _ in range(2):o=-(R@V((.002 if edge>0 else -.002,dy,(-z-R[2][1]*dy)/R[2][2])))
    o.z=z
    return o,R

def point(t):
    """Appui de la lame gauche, commun à toutes les positions."""
    return contact(*series(t,*CONTACT))

def direct(z):return (-Z).rotation_difference(z.normalized()).to_matrix()

def mouvement(centre):
    """Assembler l'entrée commune, une partie centrale et la sortie commune."""
    assert centre.keys()==ENTREE.keys()
    tables={k:ENTREE[k]+tuple(centre[k])+SORTIE[k] for k in ENTREE}
    for name,rows in tables.items():
        times=[r[0] for r in rows]
        assert times==sorted(set(times)),(name,'les clés centrales vont de 2,48 à 6,49 s')
    speed=tables['vitesse']
    def phase(t):
        angle=0
        for (a,v),(b,w) in zip(speed,speed[1:]):
            if t<=a:break
            u=min(1.,(t-a)/(b-a))
            angle+=(b-a)*(u*v+(w-v)*(u**3-.5*u**4))
        return angle
    def yaw(t):return phase(t)-phase(CHANGE)-19
    def inc(t):
        v=series(t,(0,3.48),(.68,3.03),(1.21,2.52),(1.50,1.68),(1.62,1.13),(1.76,.49),(1.86,0))[0]
        return (rot(z=yaw(t))@(-Y))*v
    # Arc length integration with a smooth run-in. The spin centre stays at the world origin.
    entrance=[O.copy() for i in range(373)]
    entrance[-1]=rot(z=yaw(1.86))@V((.078,0,0))
    for i in reversed(range(372)):entrance[i]=entrance[i+1]-.005*inc((i+.5)*.005)
    def gl(t):
        if t<1.86:
            k=max(0,t*200);i=int(k)
            return entrance[i].lerp(entrance[i+1],k-i)
        distance=.041+.037*(1-sm(1.86,2.42,t))
        return rot(z=yaw(t))@V((distance,0,0))
    def release(t):
        dt=max(0,t-CHANGE)
        # Right back outside, curving left as viewed from above.
        speed=.94+2.25*sm(0,.51,dt)
        return rot(z=yaw(t))@Y*speed
    exit0=gl(CHANGE)+rot(z=yaw(CHANGE))@V((-.168,.106,0))
    ex=[exit0]
    for i in range(342):ex.append(ex[-1]+.005*release(CHANGE+(i+.5)*.005))
    def gr(t):
        u=clamp((t-CHANGE)*200/340)*340;i=int(u)
        return ex[i].lerp(ex[i+1],u-i)
    def axis(t):
        if t<1.86:return gl(t)-rot(z=yaw(t))@X*.078
        if t<=CHANGE:return O.copy()
        return gr(t)-exit0*(1-sm(CHANGE,7.59,t))
    def pose(t):
        def K(*a):return series(t,*(tables[a[0]] if isinstance(a[0],str) else a))
        D={}
        ang=yaw(t)
        B=rot(z=ang)
        # Tibia inclination from vertical, thigh pitch relative to the downward vertical.
        shin,thigh,sway=K('jambe_appui')
        sh=asin(sway/.859)
        low=sm(2.42,3.4,t)*(1-sm(5.8,6.53,t))
        FL,rL=point(t)
        ankleL=gl(t)+B@FL
        l1,l2=radians(shin),radians(thigh)
        kneeL=ankleL+B@V((SH*sin(sh),-SH*cos(sh)*sin(l1),SH*cos(sh)*cos(l1)))
        hipL=kneeL+B@V((TH*sin(sh),TH*cos(sh)*sin(l2),TH*cos(sh)*cos(l2)))
        P=hipL-B@X*H
        # Free right leg, large circular sweep. Polar angles taken below the hip.
        elev,sweep,kflex,turn,ankleFlex=K('jambe_libre')
        phi=radians(sweep); el=radians(elev)
        v=V((-sin(phi)*sin(el),cos(phi)*sin(el),-cos(el)))
        base=direct(v)@rot(z=turn)
        hipR=P-B@X*H
        kneeR=hipR+B@base@(-Z*TH)
        ankleR=kneeR+B@base@rot(kflex)@(-Z*SH)
        rR=base@rot(kflex+ankleFlex)
        if t>=6.84:
            # Pivot unwinds in the change of foot. The new foot meets the surface before the old one lifts.
            r0=rR.copy()
            ey,px=K((6.84,1,7),(7.12,-4,1.4),(7.24,-9,.25),(7.51,-13,0),(8.32,-11,0),(8.80,-9,0))
            c=sm(6.84,CHANGE,t)
            rR=rR.to_quaternion().slerp(rot(px,ey).to_quaternion(),c).to_matrix()
            rpoint=gr(t) if t>=CHANGE else gl(t)+B@V((-.168,.106,0))
            support=rpoint+B@V((.145*sin(radians(ey)),.018,floor(rR)))
            ankleR=ankleR.lerp(support,c)
            if t<CHANGE:ankleR.z=max(ankleR.z,floor(rR)+.022*(1-c))
            if t>=CHANGE:
                u,y,z=K((7.12,.12,.02,.939),(7.32,.006,.08,.836),(7.54,-.055,.084,.832),(7.92,-.079,.062,.885),(8.43,-.082,.054,.926),(8.8,-.067,.041,.935))
                r=sm(7.12,7.35,t)
                P=P.lerp(gr(t)+B@V((u,y,z)),r)
                hipL=P+B@X*H
                hipR=P-B@X*H
                x,y,z,qz,ax=K((7.12,.086,.011,-.784,1,0),(7.23,.154,.159,-.70,23,12),(7.46,.219,.55,-.578,62,18),(7.88,.21,.721,-.451,80,16),(8.35,.20,.732,-.434,82,13),(8.8,.229,.673,-.503,75,15))
                rL=rL.to_quaternion().slerp(rot(ax,0,qz).to_quaternion(),sm(7.12,7.24,t)).to_matrix()
                ankleL=ankleL.lerp(P+B@V((x,y,z)),sm(7.12,7.27,t))
                ankleL.z=max(ankleL.z,floor(rL)+.055*sm(7.12,7.23,t))
                kneeL=ik(hipL,ankleL,B@V((.075,-1,0)),TH,SH)
            kneeR=ik(hipR,ankleR,B@(base@(-Y)).lerp(V((-.06,-1,0)),sm(6.84,7.08,t)),TH,SH)
        for k,H0,J,F,r in [('.G',hipL,kneeL,ankleL,rL),('.D',hipR,kneeR,ankleR,rR)]:
            side=B@X
            if k=='.D' and t<CHANGE:side=(B@base@X).lerp(B@X,sm(6.78,CHANGE,t))
            upper=down(J-H0,side)
            lower=down(F-J,side)
            D['Cuisse'+k]=tr(H0,upper@M.Diagonal(V((1,1,(J-H0).length/TH))))
            D['Jambe'+k]=tr(J,lower@M.Diagonal(V((1,1,(F-J).length/SH))))
            D['Genou'+k]=tr(J,upper.to_quaternion().slerp(lower.to_quaternion(),.5).to_matrix())
            D['Patin'+k]=tr(F,B@r)
        pitch,lean,tw,neck,chin=K('buste')
        back=B@rot(pitch,lean,tw)
        D['Bassin']=tr(P,B@rot(.64*pitch))
        D['Buste']=tr(P+back@Z*.227,back)
        D['Tête']=tr(P+back@V((0,-.013,.558)),back@rot(chin,0,neck))
        # Arm reach in yaw space. Continuous sweep toward the free skate, then draw inward.
        for s,k in [(1,'.G'),(-1,'.D')]:
            G=B@rot(z=tw)
            A=P+back@V((s*SW,0,SZ))
            if s>0:
                x,y,z,fold=K('main_G')
            else:
                x,y,z,fold=K('main_D')
            W=A+G@V((s*x,y,z)); pole=G@V((s*(.45+fold),.39,-1.0))
            J=ik(A,W,pole,UA,FA)
            D['Bras'+k]=tr(A,down(J-A,G@V((0,-1,.18)),axis='Y'))
            D['Avant-bras'+k]=tr(J,down(W-J,G@V((0,-.33,1)),axis='Y'))
            wind=sm(6.21,6.59,t)*(1-sm(6.8,7.08,t))
            handDir=((W-J).normalized()*.50+(W-A).normalized()*.50 - Z*.08).normalized()
            handDir=handDir.lerp(G@V((-.021*s,-1,-.08)),.93*low)
            handDir=handDir.lerp(G@V((-.97*s,.19,.075)),wind)
            D['Main'+k]=tr(W,down(handDir,G@V((0,-.22-.78*wind,1.-.86*wind)),axis='Y'))
        return D
    return SimpleNamespace(speed=speed,yaw=yaw,inc=inc,gl=gl,pose=pose)

_commun=mouvement(PASSAGE)
speed,yaw,inc,gl,pose=(getattr(_commun,k) for k in ('speed','yaw','inc','gl','pose'))
