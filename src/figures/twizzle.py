"""LFO travelling twizzle, three counterclockwise revolutions, then LFO glide.
Times in seconds, absolute Blender coordinates in metres, headings in degrees.
"""
from rig import *

DURATION=4.0
TIMINGS=(0.,1.,1.7,2.3,3.,4.)
PHASES=tuple(zip(TIMINGS,('Entrée','Premier tour','Deuxième tour','Troisième tour','Sortie')))
TURN_TIMES=TIMINGS[1:5]
# 15 deg/s on the entrance and departure, 600 deg/s in the middle.
# Integrated smoothstep on speed gives a continuous lift into and out of the rotations.
_RAMP=120./585.
def _start(dt):
    u=clamp(dt/_RAMP)
    return 15*dt+585*(_RAMP*(u**3-.5*u**4)+max(0.,dt-_RAMP))
def yaw(t):
    return 15+_start(t-1) if t<=2 else 1095-_start(3-t)
def phase(t):
    """Cumulative angle within the turns, from 0 to 1080 degrees."""
    return min(1080.,max(0.,yaw(t)-15))
def turn(t):
    return phase(t)/360.

# The moving centre follows two tangent arcs and a straight line. The blade
# rolls between its front and rear rockers in the travelling part, making
# two narrow lobes per revolution while the upper body keeps moving forward.
_PHI=15.
_BASE=rot(z=_PHI)
_SPEED=2.56
def axis(t):
    if t<1 or t>3:
        dt=t-1 if t<1 else t-3
        rate=radians(15.)
        r=3.2/rate
        return axis(1 if t<1 else 3)+_BASE@V((r*(1-cos(rate*dt)),-r*sin(rate*dt),0.))
    u=min(t-1,3-t)
    k=clamp(u/.30)
    dist=(_SPEED+.096)-_SPEED*u-.64*.30*(k-k**3+.5*k**4)
    return _BASE@Y*(dist if t<=2 else -dist)

def _rocker(t):
    a=radians(phase(t))
    u=min(t-1.,3.-t)
    if u<=0:return -.017
    slope=radians(15+585*sm(0.,_RAMP,u))
    v=3.2-.64*sm(0.,.3,u)
    contact=-(v/slope-2*_SWING)*sin(a)
    return blend(-.017,max(-.105,min(.103,contact)),sm(0.,.12,u))

_SWING=.5*(_SPEED/radians(600)-.102)
def _foot(t):
    a=radians(phase(t))
    B=rot(z=yaw(t))
    tw=sm(.70,1.02,t)*(1-sm(2.98,3.30,t))
    edge=blend(7.+2.*(sm(.34,.79,t)-sm(3.21,3.66,t)),6.2*cos(a),tw)
    pitch=series(_rocker(t),(-.105,2.4),(-.085,1.13),(-.065,.6),(-.035,.25),
                 (0.,0.),(.043,-.66),(.072,-1.7),(.103,-3.6))[0]
    foot=B@rot(pitch,edge)
    # Half of the extra travel per radian appears as lateral ankle travel.
    x=-_SWING*blend(1.,cos(a),tw)+.145*sin(radians(edge))
    y=-_SWING*sin(a)*tw
    pos=axis(t)+B@V((x,y,floor(foot)))
    return pos,foot

def gl(t):
    """Left edge contact point, interpolated across the short blade rocker."""
    a,R=_foot(t)
    pitch=asin(R[2][1])
    y=(_rocker(t)-a.z*sin(pitch))/cos(pitch)
    x=-.002*max(-1.,min(1.,R[2][0]/.015))
    z=(-a.z-R[2][0]*x-R[2][1]*y)/R[2][2]
    p=a+R@V((x,y,z));p.z=0.
    return p

def pose(t):
    t=min(DURATION,max(0.,t))
    def K(*keys):return series(t,*keys)
    D={}
    B=rot(z=yaw(t))
    A=axis(t)
    ankleL,rL=_foot(t)
    gathered=sm(.75,1.24,t)*(1.-sm(2.76,3.24,t))
    # Keep the skating knee soft but quiet throughout the turns.
    x,y,z=K((0,.026,.059,.951),(.46,.036,.066,.938),(.78,.048,.077,.896),
        (.96,.037,.058,.909),(1.18,.013,.028,.966),(1.34,.009,.022,.976),
        (2.,.009,.022,.977),(2.66,.009,.022,.976),(2.82,.013,.028,.968),
        (3.03,.044,.069,.916),(3.23,.053,.085,.893),(3.64,.038,.071,.933),(4.,.027,.058,.952))
    P=A+B@V((x,y,z))
    hipL=P+B@X*H
    kneeL=ik(hipL,ankleL,B@V((.042,-1,0)),TH,SH)
    # Draw the free skate alongside the left calf, toes pointed down.
    x,y,z,openHip,point=K(
        (0,-.213,.467,-.690,-17,16),(.44,-.231,.49,-.651,-20,17),
        (.76,-.238,.522,-.594,-22,19),(.95,-.192,.371,-.571,-16,21),
        (1.1,-.139,.165,-.558,-11,19),(1.24,-.113,.047,-.557,-9,16),
        (1.65,-.11,.039,-.549,-9,17),(2.45,-.11,.039,-.549,-9,17),
        (2.79,-.116,.054,-.555,-10,17),(2.99,-.173,.30,-.566,-19,20),
        (3.22,-.227,.516,-.578,-23,18),(3.56,-.224,.611,-.551,-21,18),
        (4.,-.212,.556,-.622,-18,17))
    extension=(1.-sm(.74,1.1,t))+sm(3.,3.45,t)
    y=blend(y,sqrt(max(0.,.856**2-z*z-(x+H)**2)),extension)
    anchor=B.transposed()@(ankleL-P)
    x-=gathered*.039*cos(radians(phase(t)))
    y+=gathered*(anchor.y+.022)*.49
    hipR=P-B@X*H
    ankleR=P+B@V((x,y,z))
    base=B@rot(z=openHip)
    kneeR=ik(hipR,ankleR,base@(-Y),TH,SH)
    rR=down(ankleR-kneeR,base@X)@rot(point)
    for k,h,j,f,r,side in [('.G',hipL,kneeL,ankleL,rL,B@X),('.D',hipR,kneeR,ankleR,rR,base@X)]:
        upper=down(j-h,side)
        lower=down(f-j,side)
        D['Cuisse'+k]=tr(h,upper)
        D['Jambe'+k]=tr(j,lower)
        D['Genou'+k]=tr(j,upper.to_quaternion().slerp(lower.to_quaternion(),.5).to_matrix())
        D['Patin'+k]=tr(f,r)
    # The shoulders lead into the first turn and check the last.
    pitch,lean,tw,neck,chin=K((0,11,4,-18,27,-12),(.44,14,5,-21,27,-15),(.76,18,6,-18,25,-20),
        (.94,12,4,0,20,-13),(1.11,7,2,14,6,-7),(1.29,3.5,0,5,0,-4),
        (1.8,3,0,2,0,-5),(2.60,3,0,2,0,-5),(2.82,5,1,-1,3,-7),
        (3,12,4,-17,17,-14),(3.25,18,5,-22,27,-21),(3.67,16,6,-14,23,-19),(4,13,5,-10,19,-16))
    back=B@rot(pitch,lean,tw)
    D['Bassin']=tr(P,B@rot(.64*pitch))
    D['Buste']=tr(P+back@Z*.227,back)
    D['Tête']=tr(P+back@V((0,-.013,.558)),back@rot(chin,0,neck))
    G=B@rot(z=tw)
    for s,k in [(1,'.G'),(-1,'.D')]:
        shoulder=P+back@V((s*SW,0,SZ))
        if s>0:
            x,y,z=K((0,.392,-.33,-.105),(.49,.411,-.312,-.022),(.78,.407,-.304,-.096),
                    (.98,.278,-.38,-.105),(1.1,.07,-.32,-.094),(1.24,-.147,-.228,-.070),
                    (1.65,-.161,-.208,-.061),(2.54,-.161,-.208,-.061),(2.8,-.138,-.24,-.084),
                    (2.94,.131,-.4,-.127),(3.09,.402,-.283,-.116),(3.37,.497,-.133,.008),
                    (3.68,.478,-.14,.156),(4.,.445,-.228,.126))
        else:
            x,y,z=K((0,.46,.161,-.147),(.49,.483,.172,-.074),(.78,.478,.181,-.042),
                    (.96,.459,-.051,-.195),(1.09,.187,-.341,-.224),(1.24,-.149,-.206,-.178),
                    (1.65,-.177,-.191,-.164),(2.54,-.177,-.191,-.164),(2.8,-.144,-.205,-.159),
                    (2.96,.144,-.359,-.192),(3.12,.442,-.162,-.202),(3.38,.503,.072,-.086),
                    (3.71,.478,.129,-.143),(4.,.455,.14,-.186))
        wrist=shoulder+G@V((s*x,y,z))
        elbow=ik(shoulder,wrist,G@V((s*(.45+.32*gathered),.32,-1)),UA,FA)
        D['Bras'+k]=tr(shoulder,down(elbow-shoulder,G@V((0,-1,.18)),axis='Y'))
        D['Avant-bras'+k]=tr(elbow,down(wrist-elbow,G@V((0,-.33,1)),axis='Y'))
        soft=sm(1.05,1.30,t)*(1.-sm(2.71,2.96,t))
        tangent=((wrist-elbow).normalized()*.77+(wrist-shoulder).normalized()*.23-Z*.065).normalized()
        tangent=tangent.lerp(G@V((-s,-.02,.245 if s>0 else .085)),.77*soft)
        D['Main'+k]=tr(wrist,down(tangent,G@V((0,-.25-.75*soft,1-.86*soft)),axis='Y'))
    return D
