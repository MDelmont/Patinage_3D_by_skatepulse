"""Pas sur carres. Une trajectoire de lame et une pose articulée par instant.

L'axe local X pointe à gauche de la patineuse, son regard suit -Y.
Les sorties ont la même pose et la même vitesse que les entrées de même
appui, sens et carre. Le lecteur reflète les départs sur le pied droit.
"""
from functools import lru_cache
from rig import *
from transitions import side

SPEED=2.85
RATE=27.
LENGTH={'bracket':3.64,'rocker':3.64,'counter':3.64,'loop':4.54,'choctaw':3.88,
        'mohawk':3.88,'changeedge':3.20,'chasse':2.96}
def envelope(t,a,b,c,d):
    return sm(a,b,t)*(1-sm(c,d,t))

def support(angle,roll,touch):
    # La hauteur dépend de toutes les dents et des deux carres. Le point
    # sur la glace est repéré sous le rocker, indépendamment du tibia.
    r=rot(angle,roll)
    q=V((.002*max(-1,min(1,roll/3)),touch,0))
    q.z=(-floor(r)-r[2][0]*q.x-r[2][1]*q.y)/r[2][2]
    return -(r@q),r

def limb(d,s,hip,knee,ankle,skate,normal):
    k=side(s)
    a=down(knee-hip,normal)
    b=down(ankle-knee,normal)
    d['Cuisse'+k]=tr(hip,a)
    d['Jambe'+k]=tr(knee,b)
    d['Genou'+k]=tr(knee,a.to_quaternion().slerp(b.to_quaternion(),.5).to_matrix())
    d['Patin'+k]=tr(ankle,skate)

def body(root,hips,shoulders,pitch,lean,neck,check,extension,elevation):
    r=rot(pitch,lean,shoulders)
    hand=rot(z=shoulders)
    d={'Bassin':tr(root,rot(.52*pitch,0,hips)),
       'Buste':tr(root+r@Z*.227,r),
       'Tête':tr(root+r@V((0,-.013,.558)),r@rot(-pitch-1,-lean*.42,neck))}
    for s in (1,-1):
        a=root+r@V((s*SW,0,SZ))
        # Ouvrir les coudes dans le prolongement des épaules. L'arc de
        # chaque poignet reste à portée même pendant la contre-rotation.
        target=V((s*extension,-.068-s*check,-.123+.042*s*check/.13+elevation))
        w=a+hand@(target*min(1.,.525/target.length))
        j=ik(a,w,hand@V((s*.32,.88,-.54)),UA,FA)
        k=side(s)
        d['Bras'+k]=tr(a,down(j-a,hand@V((0,-1,.18)),'Y'))
        d['Avant-bras'+k]=tr(j,down(w-j,hand@V((0,-.33,1)),'Y'))
        d['Main'+k]=tr(w,down((w-j).normalized()*.58+(w-a).normalized()*.42-Z*.10,
                              hand@V((0,-.2,1)),'Y'))
    return d

def free_leg(hip,s,reach,lift,flex,spread,tip):
    a=rot(lift,0,-s*spread)@rot(z=s*11)
    b=a@rot(flex)
    end=hip+reach@(a@(-Z*TH)+b@(-Z*SH))
    return end,reach@b@rot(tip),reach@a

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
        h=RATE*(t if self.kind in ('bracket','mohawk','chasse') else self.mid-abs(u))
        if self.kind in ('choctaw','mohawk','chasse'):return direction*h,0,SPEED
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

def open_step(curve,t):
    f,e=curve.f,curve.e
    u=t-curve.mid
    h=curve.motion(t)[0]
    B=rot(z=h)
    center=curve.xy(t)
    step=sm(-.46,.46,u)
    load=sm(-.39,.39,u)
    open_hips=sm(-.61,.61,u)
    lower=envelope(u,-1.38,-.24,.24,1.38)
    edge=e*(9+4*lower)
    # La seconde lame regarde dans l'autre sens. En mohawk la carre
    # reste de même nature, ce qui inverse le roulis dans le repère du pied.
    roll=-1 if curve.kind=='mohawk' else 1
    link=V((-.109,.215,0))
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
    knee=36+18*lower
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
        weight=1-sm(.015,.307,out)
        foot=left if s==1 else right
        forward=rot(z=h-(0 if s==1 else 180))
        skate=forward@(r if s==1 else r2)
        pole=forward@(-Y)
        axis=forward@X
        if out>.015:
            other=rot(z=h-(180 if s==1 else 0))
            base=right if s==1 else left
            reach=sm(.36,1.09,out)
            opening=sm(.035,.76,out)
            wide=envelope(out,.32,.63,.94,1.43)
            ext,R,Q=free_leg(hip,s,other,32+6*wide,12,10+3*wide,19+4*wide)
            # Déplier la jambe au-dessus de la glace après le passage des talons.
            end=base+other@V((s*.23,.177,.163))
            foot=foot.lerp(end,1-weight).lerp(ext,reach)
            face=rot(z=h-(0 if s==1 else 180)-s*180*opening)
            lifted=face@rot(16*opening,edge*weight*(1 if s==1 else roll))
            skate=lifted.to_quaternion().slerp(R.to_quaternion(),reach).to_matrix()
            foot.z=floor(skate)+blend(.164*(1-weight),ext.z-floor(R),reach)
            pole=(face@(-Y)).lerp(Q@(-Y),reach)
            axis=(face@X).lerp(Q@X,reach)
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
    if kind in ('choctaw','mohawk'):return open_step(c,t)
    return blade_turn(c,t)
