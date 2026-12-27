"""Glisses sur deux pieds. Repère centré sur le centre des arcs de lame."""
from rig import *
from carres import *
from transitions import side


def stretch(hip,foot,flex):
    dx=hip.x-foot.x
    dy=hip.y-foot.y
    return foot.z+sqrt(max(.01,TH**2+SH**2+2*TH*SH*cos(radians(flex))-dx*dx-dy*dy))

def doux_min(a,b,k=.03):
    return .5*(a+b-sqrt((a-b)**2+k*k))

def pose(t,kind,entry='LFO',arch=False):
    """Le pied avant reste sur la même carre pendant l'ouverture et la sortie."""
    assert entry in ('LFO','LFI')
    e=1 if entry=='LFO' else -1
    t=min(DURATION,max(0,t))
    u=min(t,DURATION-t)
    h=e*RATE*t
    B=rot(z=h)
    eagle=kind=='eagle'
    squat=kind=='besti'
    bauer=kind=='bauer'
    assert eagle or squat or bauer
    opened=sm(.28,1.48,u)
    # Le grand aigle s'ouvre plus tôt, sans passer par un squat.
    settle=sm(.72,1.86,u) if eagle else sm(1.09,2.,u)
    bend=sm(.24,.91,u)*(1-sm(1.05,1.75,u))
    # Les deux contacts ont la même vitesse angulaire. Le second
    # cercle possède un rayon distinct uniquement pour l'Ina Bauer.
    gap=.675 if eagle else .695 if squat else .865
    shift=.485 if bauer else 0
    lag=degrees(gap/RADIUS)*e
    front=-X*(RADIUS*e)
    Q=rot(z=-lag)
    back=Q@(-X*(RADIUS*e-shift))
    hips=(-90-lag*.5)*opened
    a,r=support(0,e*(9+4*opened),-.012)
    ankle=front+a
    b,q=support(0,-e*13,-.012)
    second=back+rot(z=-180-lag)@b
    base=front+V((.083*e,.044,0))
    midpoint=(front+back)*.5
    middle=midpoint+rot(z=-lag*.5)@V((.085*e,0,0))
    if bauer:
        goal=front+V((.078+.033*e,.281,0))
    else:
        goal=midpoint+rot(z=-lag*.5)@V((e*(.031 if squat else .126),0,0))
    root=base.lerp(middle,opened).lerp(goal,settle)
    cross=rot(z=hips)@X*H
    rest=height(e)-(.066 if squat else .03)*bend
    if squat:root.z=blend(rest,.842,opened)
    if squat:
        # Cuisses horizontales, genoux ouverts dans le prolongement des lames.
        outer=rot(z=-90-lag*.5)@X
        knee=goal+outer*(H+TH)
        bottom=ankle.z+sqrt(SH**2-(knee.x-ankle.x)**2-(knee.y-ankle.y)**2)
        target=bottom-.006
    elif bauer:
        target=stretch(goal-cross,second,9)
    else:
        target=min(stretch(goal+cross,ankle,10),stretch(goal-cross,second,10))
    if not squat:
        # Rester aussi haut que les deux jambes le permettent pendant l'ouverture.
        haut=blend(rest,target-.02,opened) if eagle else rest
        haut=doux_min(haut,stretch(root+cross,ankle,12))
        root.z=doux_min(haut,stretch(root-cross,second,12)+1.2*(1-sm(.78,1.395,u)))
        root.z=blend(blend(rest,root.z,sm(0,.35,u)),target,settle)
    else:root.z=blend(root.z,target,settle)
    # La seconde pointe contourne la première cheville au-dessus de la glace.
    end=root-cross
    extended=free_leg(end,-1,rot(z=.47*hips),32+9*bend,12,10,19)
    right=rot(z=-180-lag)
    near=front+V((-.192,.411,.28))
    prep=(near,rot(18,0,-74),rot(z=-61))
    reach=sm(.18,.845,u)
    close=sm(.78,1.395,u)
    free=mix(mix(extended,prep,reach),(second,right@q,right),close)
    # Les épaulements passent par une position ouverte avant la cambrure.
    arc=settle if arch else 0
    pitch=blend(11+4*bend,(-10*e if eagle else 4 if squat else -5),opened)-44*arc
    chest=blend(-13*e,-90-lag*.5+(10 if bauer else 0),sm(.21,1.63,u))
    head=blend(17*e,38 if not squat else 12,opened)-30*arc
    check=blend(.12*e,.034 if not bauer else .12,opened)
    up=opened*(.13 if eagle else .187 if squat else .092)+.07*arc
    d=body(root,hips,chest,pitch,6*e*(1-opened),head,check,.486+.027*opened,up)
    d['Tête']=tr(d['Tête'].translation,rot(pitch,6*e*(1-opened),chest)@
                  rot(-pitch-1-60*arc,-6*e*.42*(1-opened),head))
    if bauer:
        # Lever la main du côté arrière, ouvrir le bras directeur.
        for s in (1,-1):
            k=side(s)
            start=d['Bras'+k].translation
            reach=V((.503,-.059,.028)) if s>0 else V((-.265,.164,.407))
            M=rot(z=chest)
            wrist=d['Main'+k].translation.lerp(start+M@reach,settle)
            elbow=ik(start,wrist,M@V((s*.32,.88,-.54)),UA,FA)
            d['Bras'+k]=tr(start,down(elbow-start,M@V((0,-1,.18)),'Y'))
            d['Avant-bras'+k]=tr(elbow,down(wrist-elbow,M@V((0,-.33,1)),'Y'))
            d['Main'+k]=tr(wrist,down((wrist-elbow).normalized()*.58+(wrist-start).normalized()*.42-Z*.10,M@V((0,-.2,1)),'Y'))
    # Résoudre les genoux dans le repère du corps puis placer la pose
    # entière sur le cercle. Les patins suivent leurs propres tangentes.
    pose_legs(d,root,hips,[(ankle,r,rot(z=-lag*.5*opened)),free])
    whole=tr(O,B)
    return {k:whole@v for k,v in d.items()}
