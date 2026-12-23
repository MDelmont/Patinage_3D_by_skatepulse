"""Cambrée et montée en Biellmann, deux variations de la position debout.
La prise est construite dans le repère du patin, de la prise au lâcher.
"""
from functools import lru_cache
from rig import *
from transitions import rotate_pose
from positions import between
from footwork import back
from envol import connect
import debout,assise
from camel import sweep

# Repères en centièmes. Le mouvement est lu à l'envers lors de l'ouverture.
ARCH=132
LIFT=168
CATCH=65
TWO=119
def hand_on_blade(boot,s):
    # Le talon est côté +Y du patin. La paume se pose sur le flanc de la
    # lame, le pouce vers le patin. Les deux mains se décalent le long du fer.
    grip=boot@V((s*.002,.026 if s>0 else -.031,-.135))
    axis=boot.to_3x3()
    direction=axis@V((0,-.55,-.835))
    hand=down(direction,axis@X*s,'Y')
    return grip-hand@V((0,-.017,-.080)),hand

def arch(i):
    def K(*keys):return series(i,*keys)
    # Extension arrière du buste et de la nuque. Avancer le bassin puis le
    # ramener au-dessus de la lame lorsque les mains élèvent le patin.
    pitch,lean,wind,neck,y,roll=K(
        (0,-48,-6,-8,-33,-.105,4),(43,-43,-8,-10,-31,-.093,5),
        (65,-39,-9,-11,-24,-.078,7),(97,-25,-6,-5,-12,-.048,10),
        (119,-11,-3,-1,0,-.024,14),(LIFT,4,0,0,-7,.006,19))
    ankle,r=assise.point(3.40)
    ankle+=X*.041
    hips=rot(13*sm(72,LIFT,i),roll)
    chest=rot(pitch,lean,wind)
    half=hips@X*H
    root=V((.042-.008*sm(0,LIFT,i),y,0))
    hip=root+half
    bend=9-3*sm(0,LIFT,i)
    span2=TH**2+SH**2+2*TH*SH*cos(radians(bend))
    root.z=ankle.z+sqrt(span2-(hip.x-ankle.x)**2-(hip.y-ankle.y)**2)-half.z
    hip=root+half
    knee=ik(hip,ankle,V((.04,-1,0)),TH,SH)
    a=down(knee-hip,X)
    b=down(ankle-knee,X)
    # Le genou se déplie à mesure que le patin monte, sans allonger les os.
    thigh,shin,spread,tip=K(
        (0,46,99,31,26),(40,58,120,21,24),(CATCH,73,137,15,21),
        (97,96,164,9,21),(TWO,116,179,4,23),(LIFT,147,185,0,28))
    f=rot(thigh,0,spread)
    g=rot(shin,0,spread)
    free=root-half
    joint=free-f@Z*TH
    boot=tr(joint-g@Z*SH,g@rot(tip))
    d={'Bassin':tr(root,hips),'Buste':tr(root+chest@Z*.227,chest),
       'Tête':tr(root+chest@V((0,-.013,.558)),chest@rot(neck,0,-wind*.6)),
       'Cuisse.G':tr(hip,a),'Jambe.G':tr(knee,b),'Genou.G':tr(knee,between(a,b,.5)),
       'Patin.G':tr(ankle,r),'Cuisse.D':tr(free,f),'Jambe.D':tr(joint,g),
       'Genou.D':tr(joint,between(f,g,.5)),'Patin.D':boot}
    for s,k in ((1,'.G'),(-1,'.D')):
        shoulder=root+chest@V((s*SW,0,SZ))
        target,grip=hand_on_blade(boot,s)
        if s>0:
            reach=V(K((0,.388,.133,.30),(50,.46,.106,.181),
                      (79,.372,.253,.251),(104,.168,.346,.314),(119,.082,.33,.32)))
            weight=sm(76,TWO,i)
        else:
            reach=V(K((0,-.446,.196,.025),(37,-.31,.282,-.141),(65,-.10,.306,-.142)))
            weight=sm(24,CATCH,i)
        if weight>=1:assert (target-shoulder).length<UA+FA,(i,k,(target-shoulder).length)
        wrist=(shoulder+reach).lerp(target,weight)
        pole=V((s*.90,.44-.74*weight,-.63+1.23*weight))
        elbow=ik(shoulder,wrist,pole,UA,FA)
        u=down(elbow-shoulder,V((0,-1,.19)),'Y')
        v=down(wrist-elbow,V((s*.48,-.42,.97)),'Y')
        palm=down((wrist-elbow).normalized()+reach.normalized(),V((0,-1,.31)),'Y')
        d['Bras'+k]=tr(shoulder,u)
        d['Avant-bras'+k]=tr(elbow,v)
        d['Main'+k]=tr(wrist,between(palm,grip,weight))
    return d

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
