"""Pirouette debout vers la gauche. Trois tours tenus, hors entrée et sortie."""
from rig import *
import assise
from transitions import rotate_pose, mix

# Les raccords extérieurs sont ceux de l'assise. Seule la partie centrée
# se joue sur une horloge différente. Le transfert droit est à 5,70 s.
START = 2.40
HOLD = 3.00
TURNS = 3
PERIOD = .60
OPEN = HOLD + PERIOD*TURNS
CHANGE = 5.70
SHIFT = assise.CHANGE - CHANGE
DURATION = round(8.80-SHIFT, 2)
RATE = 360/PERIOD

def integral(t, a, b, va, vb):
    """Angle parcouru avec une variation douce de la vitesse angulaire."""
    u = clamp((t-a)/(b-a))
    return (b-a)*(va*u+(vb-va)*u**3*(1-.5*u))

# Refermer le mouvement sur la tangente de sortie en conservant une
# vitesse continue. Les quatre tours retirés appartiennent à l'assise.
entry_rate = next(v for t,v in assise.speed if t==START)
end_rate = next(v for t,v in assise.speed if t==assise.CHANGE)
angle_in = assise.yaw(START)
angle_hold = angle_in + (HOLD-START)*(entry_rate+RATE)*.5
angle_open = angle_hold + 360*TURNS
angle_out = assise.yaw(assise.CHANGE) - 4*360
# Résoudre le premier palier d'ouverture, avec un freinage plus doux à la fin.
brake, release, release_rate = 5.04, 5.30, 190.
brake_rate = (2*(angle_out-angle_open) - RATE*(brake-OPEN)
              - release_rate*(CHANGE-brake) - end_rate*(CHANGE-release))/(release-OPEN)
assert RATE > brake_rate > release_rate > end_rate

def angle(t):
    if t<START:return assise.yaw(t)
    if t<HOLD:return angle_in+integral(t,START,HOLD,entry_rate,RATE)
    if t<OPEN:return angle_hold+RATE*(t-HOLD)
    if t>=CHANGE:return assise.yaw(t+SHIFT)-4*360
    return (angle_open + integral(t,OPEN,brake,RATE,brake_rate)
            + integral(t,brake,release,brake_rate,release_rate)
            + integral(t,release,CHANGE,release_rate,end_rate))

def upright(t):
    """Pose autour du centre fixe, dans le repère du bassin avant rotation."""
    def K(*keys):return series(t,*keys)
    # Le contact du rocker décrit un cercle de 41 mm de rayon. On remonte
    # la chaîne depuis la lame en conservant les longueurs du tibia et du fémur.
    ankle,blade = assise.point(3.40)
    ankle += X*.041
    x,y,bend = K((1.94,.053,.117,42),(2.32,.036,.10,32),(2.67,.019,.071,20),
                 (HOLD,.006,.046,7),(OPEN,.006,.046,7),
                 (5.14,.017,.065,17),(5.38,.026,.088,28),(5.66,.018,.112,37))
    span2=TH*TH+SH*SH+2*TH*SH*cos(radians(bend))
    z=ankle.z+sqrt(span2-(x+H-ankle.x)**2-(y-ankle.y)**2)
    P=V((x,y,z))
    pitch,lean,wind,look=K((1.94,9,3,14,9),(2.33,6,2,12,3),
                         (2.70,3,1,5,0),(HOLD,.8,-.4,0,0),(OPEN,.8,-.4,0,0),
                         (5.12,2,-1,-5,-4),(5.55,7,-4,-12,-12))
    back=rot(pitch,lean,wind)
    d={'Bassin':tr(P,rot(.64*pitch)),
       'Buste':tr(P+back@Z*.227,back),
       'Tête':tr(P+back@V((0,-.013,.558)),back@rot(-pitch-1,0,look))}
    # La jambe droite balaie l'extérieur, se croise devant le tibia gauche
    # puis remonte avant de s'ouvrir. La pointe libre reste hors de la glace.
    fx,fy,fz,tip,turn=K(
        (1.94,-.535,.263,.35,50,-32),(2.19,-.504,-.152,.34,31,-35),
        (2.44,-.308,-.363,.389,23,-23),(2.66,-.061,-.277,.46,42,-14),
        (2.83,.061,-.195,.402,55,-11),(HOLD,.115,-.147,.291,49,-8),
        (OPEN,.115,-.147,.291,49,-8),(5.02,-.023,-.235,.397,49,-12),
        (5.25,-.237,-.161,.369,35,-24),(5.51,-.224,.076,.25,17,-16),
        (5.68,-.154,.151,.208,9,-7))
    for k,s,f,r,pole in [
        ('.G',1,ankle,blade,V((.06,-1,0))),
        ('.D',-1,V((fx,fy,fz)),rot(tip,0,turn),V((-.24,-1,0)))]:
        hip=P+X*(s*H)
        knee=ik(hip,f,pole,TH,SH)
        upper,lower=down(knee-hip,X),down(f-knee,X)
        d['Cuisse'+k]=tr(hip,upper)
        d['Jambe'+k]=tr(knee,lower)
        d['Genou'+k]=tr(knee,upper.to_quaternion().slerp(lower.to_quaternion(),.5).to_matrix())
        d['Patin'+k]=tr(f,r)
    arms(d,t)
    return d

def arms(d,t):
    """Former une couronne arrondie, puis déployer les bras pour freiner."""
    width,forward,height,asym=series(t,
        (1.94,.639,-.066,-.087,.052),(2.28,.577,-.268,-.054,.056),
        (2.51,.419,-.372,.087,.054),(2.76,.233,-.299,.32,.034),
        (HOLD,.151,-.087,.436,0),(OPEN,.151,-.087,.436,0),
        (5.01,.361,-.137,.411,.052),(5.29,.612,-.124,.195,.065),
        (5.56,.663,-.135,.002,.062),(5.95,.653,-.144,-.099,.044))
    curved=sm(2.42,HOLD,t)*(1-sm(OPEN,5.28,t))
    back=d['Buste'].to_3x3()
    P=d['Bassin'].translation
    for s,k in [(1,'.G'),(-1,'.D')]:
        shoulder=P+back@V((s*SW,0,SZ))
        wrist=P+back@V((s*width,forward-.62*s*asym,SZ+height+s*asym))
        pole=back@V((s*(.52+.58*curved),.27,-.88+.67*curved))
        elbow=ik(shoulder,wrist,pole,UA,FA)
        upper=down(elbow-shoulder,back@V((0,-1,.16)),'Y')
        lower=down(wrist-elbow,back@V((0,-1,.32)),'Y')
        direction=(wrist-elbow).normalized()*.60+(wrist-shoulder).normalized()*.40-Z*.06
        direction=direction.lerp(back@V((-s*.89,.05,.41)),curved)
        # La paume s'oriente vers l'intérieur au-dessus du front. Garder sa
        # normale hors de l'axe des doigts évite un retournement du poignet.
        palm=back@V((-.1*s,-1,blend(-.30,.57,sm(2.64,HOLD,t))))
        hand=down(direction,palm,'Y')
        d['Bras'+k]=tr(shoulder,upper)
        d['Avant-bras'+k]=tr(elbow,lower)
        d['Main'+k]=tr(wrist,hand)

def reference(t):
    # Retirer le lacet avant interpolation pour ne jamais changer le sens du tour.
    return rotate_pose(assise.pose(t),-assise.yaw(t),O)

def pose(t):
    t=min(DURATION,max(0.,t))
    if t<=1.94:return assise.pose(t)
    if t>=6.28:return assise.pose(t+SHIFT)
    if t<START:
        d=mix(reference(t),upright(t),sm(1.94,START,t))
    elif t<=5.26:
        d=upright(t)
    else:
        normal=reference(t+SHIFT)
        d=mix(upright(t),normal,sm(5.26,5.64,t)) if t<5.64 else normal.copy()
        # Garder les bras ouverts pendant le transfert. Le geste de sortie
        # retrouve ensuite exactement les bras de la glisse d'origine.
        arms(d,t)
        if t>5.76:d=mix(d,normal,sm(5.76,6.28,t))
    return rotate_pose(d,angle(t),O)
