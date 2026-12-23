"""Parametric flight and landings. No character or mesh is created here."""
from rig import *
import appels
import jumps as j
from transitions import aof

def euler(after, point):
    """Land on the left back inside edge, with the right leg free to pick or sweep."""
    b,az = j._arc(after)
    r = rot(z=az)
    def K(*keys):return series(after,*keys)
    dx,dy,h,tip,edge = K((-.06,-.07,0,1.14,25,-2),(0,-.091,.009,1.012,17,-5),
        (.057,-.083,.062,.889,3,-8),(.15,-.068,.095,.815,0,-10),
        (.39,-.051,.083,.863,0,-11),(.93,-.046,.044,.922,0,-11),
        (1.55,-.047,.031,.957,0,-10),(2,-.038,.023,.936,0,-9))
    b += point+V((.091,-.009,0))
    p = b + r @ V((dx,dy,h))
    src = j._complete(j.original(.52+after))
    hip = src['Bassin'].to_3x3()
    d = j._transform_pose(src,p,hip)
    foot = rot(tip,edge,az-5*(1-sm(0,.042,after)))
    pos = b + r@V((sin(radians(edge))*.145,0,floor(foot)))
    j._leg(d,1,'.G',pos,foot)
    x,y,z,pitch,yaw = K((0,-.222,.247,-.701,48,-27),
        (.085,-.236,.464,-.55,61,-23),(.25,-.235,.66,-.49,71,-20),
        (.75,-.216,.709,-.443,77,-17),(1.6,-.192,.617,-.572,62,-17),
        (2,-.161,.46,-.656,47,-15))
    appels.free(d,-1,'.D',p+hip@V((x,y,z)),hip@rot(pitch,0,yaw))
    return d

def land(t,kind,point):
    if kind=='Eu':return euler(t,point)
    return j._move(j._complete(j.original(.52+t)),M.Translation(point-V((.021,1.899,0))))

def blend_pose(d,ref,amount):
    """Blend in the pelvis frame. FK for arms and IK for reaching skates."""
    if amount<=0:return d
    p,hip=d['Bassin'].translation,d['Bassin'].to_3x3()
    ref=j._transform_pose(ref,p,hip)
    def R(key):return j._slerp(d[key],ref[key],amount)
    back=R('Buste')
    d['Buste']=tr(p+back@Z*.227,back)
    d['Tête']=tr(p+back@V((0,-.013,.558)),R('Tête'))
    for s,k in j._SIDES:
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
        j._leg(d,s,k,f,R(key),pole(d).lerp(pole(ref),amount))
    return d

def pose(t,kind,count,take,flight):
    x=round(t-take,8)
    if x<=0:return appels.entry(x,kind)
    release=appels.entry(0,kind)
    p0=release['Bassin'].translation
    v={'Lz':3.625,'T':3.48}.get(kind,3.58)
    finish=V((p0.x,p0.y+v*flight,0))
    if x>=flight:return land(x-flight,kind,finish)
    # Ballistic trajectory in metres. Start and end anchors stay shared
    # across different flight times, angles and arm positions.
    u=x/flight
    pos=p0+Y*(v*x)+Z*((1.012-p0.z)*u+4.905*x*(flight-x))
    start=aof(release['Bassin'])
    # The Axel faces forward (-180° plus its drive), adding half a turn.
    angle=360*count-23-start
    ramp=min(angle,flight*(540 if kind=='A' else 660))
    yaw=start+ramp*u+(angle-ramp)*j._extra(u)/360
    hip=rot(z=yaw)
    d=j._transform_pose(j._complete(j.original(.52*u)),pos,hip)
    if count==1:
        # Singles retain a wider check than multi-revolution jumps.
        if kind=='Eu':
            appels.arms(d,.396,-.229,-.173)
            for s,k in j._SIDES:
                xyz=(.065,-.105,-.80) if s==1 else (-.17,.155,-.786)
                j._leg(d,s,k,pos+hip@V(xyz),hip@rot(36,0,12*s))
        else:
            amount=sm(.02,.29,u)*(1-sm(.69,.985,u))
            mid=j._move(d,M.Identity(4))
            appels.arms(mid,.047,-.37,-.127)
            j._leg(mid,1,'.G',pos+hip@V((.026,-.197,-.72)),hip@rot(39,0,15))
            blend_pose(d,mid,amount*.79)
    if u<.32:blend_pose(d,release,1-sm(0,.32,u))
    if kind in ('S','A') and u<.32:
        # Clear the free boot to the side before crossing the ankles.
        open_out=sm(0,.16,u)*(1-sm(.16,.27,u))
        draw=sm(.02,.20,u)*(1-sm(.20,.32,u))
        for s,k in j._SIDES:
            m=d['Patin'+k]
            f=m.translation+hip@V((s*.068*open_out,-s*.079*draw,.019*draw))
            j._leg(d,s,k,f,m.to_3x3())
    # Guide the landing boot onto the front of the blade, including for
    # shorter flights where a time-scaled double would touch too early.
    opening=.48 if kind=='Eu' else .81
    if u>opening:blend_pose(d,land(0,kind,finish),sm(opening,1,u))
    return d
