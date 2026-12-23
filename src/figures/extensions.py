"""Variations debout avant. Prise de la bottine en Y, puis extension en I.
Temps locaux en centièmes, positions en mètres. Même rig pour les deux appuis.
"""
from functools import lru_cache
from rig import *
from transitions import rotate_pose
from positions import between
from footwork import back
from envol import connect
from camel import sweep
import assise,debout

RAISE=176
STRAIGHTEN=112
FIRST=94
SECOND=90
END=RAISE+STRAIGHTEN

def cuff(ankle,shin,s):
    # Point de contact sur le cuir au-dessus de la cheville. La partie
    # haute de la bottine suit le tibia dans les deux modèles.
    grip=ankle+shin@V((s*.045,0,.048 if s<0 else .024))
    hand=down(shin@(-Z),shin@X*s,'Y')
    return grip-hand@V((0,-.017,-.080)),hand

@lru_cache(None)
def extension(i):
    if i<=0:return debout.upright(3.)
    def K(*keys):return series(i,*keys)
    # La hanche droite s'ouvre pour laisser le genou se lever devant le buste.
    # Le retour vers l'axe vertical rapproche la jambe de la tête par l'avant.
    if i<=RAISE:
        thigh,flex,spread,tip=K(
            (0,59,80,28,30),(42,92,98,36,29),(73,119,108,42,26),
            (FIRST,134,95,52,24),(127,142,54,60,25),(RAISE,135,2.1,69,26))
        pitch,lean,wind,roll,dx,dy=K(
            (0,4,0,0,2,.014,.067),(55,18,-6,-10,8,.029,.093),
            (FIRST,24,-10,-14,14,.042,.105),(129,8,-9,-7,15,.063,.078),
            (RAISE,-1,-4,-1,12,.052,.044))
    else:
        u=sm(RAISE,END,i)
        thigh,flex,spread,tip=135+36*u,2.1-.9*u,69-53*u,26-3*u
        pitch,lean,wind,roll=-1-6*u,-4+9*u,-1+u,12-2*u
        dx,dy=.052-.031*u,.044+.003*u
    ankle,r=assise.point(3.40)
    ankle+=X*.041
    hips=rot(.36*pitch,roll)
    chest=rot(pitch,lean,wind)
    half=hips@X*H
    bend=6+14*sm(0,86,i)*(1-sm(95,RAISE,i))
    span=TH**2+SH**2+2*TH*SH*cos(radians(bend))
    root=V((dx,dy,ankle.z+sqrt(span-(dx+half.x-ankle.x)**2-(dy+half.y-ankle.y)**2)-half.z))
    hip=root+half
    knee=ik(hip,ankle,V((.04,-1,0)),TH,SH)
    a=down(knee-hip,X)
    b=down(ankle-knee,X)
    f=rot(-thigh,0,-spread)
    g=f@rot(flex)
    free=root-half
    joint=free-f@Z*TH
    boot=joint-g@Z*SH
    d={'Bassin':tr(root,hips),'Buste':tr(root+chest@Z*.227,chest),
       'Tête':tr(root+chest@V((0,-.013,.558)),chest@rot(-pitch-3,-.48*lean,-wind*.42)),
       'Cuisse.G':tr(hip,a),'Jambe.G':tr(knee,b),'Genou.G':tr(knee,between(a,b,.5)),
       'Patin.G':tr(ankle,r),'Cuisse.D':tr(free,f),'Jambe.D':tr(joint,g),
       'Genou.D':tr(joint,between(f,g,.5)),'Patin.D':tr(boot,g@rot(tip))}
    for s,k in ((1,'.G'),(-1,'.D')):
        shoulder=root+chest@V((s*SW,0,SZ))
        target,grip=cuff(boot,g,s)
        if s>0:
            reach=V(K((0,.279,-.19,.33),(65,.447,-.04,.214),
                 (FIRST,.49,.091,.042),(RAISE,.369,.008,.36),
                 (RAISE+42,.168,-.19,.427),(RAISE+SECOND,-.125,-.22,.376)))
            weight=sm(RAISE+30,RAISE+SECOND,i)
        else:
            reach=V(K((0,-.335,-.23,.246),(43,-.448,-.19,-.038),
                     (68,-.231,-.266,-.28),(FIRST,-.208,-.264,-.277)))
            weight=sm(61,FIRST,i)
        wrist=(shoulder+reach).lerp(target,weight)
        pole=V((s*.72,.59,-.76+.41*weight))
        elbow=ik(shoulder,wrist,pole,UA,FA)
        u=down(elbow-shoulder,V((0,-1,.19)),'Y')
        v=down(wrist-elbow,V((.4,-1,-.60)) if s>0 else V((1.4,-1,-.8)),'Y')
        palm=down((wrist-elbow).normalized()+reach.normalized(),V((0,-1,.18)),'Y')
        d['Bras'+k]=tr(shoulder,u)
        d['Avant-bras'+k]=tr(elbow,v)
        d['Main'+k]=tr(wrist,grip if s<0 else between(palm,grip,weight))
    if i<62:return connect(debout.upright(3.),d,sm(0,62,i),1)
    return d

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
