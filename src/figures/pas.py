"""Pas sur carres. Une trajectoire de lame et une pose articulée par instant.

L'axe local X pointe à gauche de la patineuse, son regard suit -Y.
Les sorties ont la même pose et la même vitesse que les entrées de même
appui, sens et carre. Le lecteur reflète les départs sur le pied droit.
"""
from functools import lru_cache
from rig import *
from carres import RATE, SPEED, body, envelope, free_leg, limb, support

LENGTH={'bracket':3.64,'rocker':3.64,'counter':3.64,'loop':4.54,'choctaw':3.88,
        'mohawk':3.88,'avance':3.88,'changeedge':3.20,'chasse':2.96}
class Path:
    hz=400
    def __init__(self,kind,f,e):
        self.kind=kind
        self.f=f
        self.e=e
        self.mid=LENGTH[kind]/2
        self.arc=[O.copy()]
        for n in range(round(2*self.mid*self.hz)+1):
            t=(n+.5)/self.hz
            h,spin,v=self.motion(t)
            self.arc.append(self.arc[-1]+rot(z=h+spin)@(-Y)*(v*f/self.hz))
    def motion(self,t):
        u=t-self.mid
        direction=self.f*self.e
        if self.kind=='loop':
            # Une courbe régulière et fermée. Ralentir dans la partie
            # la plus serrée de l'ovale, puis ressortir sur la même carre.
            h=RATE*t+301*sm(-1.32,1.32,u)
            tangent=radians(h-RATE*self.mid-150.5)
            speed=SPEED-(1.55-.77*sin(tangent)**2)*envelope(u,-1.86,-.24,.24,1.86)
            return direction*h,0,speed
        if self.kind=='changeedge':
            # Courbure continue, tangente commune au passage à plat.
            x=abs(u)/.32
            smooth=abs(u) if x>1 else .32*(.375+.75*x*x-.125*x**4)
            return direction*RATE*(self.mid-smooth),0,SPEED
        h=RATE*(t if self.kind in ('bracket','mohawk','avance','chasse') else self.mid-abs(u))
        if self.kind in ('choctaw','mohawk','avance','chasse'):return direction*h,0,SPEED
        p=sm(-.145,.145,u)
        sign=1 if self.kind=='rocker' else -1
        return direction*h,sign*direction*180*p,SPEED*cos(pi*p)
    def xy(self,t):
        u=max(0,min(self.mid*2,t))*self.hz
        i=int(u)
        return self.arc[i].lerp(self.arc[i+1],u-i)

@lru_cache(None)
def path(kind,f,e):
    return Path(kind,f,e)

def blade_turn(curve,t):
    f,e=curve.f,curve.e
    loop=curve.kind=='loop'
    bracket=curve.kind=='bracket'
    u=t-curve.mid
    a=abs(u)
    K=lambda *keys:series(u,*keys)
    h,spin,_=curve.motion(t)
    angle=h+spin
    B=rot(z=angle)
    if curve.kind=='changeedge':
        change=sm(-.32,.32,u)
        side_sign=e*(1-2*change)
        weight=sm(-.54,.54,u)
        arc=e*(1-2*weight)
        up=1-sm(0,.52,a)
        pressure=envelope(a,.08,.54,.69,1.31)
        edge=side_sign*(9+6*pressure)
        pitch,touch=0,-.012
        hipTurn=0
        knee=36+13*pressure-15*up
        root=curve.xy(t)+B@V((arc*(.083+.052*pressure),.044,0))
        chest=angle-13*f*arc
        incline=arc*(6+4*pressure)
        bend=11+2*pressure-4*up
        gaze=f*arc*17
        check=.12*f*arc
        span=.486+.015*pressure
        lift,flex,spread,tip=K((-1.4,32,12,10,19),(-.86,39,9,12,21),
                          (0,3,36,13,16),(.83,38,10,17,20),(1.4,32,12,10,19))
        tuck=0
    elif loop:
        progress=envelope(u,-1.81,-.32,.32,1.81)
        edge=e*(9+14*progress)
        knee=36+17*progress-14*envelope(u,-.50,-.04,.04,.62)
        pitch=f*.18*progress
        touch=-.012-f*.04*progress
        hipTurn=e*7*progress
        root=curve.xy(t)+B@V((e*(.083+.132*progress),.044,0))
        chest=angle+f*e*(-13+K((-2,0),(-1.08,-7),(-.32,14),(.48,31),(1.2,4),(2,0))[0])
        incline=e*(6+9*progress)
        bend=11+4*progress
        gaze=f*e*(17+14*progress)
        check=f*e*(.12-.23*progress)
        span=.486-.043*progress
        lift,flex,spread,tip=K((-2,32,12,10,19),(-1.31,41,9,13,24),(-.7,25,24,10,20),
                 (0,5,45,13,14),(.71,24,25,14,19),(1.26,43,7,17,25),(2,32,12,10,19))
        tuck=0
    else:
        p=sm(-.145,.145,u)
        sense=f*e*(1 if curve.kind=='rocker' else -1)
        deep=sm(.02,.30,a)*(1-sm(.54,1.55,a))
        edge=e*(9+6*deep)*((1-2*p) if bracket else 1)
        relief=1-sm(.022,.215,a)
        pitch=(4.2 if f>0 else -1.7)*relief
        touch=blend(-.012,-.115 if f>0 else .069,relief)
        knee=36+15*deep-26*(1-sm(0,.248,a))
        hipTurn=sense*(sm(-.33,.33,u)-p)*25
        # Le bassin suit une courbe d'Hermite pendant que la lame inscrit
        # une pointe. Garder la vitesse et la ligne de sortie du centre de masse.
        def base(v):
            local=v-curve.mid
            y,q,_=curve.motion(v)
            k=e*(-1 if bracket and local>0 else 1)
            lean=.083+.041*sm(.015,.38,abs(local))*(1-sm(.54,1.55,abs(local)))
            return curve.xy(v)+rot(z=y+q)@V((k*lean,.044,0))
        b=.38
        if a<b:
            i,j=curve.mid-b,curve.mid+b
            v=(u+b)/(2*b)
            vi=(base(i)-base(i-.005))/.005
            vj=(base(j+.005)-base(j))/.005
            root=base(i).lerp(base(j),sm(0,1,v))+2*b*v*(1-v)*((1-v)*vi-v*vj)
        else:root=base(t)
        lead=sm(-.415,.415,u)
        glide=(1-2*lead) if not bracket else 1
        chest=h+sense*180*lead-13*f*e*glide*(1-relief)
        incline=e*(6+4*deep)*(1-2*lead if bracket else 1)*(1-relief)
        bend=11+3*deep-6*relief
        gaze=f*e*17*glide*(1-relief)+sense*17*envelope(u,-.93,-.33,-.11,.12)
        check=.12*f*e*glide*(1-relief)
        span=.486+.022*deep-.009*relief
        tuck=envelope(u,-.79,-.205,.172,.84)
        lift,flex,spread,tip=32+10*deep,12-5*deep,10+4*deep,19+3*deep
    origin,r=support(pitch,edge,touch)
    ankle=curve.xy(t)+B@origin
    hipYaw=angle+hipTurn
    half=rot(z=hipYaw)@X*H
    diff=root+half-ankle
    root.z=ankle.z+sqrt(TH*TH+SH*SH+2*TH*SH*cos(radians(knee))-diff.x**2-diff.y**2)
    d=body(root,hipYaw,chest,bend,incline,gaze,check,span,.042*sm(.2,.8,t)*(1-sm(2*curve.mid-.8,2*curve.mid-.2,t)))
    hip=root+half
    leg=ik(hip,ankle,B@(-Y),TH,SH)
    limb(d,1,hip,leg,ankle,B@r,B@X)
    free=root-half
    q,skate,axis=free_leg(free,-1,B,lift,flex,spread,tip)
    if tuck:
        q=q.lerp(ankle+B@V((-.146,.135,.117)),tuck)
        skate=skate.to_quaternion().slerp((B@rot(19,0,-5)).to_quaternion(),tuck).to_matrix()
    q.z=max(q.z,floor(skate)+.043)
    pole=(axis@(-Y)).lerp(B@V((-.08,-1,0)),tuck)
    j=ik(free,q,pole,TH,SH)
    limb(d,-1,free,j,q,skate,(axis@X).lerp(B@X,tuck))
    return d

# Passage d'un pied à l'autre en ouvrant les hanches.
# appui : place du second patin ; flexion et hauteur : genoux autour du passage ;
# genou : part du genou tournée vers le bassin plutôt que vers le patin ;
# hanches : début et fin du demi-tour ; leve : durée du lever ; pres : place du pied levé ;
# monte : hauteur du pied levé ; suite : retour vers la jambe libre ; tourne : fin de son demi-tour.
OUVERTURE={
    'choctaw':dict(appui=(-.109,.215),flexion=18,hauteur=0,genou=0,hanches=(-.61,.61),leve=.307,pres=(.23,.177,.163),monte=.164,suite=(.36,1.09),tourne=.76),
    'mohawk':dict(appui=(-.109,.170),flexion=6,hauteur=16,genou=.36,hanches=(-.50,.50),leve=.22,pres=(.13,.15,.12),monte=.10,suite=(.24,.98),tourne=.70),
    # Pas de l'arrière vers l'avant : le pied se pose devant, l'autre part aussitôt derrière.
    'avance':dict(appui=(-.070,.270),flexion=4,hauteur=19,genou=.55,hanches=(-.56,.34),leve=.16,pres=(.08,.26,.08),monte=.06,suite=(.05,.66),tourne=.50)}

def open_step(curve,t):
    f,e=curve.f,curve.e
    o=OUVERTURE[curve.kind]
    u=t-curve.mid
    h=curve.motion(t)[0]
    B=rot(z=h)
    center=curve.xy(t)
    step=sm(-.46,.46,u)
    load=sm(-.39,.39,u)
    open_hips=sm(*o['hanches'],u)
    haut=envelope(u,-.72,-.05,.05,.72)
    lower=envelope(u,-1.38,-.24,.24,1.38)
    edge=e*(9+4*lower)
    # La seconde lame regarde dans l'autre sens. En mohawk la carre
    # reste de même nature, ce qui inverse le roulis dans le repère du pied.
    roll=1 if curve.kind=='choctaw' else -1
    link=V((*o['appui'],0))
    a,r=support(0,edge,-.012)
    b,r2=support(0,roll*edge,-.012)
    # Les deux talons se rapprochent. Les lames déjà orientées en sens
    # inverse roulent sur leurs carres pendant les quatre centièmes de transfert.
    left=center+B@a
    shift=rot(z=curve.motion(curve.mid)[0])@link
    right=center+shift+rot(z=h-180)@b
    off=V((e*(.083+.029*lower),.044,0))
    dest=V((off.x*roll,off.y,0))
    root=(center+B@off).lerp(center+shift-B@dest,load)
    knee=36+o['flexion']*lower-o['hauteur']*haut
    span2=TH*TH+SH*SH+2*TH*SH*cos(radians(knee))
    def height(s):
        normal=(off-a if s==1 else dest-b)+X*(H*s)
        return sqrt(span2-normal.x**2-normal.y**2)
    root.z=left.z+blend(height(1),height(-1),load)-.024*lower
    hips=h-180*open_hips
    direct=f*e*blend(1,-roll,step)
    chest=h-180*sm(-.78,.78,u)-13*direct
    d=body(root,hips,chest,11+4*lower,e*blend(1,roll,step)*(6+2*lower),direct*17,
           .12*direct,.486+.023*lower,.048*lower)
    for s in (1,-1):
        hip=root+rot(z=hips)@X*(s*H)
        out=s*u
        weight=1-sm(.015,o['leve'],out)
        foot=left if s==1 else right
        forward=rot(z=h-(0 if s==1 else 180))
        skate=forward@(r if s==1 else r2)
        pole=forward@(-Y)
        axis=forward@X
        if out>.015:
            other=rot(z=h-(180 if s==1 else 0))
            base=right if s==1 else left
            reach=sm(*o['suite'],out)
            opening=sm(.035,o['tourne'],out)
            wide=envelope(out,.32,.63,.94,1.43)
            ext,R,Q=free_leg(hip,s,other,32+6*wide,12,10+3*wide,19+4*wide)
            # Déplier la jambe au-dessus de la glace après le passage des talons.
            x,y,z=o['pres'];end=base+other@V((s*x,y,z))
            foot=foot.lerp(end,1-weight).lerp(ext,reach)
            face=rot(z=h-(0 if s==1 else 180)-s*180*opening)
            lifted=face@rot(16*opening,edge*weight*(1 if s==1 else roll))
            skate=lifted.to_quaternion().slerp(R.to_quaternion(),reach).to_matrix()
            foot.z=floor(skate)+blend(o['monte']*(1-weight),ext.z-floor(R),reach)
            pole=(face@(-Y)).lerp(Q@(-Y),reach)
            axis=(face@X).lerp(Q@X,reach)
        if o['genou']:
            # Le genou suit en partie le bassin : la hanche n'ouvre pas à 90 degrés.
            pole=pole.lerp(rot(z=hips)@(-Y),o['genou']*envelope(u,-.6,-.1,.1,.6))
        j=ik(hip,foot,pole,TH,SH)
        limb(d,s,hip,j,foot,skate,axis)
    return d

def chasse(curve,t):
    # Le second patin se place à côté du premier. Dès le transfert,
    # la première lame monte parallèlement à la glace sous la hanche.
    u=t-curve.mid
    f,e=curve.f,curve.e
    h=curve.motion(t)[0]
    B=rot(z=h)
    center=curve.xy(t)
    shift=rot(z=curve.motion(curve.mid)[0])@V((-.153,0,0))
    load=sm(-.32,.32,u)
    low=envelope(u,-1,-.35,.20,1.19)
    up=envelope(u,-.10,.33,.41,.76)
    edge=e*(9+3*low)
    a,r=support(0,edge,-.012)
    off=V((e*(.083+.021*low),.044,0))
    root=center+shift*load+B@off
    knee=36+14*low-18*up
    span2=TH*TH+SH*SH+2*TH*SH*cos(radians(knee))
    def altitude(s):
        delta=off+X*(H*s)-a
        return sqrt(span2-delta.x**2-delta.y**2)
    root.z=a.z+blend(altitude(1),altitude(-1),load)-.018*low
    d=body(root,h,h-13*f*e,11+low*1.6,e*(6+2*low),17*f*e,
           .12*f*e,.486+.009*low,.032*up)
    for s in (1,-1):
        hip=root+B@X*(s*H)
        out=s*u
        foot=center+B@a+(O if s==1 else shift)
        skate=B@r
        pole=B@(-Y)
        axis=B@X
        if out>.015:
            lift=sm(.015,.23,out)
            reach=sm(.38,1.21,out)
            ext,R,Q=free_leg(hip,s,B,32,12,10,19)
            close=foot.lerp(center+B@V((.012 if s==1 else -.165,.017,.24)),lift)
            foot=close.lerp(ext,reach)
            level=B@rot(0,edge*(1-lift))
            skate=level.to_quaternion().slerp(R.to_quaternion(),reach).to_matrix()
            foot.z=floor(skate)+blend(.107*lift,ext.z-floor(R),reach)
            pole=pole.lerp(Q@(-Y),reach)
            axis=axis.lerp(Q@X,reach)
        j=ik(hip,foot,pole,TH,SH)
        limb(d,s,hip,j,foot,skate,axis)
    return d

def pose(t,kind,entry='LFO'):
    assert entry[0]=='L'
    f=1 if entry[1]=='F' else -1
    e=1 if entry[2]=='O' else -1
    c=path(kind,f,e)
    t=max(0,min(t,LENGTH[kind]))
    if kind=='chasse':return chasse(c,t)
    if kind in OUVERTURE:return open_step(c,t)
    return blade_turn(c,t)
