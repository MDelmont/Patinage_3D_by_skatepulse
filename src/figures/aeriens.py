"""Sauts chorégraphiques sur les profils de pas. Temps en secondes, unités SI."""
from functools import lru_cache
from rig import *
from transitions import rotate_pose, side
from pas import body, support, SPEED
from croises import arc, pose_legs
from envol import connect, mass_center, GRAVITY
from positions import between
from spirales import normal
import elan_aerien

OFF=1.84
FLIGHT={'split':.54,'russian':.54,'butterfly':.46}
OUT=1.84
TIP=V((0,-.195,-.117))
MIRROR=M.Diagonal(V((-1,1,1,1)))

def right_pose(sig):
    d=normal(1,sig)
    def swap(k):
        return k[:-1]+('D' if k.endswith('G') else 'G') if k.endswith(('.G','.D')) else k
    return {k:MIRROR@d[swap(k)]@MIRROR for k in NAMES}

def leg(d,s,r,flex,tip):
    k=side(s)
    hip=d['Bassin']@V((s*H,0,0))
    shin=r@rot(flex)
    knee=hip-r@Z*TH
    boot=knee-shin@Z*SH
    d['Cuisse'+k]=tr(hip,r)
    d['Genou'+k]=tr(knee,between(r,shin,.5))
    d['Jambe'+k]=tr(knee,shin)
    d['Patin'+k]=tr(boot,shin@rot(tip))

def flip(t):
    # Le dernier piqué de l'appel de flip reste immobile dans la glace.
    if t>=-.66:return rotate_pose(elan_aerien.flip(t),180,O)
    origin,yaw=arc(t,-1,-1)
    first=rotate_pose(normal(-1,1),yaw,origin)
    if t< -1.61:return rotate_pose(first,180,O)
    return rotate_pose(connect(first,elan_aerien.flip(t),sm(-1.61,-.66,t),1),180,O)

def split_landing(t):
    # Contact bref de la pointe gauche, puis transfert sur la lame droite.
    point,yaw=arc(t,1,-1)
    def K(*keys):return series(t,*keys)
    z,dx,dy,pitch,edge=K((0,1.027,.007,.018,12,4),(.05,.926,.006,.008,13,6),
       (.105,.818,-.008,-.007,12,9),(.19,.796,-.05,-.012,8,11),
       (.45,.896,-.085,.024,13,12),(.85,.96,-.08,.04,10,9))
    root=V((dx,dy,z))
    d=body(root,0,-12+26*sm(0,.52,t),pitch,-5,-9,-.095,.49,.11-.056*sm(.3,1,t))
    # La nouvelle lame avance sous le corps avant de prendre la charge.
    a,r=support(0,-edge,-.012)
    lift,lead,tip=K((0,.176,-.297,17),(.05,.06,-.192,7),(.1,0,-.104,0),(.4,0,0,0))
    r=rot(tip,-edge)
    a+=V((-.091*(1-sm(.08,.38,t)),lead,0))
    a.z=floor(r)+lift
    fixed=rot(z=-yaw)@(V((.098,-.08,0))-point)
    roll=sm(.125,.42,t)
    blade=rot(55+15*roll,0,-yaw+22*roll)
    ank=fixed-blade@TIP
    end=root+V((.226,.62,-.51))
    ank=ank.lerp(end,sm(.125,.28,t))
    ank.z+=.039*sm(.125,.17,t)*(1-sm(.17,.28,t))
    pose_legs(d,root,0,[(ank,blade,rot(z=15*roll)),(a,r,rot())])
    d=connect(d,right_pose(1),sm(.67,1.55,t),-1)
    return rotate_pose(d,yaw,point)

def spread(russian):
    d=body(O,0,0,24 if russian else 5,0,0,.0 if russian else .156,.524,.014 if russian else .332)
    if russian:
        # Deux jambes ouvertes dans le plan frontal, pointes vers l'extérieur.
        for s in (1,-1):
            leg(d,s,rot(y=-101*s)@rot(z=s*64),2,28)
    else:
        # Écart sagittal. Pied avant pointé, hanche arrière ouverte.
        leg(d,1,rot(-92),2,29)
        leg(d,-1,rot(89,0,4)@rot(z=-61),2,27)
    return d

def butterfly(t):
    # Corps au ras de la glace au creux du balancé, deux battements
    # décalés vers l'arrière et reprise sur le patin droit.
    def K(*keys):return series(t,*keys)
    pitch,wind,chin=K((-.98,22,-18,-17),(-.52,58,-26,-38),
       (-.25,99,-23,-43),(0,82,-10,-44),(.22,90,4,-43),(.46,83,9,-45),
       (.72,71,16,-43),(1.24,29,17,-20))
    d=body(O,0,wind,pitch,0,0,.155,.49,.085-.235*sm(-.62,-.3,t)*(1-sm(-.23,-.02,t)))
    d['Tête']=tr(d['Tête'].translation,rot(pitch,0,wind)@rot(chin,0,-wind*.4))
    left,bend,turn=K((-.96,-25,44,0),(-.27,-58,96,0),(-.12,-45,72,0),
         (0,-6,13,0),(.10,39,9,-8),(.23,102,3,-13),(.35,128,3,-12),
         (.46,112,4,-10),(.72,95,5,-12),(1.19,42,12,-10))
    right,flex,az=K((-.96,39,13,11),(-.46,42,32,14),(-.25,30,55,18),
         (-.12,59,25,17),(0,101,6,14),(.11,131,3,12),(.22,107,3,12),
         (.34,50,5,8),(.46,-12,28,0),(.58,-47,80,0),(.78,-32,56,0),(1.22,-16,34,0))
    leg(d,1,rot(left,0,turn)@rot(z=29*sm(.05,.29,t)),bend,26)
    leg(d,-1,rot(right,0,az)@rot(z=-29*(1-sm(.2,.44,t))),flex,26)
    la,lr=support(34*sm(-.105,0,t),11-10*sm(-.18,0,t),-.012-.183*sm(-.13,0,t))
    ra,rr=support(19*(1-sm(.46,.555,t)),-11+8*(1-sm(.46,.6,t)),-.012-.158*(1-sm(.46,.56,t)))
    for k,target,w in (('.G',lr,1-sm(0,.085,t)),('.D',rr,sm(.354,.46,t))):
        foot=d['Patin'+k]
        d['Patin'+k]=tr(foot.translation,between(foot.to_3x3(),target,w))
    if t<=0:
        d=rotate_pose(d,0,la-d['Patin.G'].translation)
        d=connect(normal(1,1),d,sm(-1.61,-.83,t),1)
        p,h=arc(t,1,1)
        return rotate_pose(d,h+19*clamp(1+t/.133)**2,p)
    if t>=.46:
        d=rotate_pose(d,0,ra-d['Patin.D'].translation)
        d=connect(d,right_pose(-1),sm(1.09,1.98,t),-1)
        p,h=arc(t-.46,-1,-1)
        return rotate_pose(d,180+h-17*clamp(1-(t-.46)/.119)**2,-p)
    return rotate_pose(d,19+144*t/.46,O)

@lru_cache(None)
def anchors(kind):
    fly=kind=='butterfly'
    duration=FLIGHT[kind]
    first=butterfly(0) if fly else flip(0)
    last=butterfly(duration) if fly else split_landing(0)
    a=mass_center(first)
    b=mass_center(last)
    delta=V((a.x-b.x,a.y-b.y-duration*(SPEED if fly else 3.45),0))
    return a,b+delta,delta,rotate_pose(first,120,O),last,spread(kind=='russian')

def pose(t,kind):
    dt=FLIGHT[kind]
    u=round(t-OFF,6)
    fly=kind=='butterfly'
    a,b,delta,first,last,peak=anchors(kind)
    if u<=0 or u>=dt:
        pre=u<=0
        if not fly:
            return flip(u) if pre else rotate_pose(split_landing(u-dt),0,delta)
        d=rotate_pose(butterfly(u),0,O if pre else delta)
        # Compenser le transfert de masse du battement juste avant
        # et après le vol, sans changer l'altitude imposée par la lame.
        distance=-u if pre else u-dt
        if distance<.37:
            center=(a if pre else b)+Y*(SPEED*distance*(1 if pre else -1))
            shift=center-mass_center(d)
            shift.z=0
            d=rotate_pose(d,0,shift*(1-sm(.045,.37,distance)))
        return d
    if fly:
        d=butterfly(u)
    else:
        p=u/dt
        d=connect(first,peak,sm(0,.475,p),-1) if p<.5 else connect(peak,last,sm(.525,1,p),1)
        d=rotate_pose(d,-120*(1-sm(-.05,.31,u))/(1-sm(-.05,.31,0)),O)
    # Après l'appel, toutes les articulations suivent le même centre
    # de masse. Les variations d'écart ne modifient pas sa trajectoire.
    center=a.lerp(b,u/dt)+Z*(.5*GRAVITY*u*(dt-u))
    return rotate_pose(d,0,center-mass_center(d))
