"""Outils communs des pas et des glisses, sans geste propre à une figure.

L'axe local X pointe à gauche de la patineuse, son regard suit -Y.
"""
from rig import *
from transitions import side

SPEED=2.85
RATE=27.
RADIUS=SPEED/radians(RATE)
# Tenue par défaut des glisses et durée totale, en secondes.
HOLD=3.
DURATION=4.+HOLD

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

def arc(t,f,e):
    radius=e*SPEED/radians(RATE)
    h=f*e*RATE*t
    a=radians(h)
    return V((radius*(1-cos(a)),-radius*sin(a),0)),h

def timed(u,slow,duration):
    # Intégrale d'une vitesse qui retrouve SPEED aux extrémités.
    x=clamp(abs(u)/duration)
    return u-(1-slow/SPEED)*copysign(duration*(x-x**3+.5*x**4),u)

def blade(p,h,roll=0,pitch=0,rise=0):
    a,r=support(pitch,roll,-.195 if pitch>=40 else -.012)
    B=rot(z=h)
    return p+B@a+Z*rise,B@r,B

def mix(A,B,v,lift=0):
    a,r,k=A
    b,q,j=B
    if v>=1 and not lift:return B
    if v<=0 and not lift:return A
    R=r.to_quaternion().slerp(q.to_quaternion(),v).to_matrix()
    ankle=a.lerp(b,v)
    ankle.z=floor(R)+blend(a.z-floor(r),b.z-floor(q),v)+lift
    return ankle,R,k.to_quaternion().slerp(j.to_quaternion(),v).to_matrix()

def height(e):
    a,_=support(0,9*e,-.012)
    delta=V((e*.083+H,.044,0))-a
    return a.z+sqrt(TH*TH+SH*SH+2*TH*SH*cos(radians(36))-delta.x**2-delta.y**2)

def pose_legs(d,root,hips,feet):
    axis=rot(z=hips)@X
    for s,(end,R,Q) in zip((1,-1),feet):
        hip=root+axis*(s*H)
        knee=ik(hip,end,Q@(-Y),TH,SH)
        limb(d,s,hip,knee,end,R,Q@X)
    return d

def trailing(root,h,s):
    B=rot(z=h)
    return free_leg(root+B@X*(s*H),s,B,32,12,10,19)

def normal(e,sig):
    """Pose de glisse sur une carre, commune aux entrées et aux sorties."""
    root=V((.083*e,.044,height(e)))
    foot,r=support(0,9*e,-.012)
    d=body(root,0,-13*sig,11,6*e,17*sig,.12*sig,.486,0)
    return pose_legs(d,root,0,[(foot,r,rot()),free_leg(root-X*H,-1,rot(),32,12,10,19)])
