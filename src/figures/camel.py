"""Pirouette allongée avant sur le pied gauche. Unités en mètres et secondes."""
from rig import *
import assise
from transitions import rotate_pose, mix

PIVOT = 1.86
HOLD = 2.60
TURNS = 3
PERIOD = .90
OPEN = HOLD + PERIOD*TURNS
RISE = 5.99
CHANGE = 6.50
SHIFT = assise.CHANGE - CHANGE
DURATION = round(8.80-SHIFT,2)
RATE = 360/PERIOD

# Conserver la courbe de départ et la tangente de sortie de l'assise.
# Le corps déployé tourne moins vite. Lors du redressement, la réduction
# du rayon de la jambe libre produit une brève accélération avant le freinage.
rates = dict(assise.speed)
entry = assise.yaw(PIVOT)
on_axis = entry + (HOLD-PIVOT)*(rates[PIVOT]+RATE)/2
after_turns = on_axis + TURNS*360
exit_angle = assise.yaw(assise.CHANGE)-4*360
peak = (2*(exit_angle-after_turns)-RATE*(RISE-OPEN)
        -rates[assise.CHANGE]*(CHANGE-RISE))/(CHANGE-OPEN)
assert RATE < peak < 600

def sweep(t,a,b,w0,w1):
    """Intégrale d'une vitesse angulaire dont les deux pentes limites sont nulles."""
    u=clamp((t-a)/(b-a))
    return (b-a)*(w0*u+(w1-w0)*u**3*(1-.5*u))

def angle(t):
    if t<PIVOT:return assise.yaw(t)
    if t<HOLD:return entry+sweep(t,PIVOT,HOLD,rates[PIVOT],RATE)
    if t<OPEN:return on_axis+(t-HOLD)*RATE
    if t<CHANGE:
        return (after_turns + sweep(t,OPEN,RISE,RATE,peak)
                + sweep(t,RISE,CHANGE,peak,rates[assise.CHANGE]))
    return assise.yaw(t+SHIFT)-4*360

def arms(d,t):
    """L'épaule gauche mène la courbe, la droite s'ouvre en arrière."""
    chest=d['Buste'].to_3x3()
    pelvis=d['Bassin'].translation
    lead,=series(t,(.80,-19),(1.44,-24),(1.92,-7),(HOLD,5),
                  (3.95,9),(OPEN,5),(5.84,-3),(6.54,-18),(7.05,-14))
    plane=rot(z=lead)
    for s,k in ((1,'.G'),(-1,'.D')):
        if s>0:
            x,y,z=series(t,(.80,.419,-.302,-.026),(1.44,.381,-.349,-.065),
                 (1.86,.439,-.287,-.061),(2.21,.465,-.244,.018),
                 (HOLD,.455,-.244,.067),(3.96,.483,-.168,.103),
                 (OPEN,.459,-.239,.071),(5.80,.451,-.177,-.081),
                 (6.28,.473,-.16,-.065),(6.62,.500,-.054,-.057),(7.07,.515,-.01,-.003))
        else:
            x,y,z=series(t,(.80,.485,.158,-.104),(1.44,.439,.267,.013),
                 (1.86,.371,.342,.023),(2.21,.338,.389,.038),
                 (HOLD,.391,.332,.041),(3.96,.343,.383,.060),
                 (OPEN,.40,.329,.017),(5.84,.439,.21,-.117),
                 (6.23,.467,-.045,-.104),(6.54,.414,-.249,-.132),(7.07,.457,-.213,-.124))
        shoulder=pelvis+chest@V((s*SW,0,SZ))
        wrist=shoulder+plane@V((s*x,y,z))
        elbow=ik(shoulder,wrist,plane@V((s*.44,.58,-.88)),UA,FA)
        line=(wrist-elbow).normalized()*.54+(wrist-shoulder).normalized()*.46-Z*.091
        d['Bras'+k]=tr(shoulder,down(elbow-shoulder,plane@V((0,-1,.18)),'Y'))
        d['Avant-bras'+k]=tr(elbow,down(wrist-elbow,plane@V((0,-.33,1)),'Y'))
        d['Main'+k]=tr(wrist,down(line,plane@V((0,-.22,1)),'Y'))

def extension(t,source):
    """Résoudre les jambes depuis le contact de lame, dans le repère du pivot."""
    def K(*keys):return series(t,*keys)
    # La lame passe du dehors avant gauche au petit cercle arrière intérieur.
    # Seul le contact est partagé. La jambe droite reste derrière le corps.
    ankle,blade=assise.point(source)
    ankle+=rot(z=-assise.yaw(source))@assise.gl(source)
    shin,thigh,sway=K(
        (.80,21,26,.17),(1.30,27,34,.205),(1.58,31,40,.16),
        (1.80,24,30,.109),(2.07,15,19,.082),(2.35,8,7,.077),
        (HOLD,5.8,2.4,.076),(3.95,5.1,2.1,.075),(OPEN,5.8,2.4,.076),
        (5.66,8,9,.064),(6.03,13,16,.061),(6.45,17,21,.055))
    sh=asin(sway/(TH+SH))
    a,b=radians(shin),radians(thigh)
    knee=ankle+SH*V((sin(sh),-cos(sh)*sin(a),cos(sh)*cos(a)))
    left=knee+TH*V((sin(sh),cos(sh)*sin(b),cos(sh)*cos(b)))

    # L'inclinaison du bassin accompagne celle du tronc. La hanche droite
    # s'ouvre progressivement sans faire pivoter le genou d'appui.
    pitch,lean,wind,roll,twist,chin,look=K(
        (.80,17,9,-20,0,0,-15,29),(1.44,30,9,-22,0,0,-26,27),
        (1.74,46,6,-13,4,-2,-37,18),(2.04,65,4,-2,8,-3,-47,9),
        (2.34,76,3,4,10,-4,-54,5),(HOLD,80,2,6,11,-4,-56,3),
        (3.95,82,1,9,12,-4,-57,0),(OPEN,80,2,6,11,-4,-56,3),
        (5.59,61,1,2,6,-2,-46,1),(5.94,25,-1,-5,0,0,-21,-6),
        (6.21,11,-3,-9,0,0,-10,-15),(6.46,9,-3,-10,0,0,-9,-18))
    hips=rot(.76*pitch,roll,twist)
    root=left-hips@X*H
    right=root-hips@X*H
    chest=rot(pitch,lean,wind)
    d={'Bassin':tr(root,hips),
       'Buste':tr(root+chest@Z*.227,chest),
       'Tête':tr(root+chest@V((0,-.013,.558)),chest@rot(chin,0,look))}

    # À 106° par rapport à la verticale descendante, le genou libre
    # se situe environ 12 cm au-dessus de sa hanche. Allonger la pointe.
    elev,spread,bend,turnout,toe=K(
        (.80,36,13,6,-14,23),(1.44,51,13,5,-18,23),
        (1.73,68,13,4,-25,24),(2.04,87,10,3,-33,26),
        (2.34,101,6,2,-40,28),(HOLD,106,4,1.8,-44,29),
        (3.95,109,3,1.3,-47,30),(OPEN,106,4,1.8,-44,29),
        (5.59,78,9,5,-33,24),(5.94,39,15,13,-21,18),
        (6.19,21,12,23,-12,14),(6.45,13,7,23,-7,7))
    upper=rot(elev,0,spread)@rot(z=turnout)
    lower=upper@rot(bend)
    free_knee=right-upper@Z*TH
    boot=free_knee-lower@Z*SH
    for k,h,j,f,r,u,l in [
        ('.G',left,knee,ankle,blade,down(knee-left,X),down(ankle-knee,X)),
        ('.D',right,free_knee,boot,lower@rot(toe),upper,lower)]:
        d['Cuisse'+k]=tr(h,u)
        d['Jambe'+k]=tr(j,l)
        d['Genou'+k]=tr(j,u.to_quaternion().slerp(l.to_quaternion(),.5).to_matrix())
        d['Patin'+k]=tr(f,r)
    arms(d,t)
    return d

def reference(t):
    return rotate_pose(assise.pose(t),-assise.yaw(t),O)

def pose(t):
    t=min(DURATION,max(0.,t))
    if t<=.80:return assise.pose(t)
    if t>=7.06:return assise.pose(t+SHIFT)
    source=t if t<OPEN else t+SHIFT
    # Les fondus des jambes se font uniquement avant l'ouverture du bassin
    # ou après sa fermeture. La rotation commune est appliquée une seule fois.
    if t<1.44:
        d=mix(reference(t),extension(t,t),sm(.80,1.44,t))
    elif t<=5.94:
        d=extension(t,source)
    else:
        normal=reference(source)
        d=mix(extension(t,source),normal,sm(5.94,6.45,t)) if t<6.45 else normal.copy()
        arms(d,t)
        if t>6.56:d=mix(d,normal,sm(6.56,7.06,t))
    return rotate_pose(d,angle(t),O)
