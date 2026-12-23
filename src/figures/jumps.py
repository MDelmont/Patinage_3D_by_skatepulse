from rig import *
from lutz import pose as original

# All times are seconds. Positive angles are counterclockwise about world +Z.
TRIPLE, TOE = 4.62, 4.20
LZ_AIR=(2.00,2.62)
TOE_AIR=(1.62,2.20)

_LZ=.62
_T=.58
_STEP=.48
_TIP=V((0,-.195,-.117))
_PICK=V((.079,.062,0))
_ORIGIN=V((0,.038,1.055))
_SIDES=((1,'.G'),(-1,'.D'))

def _slerp(a,b,f):
    return a.to_quaternion().slerp(b.to_quaternion(),f).to_matrix()

def _complete(d):
    for s,k in _SIDES:
        d['Genou'+k]=tr(d['Jambe'+k].translation,_slerp(d['Cuisse'+k],d['Jambe'+k],.5))
    return {key:d[key] for key in NAMES}

def _move(d,transform):
    return {k:transform@m for k,m in d.items()}

def _leg(d,s,k,F,R,pole=None):
    P=d['Bassin'].translation
    B=d['Bassin'].to_3x3()
    hip=P+B@X*(s*H)
    if pole is None:pole=B@V((.145*s,-1,0))
    knee=ik(hip,F,pole,TH,SH)
    a=down(knee-hip,B@X)
    b=down(F-knee,B@X)
    d['Cuisse'+k]=tr(hip,a)
    d['Jambe'+k]=tr(knee,b)
    d['Genou'+k]=tr(knee,_slerp(a,b,.5))
    d['Patin'+k]=tr(F,R)

def _transform_pose(d,P,B):
    source=d['Bassin']
    r=B@source.to_3x3().transposed()
    return _move(d,tr(P-r@source.translation,r))

def _arc(t):
    # Right back outside, identical curvature and speed before and after the link.
    a=3.58*t/9.6
    return V((9.6*(cos(a)-1),9.6*sin(a),0)),degrees(a)

def _extra(u):
    # Integral of a trapezoidal angular velocity with eased ramps at both ends.
    # No extra speed at release or touchdown, exactly one extra revolution.
    r=.18
    if u>.5:return 360-_extra(1-u)
    x=clamp(u/r)
    return 360*(r*(x**3-.5*x**4)+max(0.,u-r))/(1-r)

def _toe_entry(t):
    """Right backward outside edge, left toe assist, right heel draws through."""
    def K(*a):return series(t,*a)
    b,bz=_arc(t)
    B=rot(z=bz)
    x,y,z,yaw=K((-1.62,-.03,.032,.958,-5),(-1.22,-.047,.063,.922,-2),
        (-.84,-.054,.046,.948,4),(-.52,-.048,.078,.881,6),
        (-.32,-.037,.102,.817,2),(-.235,-.024,.103,.810,-3),
        (-.16,-.021,.096,.835,-2),(-.10,-.016,.071,.876,12),
        (-.06,-.013,.051,.923,30),(-.03,-.008,.042,.98,53),
        (0,0,.038,1.055,85),(.08,0,.038,1.285,181))
    P=b+B@V((x,y,z))
    hip=rot(z=bz+yaw)
    # The upper body winds back, brings the right arm to the left and lifts.
    d=_transform_pose(_complete(original(t)),P,hip)
    # The left toe is fixed in world coordinates after contact. During the
    # last part of the draw only this pick remains in the ice.
    x,y,z,fp,ry=K((-1.62,.206,.28,-.713,37,11),(-1.16,.176,.41,-.663,45,17),
        (-.85,.158,.226,-.706,30,11),(-.54,.207,.421,-.604,43,17),
        (-.35,.248,.497,-.52,56,21),(-.25,.182,.549,-.523,62,15),
        (-.16,.121,.528,-.605,59,9),(-.104,.118,.282,-.65,56,12),
        (-.06,.112,.166,-.712,54,30),(-.03,.085,.081,-.76,53,49),
        (0,.056,-.083,-.83,55,74),(.054,.01,-.11,-.84,52,124))
    r=rot(fp,0,bz+ry)
    f=sm(-.23,-.16,t)
    foot=(P+B@V((x,y,z))).lerp(_PICK-r@_TIP,f)
    if t<-.16:
        h=P+hip@X*H
        if (foot-h).length>.857:foot=h+(foot-h).normalized()*.857
        foot.z=max(foot.z,floor(r)+.016*(1.-f))
    _leg(d,1,'.G',foot,r)

    # Roll onto the heel, let the skating leg pass the toe and then draw it
    # to the flight axis. Its blade leaves 60 ms before the picking foot.
    tilt,edge,turn,x,y,air=K(
        (-1.62,0,-9,0,-.023,0,0),(-.84,0,-10,0,-.025,0,0),
        (-.34,0,-13,0,-.032,0,0),(-.16,0,-12,0,-.03,.012,0),
        (-.11,-1,-9,3,-.03,.035,0),(-.06,-5,-5,13,-.049,.101,0),
        (-.034,4,-3,31,-.081,.144,.029),(-.016,16,-1,50,-.113,.143,.052),
        (0,29,0,69,-.139,.132,.075),(.05,36,0,124,-.142,.038,.17))
    r=B@rot(tilt,edge,turn)
    foot=b+B@V((x,y,floor(r)+air))
    _leg(d,-1,'.D',foot,r)
    return d

def _air(t,toe_assist):
    flight=_T if toe_assist else _LZ
    u=clamp(t/flight)
    d=_complete(original(.52*u))
    # Preserve the physical duration of entry and exit. During flight set the
    # pelvis on a gravity parabola and rotate all joints about its vertical.
    start=_ORIGIN if toe_assist else V((.021,.014,1.055))
    v=3.48 if toe_assist else 3.625
    P=start+V((0,v*t,-.043*u+4.905*t*(flight-t)))
    spin=_extra(u)+(25*(1-sm(0,.15,t)) if toe_assist else 0.)
    hip=rot(z=spin)@d['Bassin'].to_3x3()
    d=_transform_pose(d,P,hip)
    if toe_assist and t<.138:
        # Keep the correct picking leg and skating leg through both the
        # instant of takeoff and the first quarter of the airborne phase.
        q=_toe_entry(0)
        ref=q['Bassin'].inverted()
        s=sm(0,.138,t)
        for side,k in _SIDES:
            init=d['Bassin']@ref@q['Patin'+k]
            target=d['Patin'+k]
            p=init.translation.lerp(target.translation,s)
            r=_slerp(init,target,s)
            _leg(d,side,k,p,r)
    elif not toe_assist and t<.035:
        # Close the millimetric gap between the fixed toe and the original
        # local flight keys at the first positive sample.
        q=original(0)
        at0=d['Bassin']@q['Bassin'].inverted()@q['Patin.D']
        target=d['Patin.D']
        s=sm(0,.035,t)
        _leg(d,-1,'.D',at0.translation.lerp(target.translation,s),_slerp(at0,target,s))
    return d

def _land(after,toe_assist):
    # Resume the same rear outside glide in the new landing position.
    pt=(_ORIGIN+Y*(3.48*_T)) if toe_assist else V((.021,.014+3.625*_LZ,1.055))
    shift=pt-V((.021,1.899,1.055))
    return _move(_complete(original(.52+after)),M.Translation(shift))

def triple(t):
    """3Lz. Left back outside, right pick, right back outside."""
    x=min(TRIPLE,max(0.,t))-2.
    if x<=0:
        d=_complete(original(x))
        if -.215<x<-.16:
            p=d['Patin.D'].translation
            r=d['Patin.D'].to_3x3()
            p.z=max(p.z,floor(r)+.006*sm(-.16,-.19,x))
            _leg(d,-1,'.D',p,r)
        return d
    if x<_LZ:return _air(x,False)
    return _land(x-_LZ,False)

def _toe(t):
    if t<=0:return _toe_entry(t)
    if t<_T:return _air(t,True)
    return _land(t-_T,True)

def toe(t):
    """3T. Continuous right backward entry, left toe pick, right landing."""
    return _toe(min(TOE,max(0.,t))-1.62)

def _link(a,b,f):
    # The right blade stays on the same circular arc. Interpolate postures
    # locally with fixed lengths and solve both knees against actual skates.
    D={}
    def r(name):return _slerp(a[name],b[name],f)
    def p(name):return a[name].translation.lerp(b[name].translation,f)
    P=p('Bassin')
    D['Bassin']=tr(P,r('Bassin'))
    back=r('Buste')
    D['Buste']=tr(P+back@Z*.227,back)
    D['Tête']=tr(P+back@V((0,-.013,.558)),r('Tête'))
    for s,k in _SIDES:
        foot='Patin'+k
        F,R=p(foot),r(foot)
        if s<0:F.z=floor(R)
        else:F.z=max(F.z,floor(R)+.018)
        # The free knee is still turned out at the end of the first jump.
        # Transport its bend plane continuously into the next picking action.
        hint=p('Jambe'+k)-(P+D['Bassin'].to_3x3()@X*(s*H))
        _leg(D,s,k,F,R,hint)
        S=P+back@V((s*SW,0,SZ))
        upper=r('Bras'+k)
        fore=r('Avant-bras'+k)
        elbow=S-upper@Z*UA
        D['Bras'+k]=tr(S,upper)
        D['Avant-bras'+k]=tr(elbow,fore)
        D['Main'+k]=tr(elbow-fore@Z*FA,r('Main'+k))
    return {key:D[key] for key in NAMES}


def transfer(t):
    # Shared 160 ms contact on the right back outside edge.
    after=.08+t
    b,angle=_arc(_STEP)
    base=b+V((-.070,1.89+3.625*(_LZ-.52),0))
    incoming=_land(after,False)
    outgoing=_move(_toe(after-_STEP),tr(base,rot(z=angle)))
    if t<=0:return incoming
    if t>=.16:return outgoing
    return _link(incoming,outgoing,sm(0,.16,t))
