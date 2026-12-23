"""Trois sur le patin gauche, dehors avant vers dedans arrière."""
from rig import *

DURATION=4.0
SPEED=3.2
RATE=24.
TURN=2.

def pivot(t):
    return sm(1.87,2.13,t)

def yaw(t):
    return RATE*t+180*pivot(t)

def velocity(t):
    # La vitesse longitudinale s'inverse sous le pied au sommet du lobe.
    # Sa composante transverse reste nulle même au milieu du retournement.
    return rot(z=yaw(t))@(-Y)*(SPEED*cos(pi*pivot(t)))

_hz=400
_arc=[O.copy()]
for _i in range(int(_hz*DURATION)+1):
    _arc.append(_arc[-1]+velocity((_i+.5)/_hz)/_hz)

def track(t):
    u=clamp(t/DURATION)*DURATION*_hz
    j=int(u)
    return _arc[j].lerp(_arc[j+1],u-j)

def centre(t):
    # L'impulsion se transmet au bassin sans lui imposer la pointe du trois.
    # Les deux arcs sont raccordés par une cubique d'Hermite à tangentes communes.
    def base(u):
        x,y=series(u,(0,.078,.043),(.95,.113,.048),(1.54,.119,.043),
                   (1.72,.119,.043),(2.28,.116,-.043),(2.59,.116,-.043),
                   (3.15,.112,-.047),(4.,.089,-.04))
        return track(u)+rot(z=RATE*u)@V((x,y,0.))
    a,b=1.72,2.28
    if not a<t<b:
        return base(t)
    u=(t-a)/(b-a)
    va=(base(a)-base(a-.002))/.002
    vb=(base(b+.002)-base(b))/.002
    return base(a).lerp(base(b),u*u*(3-2*u))+(b-a)*u*(1-u)*((1-u)*va-u*vb)

def pose(t):
    t=max(0.,min(t,DURATION))
    B=rot(z=yaw(t))
    D={}
    def K(*keys):
        return series(t,*keys)
    # Les griffes restent au-dessus de la glace. Le point de contact se
    # déplace sur le rocker avant puis revient au milieu de la lame.
    edge,pitch,dy,knee=K(
        (0,8,0,0,35),(.80,11,.05,-.014,39),(1.28,13,.10,-.025,45),
        (1.57,14,.18,-.034,51),(1.74,13,.49,-.048,41),
        (1.865,8,2.4,-.085,20),(2.,0,5.1,-.115,7),
        (2.135,-8,2.4,-.085,20),(2.26,-13,.49,-.048,39),
        (2.43,-14,.18,-.034,49),(2.72,-13,.10,-.025,45),
        (3.2,-11,.05,-.014,38),(4.,-9,0,0,35))
    rL=rot(pitch,edge)
    height=floor(rL)
    dx=.002*max(-1.,min(1.,edge/4))
    dz=(-height-rL[2][1]*dy-rL[2][0]*dx)/rL[2][2]
    ankleL=track(t) - B@rL@V((dx,dy,dz))
    P=centre(t)
    direction=K((0,0.),(1.1,-5.),(1.72,-7.),(2.,-3.),(2.31,-8.),(3.1,-6.),(4.,0.))[0]
    hipAxis=B@rot(z=direction)
    span2=TH*TH+SH*SH+2*TH*SH*cos(radians(knee))
    reach=P+hipAxis@X*H-ankleL
    P.z=ankleL.z+sqrt(span2-reach.x**2-reach.y**2)
    hipL=P+hipAxis@X*H
    hipR=P-hipAxis@X*H
    kneeL=ik(hipL,ankleL,B@(-Y),TH,SH)
    # La jambe droite revient près du talon gauche avant de dégager
    # de nouveau l'arrière. Le patin libre ne prend jamais appui.
    lift,spread,turnout,flex,pointed=K(
        (0,34,10,-13,9,20),(.88,41,12,-16,5,21),
        (1.35,40,9,-14,6,20),(1.75,31,7,-9,10,19),
        (2.25,32,8,-9,9,19),(2.67,43,11,-18,6,22),
        (3.18,45,11,-20,5,23),(4.,34,10,-13,9,20))
    c=sm(1.29,1.835,t)*(1-sm(2.15,2.72,t))
    u=rot(lift,0,spread)@rot(z=turnout)
    v=u@rot(flex)
    outstretched=hipR+B@(u@(-Z*TH)+v@(-Z*SH))
    tucked=ankleL+B@V((-.138,.128,.116))
    ankleR=outstretched.lerp(tucked,c)
    rR=(v@rot(pointed)).to_quaternion().slerp(rot(21,0,-6).to_quaternion(),c).to_matrix()
    ankleR.z=max(ankleR.z,floor(rR)+.036)
    pole=(u@(-Y)).lerp(V((-.08,-1,0)),c)
    kneeR=ik(hipR,ankleR,B@pole,TH,SH)
    for k,h,j,f,r,basis in [
        ('.G',hipL,kneeL,ankleL,rL,B@X),
        ('.D',hipR,kneeR,ankleR,rR,B@(u@X).lerp(X,c))]:
        upper=down(j-h,basis)
        lower=down(f-j,basis)
        D['Cuisse'+k]=tr(h,upper)
        D['Jambe'+k]=tr(j,lower)
        D['Genou'+k]=tr(j,upper.to_quaternion().slerp(lower.to_quaternion(),.5).to_matrix())
        D['Patin'+k]=tr(f,B@r)
    # Les épaules conduisent le geste avant le retournement et le retiennent
    # ensuite. Le regard reste dirigé vers l'arc de sortie.
    torso,lean,neck,chin=K((0,11,6,24,-14),(.87,12,8,29,-14),
        (1.55,14,9,28,-15),(1.86,8,5,23,-9),(2.,5,0,7,-6),
        (2.14,8,-5,-19,-9),(2.43,14,-9,-25,-14),
        (3.19,13,-8,-21,-14),(4.,11,-6,-16,-13))
    theta=K((0,-16.),(.78,-10.),(1.22,8.),(1.61,30.),(1.86,53.),
             (2.,88.),(2.14,124.),(2.45,140.),(3.1,153.),(4.,164.))[0]
    tw=theta-180*pivot(t)
    G=rot(z=RATE*t+theta)
    back=B@rot(torso,lean,tw)
    D['Bassin']=tr(P,hipAxis@rot(.64*torso))
    D['Buste']=tr(P+back@Z*.227,back)
    D['Tête']=tr(P+back@V((0,-.013,.558)),back@rot(chin,0,neck))
    for s,k in [(1,'.G'),(-1,'.D')]:
        A=P+back@V((s*SW,0,SZ))
        if s>0:
            x,y,z=K((0,.395,-.32,-.069),(.83,.434,-.254,.014),
                (1.52,.482,-.141,-.021),(1.89,.478,-.165,-.081),
                (2.16,.469,-.202,-.031),(2.61,.451,-.237,.057),
                (3.26,.472,-.179,.046),(4.,.428,-.266,-.051))
        else:
            x,y,z=K((0,.481,.105,-.161),(.83,.491,.126,-.094),
                (1.52,.492,-.081,-.095),(1.89,.445,-.228,-.092),
                (2.16,.481,-.154,-.076),(2.61,.508,.024,-.024),
                (3.26,.493,.122,-.081),(4.,.481,.105,-.161))
        W=A+G@V((s*x,y,z))
        J=ik(A,W,G@V((s*.45,.39,-1.)),UA,FA)
        handDir=((W-J).normalized()*.50+(W-A).normalized()*.50-Z*.08).normalized()
        D['Bras'+k]=tr(A,down(J-A,G@V((0,-1,.18)),axis='Y'))
        D['Avant-bras'+k]=tr(J,down(W-J,G@V((0,-.33,1)),axis='Y'))
        D['Main'+k]=tr(W,down(handDir,G@V((0,-.22,1)),axis='Y'))
    return D
