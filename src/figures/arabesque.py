"""Spirale avant extérieure droite. Distances en mètres, temps en secondes."""
from rig import *

DURATION = 5.6
SPEED = 3.2
RATE = -12.5

def yaw(t):
    return RATE*t

def track(t):
    # Tangente orientée selon l'axe avant du patin, courbe horaire.
    theta = radians(yaw(t))
    radius = SPEED/radians(RATE)
    return V((radius*(1-cos(theta)), -radius*sin(theta), 0.))

def pose(t):
    t=max(0.,min(t,DURATION))
    D={}
    B=rot(z=yaw(t))
    def K(*keys):
        return series(t,*keys)
    # Le genou s'étend pendant la levée de la jambe gauche. L'appui
    # à droite reste sur l'extérieur et la lame reste tangente à l'arc.
    shin,thigh,sway,edge=K(
        (0,15,20,-.143,-8),(.58,21,26,-.150,-9.6),
        (1.09,12,17,-.155,-10.4),(1.60,6,6,-.157,-10.8),
        (1.84,5.4,1.9,-.162,-11.2),(2.87,5.1,.8,-.165,-11.7),
        (3.80,5.8,1.2,-.161,-11.4),(4.29,11,14,-.158,-10.3),
        (4.91,22,27,-.149,-9.2),(5.60,15,20,-.143,-8))
    rR=rot(y=edge)
    ankleR=track(t) + B@V((.145*sin(radians(edge))+.002,0,floor(rR)))
    sh=asin(sway/(TH+SH))
    sa,ta=radians(shin),radians(thigh)
    kneeR=ankleR+B@V((SH*sin(sh),-SH*cos(sh)*sin(sa),SH*cos(sh)*cos(sa)))
    hipR=kneeR+B@V((TH*sin(sh),TH*cos(sh)*sin(ta),TH*cos(sh)*cos(ta)))
    # Inclinaison du bassin et légère ouverture de la hanche libre.
    pitch,lean,twist,neck,chin,hiproll,hipyaw=K(
        (0,11,-6,16,-24,-14,0,0),(.58,16,-8,12,-20,-17,-1,1),
        (1.17,42,-7,4,-10,-34,-6,4),(1.80,63,-5,-5,2,-46,-10,6),
        (2.86,66,-4,-7,4,-49,-11,6),(3.80,63,-5,-5,2,-47,-10,6),
        (4.36,40,-7,4,-12,-32,-5,3),(4.97,16,-7,13,-21,-17,-1,1),
        (5.60,11,-6,16,-24,-14,0,0))
    pelvis=B@rot(.78*pitch,hiproll,hipyaw)
    P=hipR+pelvis@X*H
    hipL=P+pelvis@X*H
    # Extension du genou, ouverture du pied autour de la cuisse, pointe allongée.
    lift,spread,knee,turnout,ankle=K(
        (0,34,10,9,13,20),(.54,40,9,7,17,20),(.92,56,8,6,23,23),
        (1.38,88,7,4,36,26),(1.8,107,6,2,48,29),(2.81,112,5,1.4,53,31),
        (3.8,107,6,2,48,29),(4.25,79,7,4,36,25),
        (4.94,40,10,7,18,20),(5.6,34,10,9,13,20))
    upperL=B@rot(lift,0,-spread)@rot(z=turnout)
    lowerL=upperL@rot(knee)
    kneeL=hipL+upperL@(-Z*TH)
    ankleL=kneeL+lowerL@(-Z*SH)
    for k,h,j,f,r,u,l in [
        ('.G',hipL,kneeL,ankleL,lowerL@rot(ankle),upperL,lowerL),
        ('.D',hipR,kneeR,ankleR,B@rR,down(kneeR-hipR,B@X),down(ankleR-kneeR,B@X))]:
        D['Cuisse'+k]=tr(h,u)
        D['Jambe'+k]=tr(j,l)
        D['Genou'+k]=tr(j,u.to_quaternion().slerp(l.to_quaternion(),.5).to_matrix())
        D['Patin'+k]=tr(f,r)
    back=B@rot(pitch,lean,twist)
    D['Bassin']=tr(P,pelvis)
    D['Buste']=tr(P+back@Z*.227,back)
    D['Tête']=tr(P+back@V((0,-.013,.558)),back@rot(chin,0,neck))
    # Les bras dessinent une diagonale, la main droite en avant de l'épaule.
    for side,k in [(1,'.G'),(-1,'.D')]:
        G=B@rot(z=twist)
        A=P+back@V((side*SW,0,SZ))
        if side>0:
            x,y,z=K((0,.481,.105,-.161),(.63,.457,.124,-.18),
                (1.29,.499,.13,-.035),(1.8,.482,.191,.093),
                (2.72,.449,.235,.141),(3.8,.475,.213,.079),
                (4.38,.503,.084,-.086),(4.97,.459,.093,-.206),
                (5.60,.481,.105,-.161))
        else:
            x,y,z=K((0,.395,-.32,-.069),(.62,.42,-.266,-.117),
                (1.26,.39,-.348,.002),(1.8,.315,-.413,.068),
                (2.9,.271,-.433,.134),(3.8,.305,-.416,.079),
                (4.34,.405,-.331,.012),(4.97,.404,-.284,-.15),
                (5.6,.395,-.32,-.069))
        W=A+G@V((side*x,y,z))
        J=ik(A,W,G@V((side*.45,.39,-1.)),UA,FA)
        handDir=((W-J).normalized()*.50+(W-A).normalized()*.50-Z*.08).normalized()
        D['Bras'+k]=tr(A,down(J-A,G@V((0,-1,.18)),axis='Y'))
        D['Avant-bras'+k]=tr(J,down(W-J,G@V((0,-.33,1)),axis='Y'))
        D['Main'+k]=tr(W,down(handDir,G@V((0,-.22,1)),axis='Y'))
    return D
