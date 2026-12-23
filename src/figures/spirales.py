"""Spirales sur une carre continue. Un seul patin porteur pour toute la figure."""
from functools import lru_cache
from rig import *
from pas import RATE, body, support, free_leg
from croises import height, pose_legs
from glisses import DURATION, RADIUS
from positions import between
from envol import connect
import extensions, cambree

EDGES=('LFO','LFI','LBO','LBI')

def normal(e,sig):
    root=V((.083*e,.044,height(e)))
    foot,r=support(0,9*e,-.012)
    d=body(root,0,-13*sig,11,6*e,17*sig,.12*sig,.486,0)
    return pose_legs(d,root,0,[(foot,r,rot()),free_leg(root-X*H,-1,rot(),32,12,10,19)])

def folded(base):
    # Replier la jambe sur le côté avant de passer le genou en avant.
    d=base.copy()
    hip=d['Cuisse.D'].translation
    upper=rot(-19,33,-7)
    lower=rot(63,36,-6)
    knee=hip-upper@Z*TH
    d['Cuisse.D']=tr(hip,upper)
    d['Jambe.D']=tr(knee,lower)
    d['Genou.D']=tr(knee,between(upper,lower,.5))
    d['Patin.D']=tr(knee-lower@Z*SH,lower@rot(22))
    return d

def charlotte(u):
    # Le bassin bascule avec les deux cuisses en opposition. La jambe
    # porteuse reste tendue et les mains passent de part et d'autre du tibia.
    tilt,lift,knee,tip,arms=series(u,(0,24,44,23,19,0),
        (.74,73,92,9,23,.16),(1.32,118,139,4,26,.59),(2,150,169,2,27,1))
    shank=rot(-1)
    thigh=rot(-5)
    root=shank@Z*SH+thigh@Z*TH-X*H
    hips=rot(tilt*.559)
    chest=rot(tilt)
    free=root-hips@X*H
    upper=rot(lift,0,5)
    lower=upper@rot(knee)
    joint=free-upper@Z*TH
    boot=joint-lower@Z*SH
    d={'Bassin':tr(root,hips),'Buste':tr(root+chest@Z*.227,chest),
       'Tête':tr(root+chest@V((0,-.013,.558)),rot(tilt-19)),
       'Cuisse.G':tr(root+X*H,thigh),'Jambe.G':tr(shank@Z*SH,shank),
       'Genou.G':tr(shank@Z*SH,between(thigh,shank,.5)),'Patin.G':tr(O,rot()),
       'Cuisse.D':tr(free,upper),'Jambe.D':tr(joint,lower),
       'Genou.D':tr(joint,between(upper,lower,.5)),'Patin.D':tr(boot,lower@rot(tip))}
    for s,k in ((1,'.G'),(-1,'.D')):
        shoulder=root+chest@V((s*SW,0,SZ))
        arc=arms*pi/2
        reach=V((s*(.50*cos(arc)-.057*arms),.112*arms,-.081-.337*sin(arc)))
        wrist=shoulder+reach
        elbow=ik(shoulder,wrist,V((s*.44,.65,-.61)),UA,FA)
        d['Bras'+k]=tr(shoulder,down(elbow-shoulder,V((0,-1,.18)),'Y'))
        d['Avant-bras'+k]=tr(elbow,down(wrist-elbow,V((0,-1,.11)),'Y'))
        d['Main'+k]=tr(wrist,down(reach.normalized()*.65+(wrist-elbow).normalized()*.35,V((0,-1,.18)),'Y'))
    return d

@lru_cache(maxsize=720)
def gesture(kind,u):
    # Les prises viennent des articulations de la pirouette, avant
    # toute rotation. Le poignet et la chaussure changent de repère ensemble.
    if kind=='charlotte':return charlotte(u)
    if kind=='yspiral':
        i,=series(u,(.18,30),(.72,69),(1.03,extensions.FIRST),(2,extensions.RAISE))
        return extensions.extension(i)
    assert kind=='bspiral'
    i,=series(u,(.11,0),(.47,19),(.99,cambree.CATCH),(1.57,cambree.TWO),(2,cambree.LIFT))
    return cambree.arch(i)

def pose(t,kind,entry='LFO'):
    assert entry in EDGES
    t=min(DURATION,max(0,t))
    u=round(min(t,DURATION-t,2.),6)
    e=1 if entry[2]=='O' else -1
    sig=e if entry[1]=='F' else -e
    base=normal(e,sig)
    weight=sm(.13,1.05 if kind=='charlotte' else .91,u)
    if weight:
        target=gesture(kind,u)
        a,r=support(0,e*(9+3*weight),-.012)
        bank=rot(y=e*6)
        place=tr(a-bank@target['Patin.G'].translation,bank)
        dest={k:place@v for k,v in target.items()}
        dest['Patin.G']=tr(a,r)
        d=connect(base,dest,weight,1)
        if kind=='yspiral' and u<.91:
            via=connect(base,folded(base),sm(.13,.5,u),1)
            lifted=connect(via,dest,sm(.32,.89,u),1)
            for name in ('Cuisse.D','Genou.D','Jambe.D','Patin.D'):
                d[name]=lifted[name]
            delta=d['Cuisse.G'].translation-d['Bassin'].translation
            offset=d['Bassin'].translation-delta-d['Cuisse.D'].translation
            for name in ('Cuisse.D','Genou.D','Jambe.D','Patin.D'):
                d[name].translation+=offset
        # Recaler l'ensemble sur la tangente de la lame chargée.
        shift=a-d['Patin.G'].translation
        for key in d:d[key].translation+=shift
        d['Patin.G']=tr(a,r)
    else:d=base
    B=rot(z=sig*RATE*t)
    whole=tr(B@(-X*(RADIUS*e)),B)
    return {k:whole@v for k,v in d.items()}
