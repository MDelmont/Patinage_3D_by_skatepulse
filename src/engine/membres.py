"""Géométrie des membres, sans aucune donnée de mouvement."""
from rig import *

SIDES = ((1,'.G'),(-1,'.D'))
TIP = V((0,-.195,-.117))

def slerp(a,b,f):
    return a.to_quaternion().slerp(b.to_quaternion(),f).to_matrix()

def complete(d):
    for s,k in SIDES:
        d['Genou'+k]=tr(d['Jambe'+k].translation,slerp(d['Cuisse'+k],d['Jambe'+k],.5))
    return {key:d[key] for key in NAMES}

def move(d,transform):
    return {k:transform@m for k,m in d.items()}

def leg(d,s,k,F,R,pole=None):
    P=d['Bassin'].translation
    B=d['Bassin'].to_3x3()
    hip=P+B@X*(s*H)
    if pole is None:pole=B@V((.145*s,-1,0))
    knee=ik(hip,F,pole,TH,SH)
    a=down(knee-hip,B@X)
    b=down(F-knee,B@X)
    d['Cuisse'+k]=tr(hip,a)
    d['Jambe'+k]=tr(knee,b)
    d['Genou'+k]=tr(knee,slerp(a,b,.5))
    d['Patin'+k]=tr(F,R)

def transform(d,P,B):
    source=d['Bassin']
    r=B@source.to_3x3().transposed()
    return move(d,tr(P-r@source.translation,r))

def upper(d, back, neck):
    """Transport the arms in thoracic space, keeping the original bone lengths."""
    p = d['Bassin'].translation
    inv = d['Buste'].to_3x3().transposed()
    move = back @ inv
    for s,k in SIDES:
        for part in ('Bras','Avant-bras','Main'):
            m = d[part+k]
            d[part+k] = tr(p + move @ (m.translation-p), move @ m.to_3x3())
    d['Buste'] = tr(p+back@Z*.227,back)
    d['Tête'] = tr(p+back@V((0,-.013,.558)),back@neck)

def arms(d, spread, reach, height):
    back = d['Buste'].to_3x3()
    p = d['Bassin'].translation
    for s,k in SIDES:
        start = p + back @ V((s*SW,0,SZ))
        delta = back @ V((s*spread,reach,height+.024*s))
        wrist = start + delta.normalized()*min(.53,delta.length)
        # Keep the elbow behind the wrist in the Axel backswing. A pole
        # parallel to the hand path can flip the elbow through the arm.
        swing = sm(-.31,-.085,reach)
        pole = V((s*.48,.6,-1)).lerp(V((s*.52,1.05,-.31)),swing)
        elbow = ik(start,wrist,back@pole,UA,FA)
        d['Bras'+k] = tr(start,down(elbow-start,back@(-Y),'Y'))
        d['Avant-bras'+k] = tr(elbow,down(wrist-elbow,back@V((s*.64,-.66,.75)),'Y'))
        direction = (wrist-elbow).normalized()*.74+delta.normalized()*.26-Z*.09
        d['Main'+k] = tr(wrist,down(direction,back@V((0,-.27,1)),'Y'))

def free(d,s,k,foot,r,clearance=.022):
    hip = d['Bassin'].translation + d['Bassin'].to_3x3() @ X*(H*s)
    if (foot-hip).length>.858:
        foot = hip+(foot-hip).normalized()*.858
    foot.z = max(foot.z,floor(r)+clearance)
    leg(d,s,k,foot,r)

def blend_pose(d,ref,amount):
    """Blend in the pelvis frame. FK for arms and IK for reaching skates."""
    if amount<=0:return d
    p,hip=d['Bassin'].translation,d['Bassin'].to_3x3()
    ref=transform(ref,p,hip)
    def R(key):return slerp(d[key],ref[key],amount)
    back=R('Buste')
    d['Buste']=tr(p+back@Z*.227,back)
    d['Tête']=tr(p+back@V((0,-.013,.558)),R('Tête'))
    for s,k in SIDES:
        pos=p+back@V((s*SW,0,SZ))
        for name,length in (('Bras',UA),('Avant-bras',FA),('Main',0)):
            r=R(name+k)
            d[name+k]=tr(pos,r)
            pos-=r@Z*length
        key='Patin'+k
        f=d[key].translation.lerp(ref[key].translation,amount)
        # Interpolate the actual knee pole to keep the turnout at touchdown.
        def pole(pose):
            a=pose['Cuisse'+k].translation
            n=(pose[key].translation-a).normalized()
            l=pose['Jambe'+k].translation-a
            return (l-n*l.dot(n)).normalized()
        leg(d,s,k,f,R(key),pole(d).lerp(pole(ref),amount))
    return d

def interpoler_appui(a,b,f):
    # The right blade stays on the same circular arc. Interpolate postures
    # locally with fixed lengths and solve both knees against actual skates.
    D={}
    def r(name):return slerp(a[name],b[name],f)
    def p(name):return a[name].translation.lerp(b[name].translation,f)
    P=p('Bassin')
    D['Bassin']=tr(P,r('Bassin'))
    back=r('Buste')
    D['Buste']=tr(P+back@Z*.227,back)
    D['Tête']=tr(P+back@V((0,-.013,.558)),r('Tête'))
    for s,k in SIDES:
        foot='Patin'+k
        F,R=p(foot),r(foot)
        if s<0:F.z=floor(R)
        else:F.z=max(F.z,floor(R)+.018)
        # The free knee is still turned out at the end of the first jump.
        # Transport its bend plane continuously into the next picking action.
        hint=p('Jambe'+k)-(P+D['Bassin'].to_3x3()@X*(s*H))
        leg(D,s,k,F,R,hint)
        S=P+back@V((s*SW,0,SZ))
        upper=r('Bras'+k)
        fore=r('Avant-bras'+k)
        elbow=S-upper@Z*UA
        D['Bras'+k]=tr(S,upper)
        D['Avant-bras'+k]=tr(elbow,fore)
        D['Main'+k]=tr(elbow-fore@Z*FA,r('Main'+k))
    return {key:D[key] for key in NAMES}

def arc(courbe,t):
    """Point et orientation sur une courbe (vitesse en m/s, rayon en m)."""
    v,r=courbe
    a=v*t/r
    return V((r*(cos(a)-1),r*sin(a),0)),degrees(a)
