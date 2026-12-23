"""Entrées sautées à gauche. Le lecteur reflète tout le mouvement pour l'autre sens.
L'appel et le vol sont indépendants du nombre de tours choisis pour la tenue.
"""
from rig import *
from contacts import sample
from transitions import Anchor, rotate_pose, side
from positions import rotation, between, local
from footwork import back
import assise
from camel import sweep

OFF=160
GRAVITY=9.81
# Temps en centièmes, angles en degrés. Le dernier échantillon coïncide
# avec la première pose tenue, dans le repère du patin de réception.
TIMES={'sit':(206,264,730.),'camel':(200,254,400.)}

def mass_center(d):
    """Estimation segmentaire. La flexion des jambes déplace le bassin en vol."""
    def p(k):return d[k].translation
    c=p('Bassin')*.18+p('Buste')*.32+p('Tête')*.08
    for k in ('.G','.D'):
        c+=p('Cuisse'+k)*.055+p('Jambe'+k)*.08+p('Patin'+k)*.025
        c+=p('Bras'+k)*.015+p('Avant-bras'+k)*.022+p('Main'+k)*.013
    return c

def ankle_under(r,dy):
    # Le talon se soulève. Le pivot glisse du patin vers les griffes.
    z=floor(r)
    x=.002 if r[2][0]<0 else -.002
    return -(r@V((x,dy,(-z-r[2][0]*x-r[2][1]*dy)/r[2][2])))

def connect(a,b,u,support):
    """Raccord articulé de poses proches. Partir de la lame chargée pour que
    le bassin suive la flexion du genou. Reconstruire tous les segments."""
    if u<=0:return a
    if u>=1:return b
    def r(k):return between(rotation(a,k),rotation(b,k),u)
    k=side(support)
    foot=a['Patin'+k].translation.lerp(b['Patin'+k].translation,u)
    foot.z=floor(r('Patin'+k))
    hips=r('Bassin')
    root=foot+r('Jambe'+k)@Z*SH+r('Cuisse'+k)@Z*TH-hips@X*(support*H)
    chest=r('Buste')
    d={'Bassin':tr(root,hips),'Buste':tr(root+chest@Z*.227,chest),
       'Tête':tr(root+chest@V((0,-.013,.558)),r('Tête'))}
    for s,k in ((1,'.G'),(-1,'.D')):
        for point,parts in ((root+hips@X*(s*H),[('Cuisse',TH),('Jambe',SH),('Patin',0)]),
                            (root+chest@V((s*SW,0,SZ)),[('Bras',UA),('Avant-bras',FA),('Main',0)])):
            for part,length in parts:
                axis=r(part+k)
                d[part+k]=tr(point,axis)
                if part=='Jambe':d['Genou'+k]=tr(point,between(r('Cuisse'+k),axis,.5))
                point-=axis@Z*length
    return d

def pose_local(i,sit):
    """Balayage du patin droit, poussée du gauche et mouvement des bras.
    Axe X à gauche de la patineuse, regard vers -Y. Le bassin est à l'origine.
    """
    def K(*keys):return series(i,*keys)
    lands=206 if sit else 200
    if sit:
        pitch,lean,wind,roll,chin=K((94,18,11,-22,0,-18),(137,24,9,-26,0,-22),
            (154,15,4,-9,0,-15),(165,10,1,7,0,-12),(181,32,1,9,0,-25),
            (197,27,1,4,0,-22),(206,25,2,2,0,-22),(225,42,1,0,0,-35))
        # La cuisse gauche monte au-dessus de l'horizontale avant de redescendre.
        thigh,shin,bank,flat,edge,dy=K(
            (94,-28,21,14,.2,14,-.035),(137,-49,34,13,.4,16,-.036),
            (148,-42,33,10,2.1,13,-.09),(156,-25,17,7,9,8,-.143),
            (160,-16,7,4,27,3,-.194),(164,-23,10,3,33,0,-.195),
            (174,-85,26,2,49,0,-.195),(181,-101,26,2,53,0,-.195),
            (188,-95,27,2,49,0,-.195),(201,-34,18,3,30,-2,-.18),
            (206,-45,26,4,16,-4,-.157),(216,-72,37,4,6,-5,-.116),
            (225,-92,42,4,5.15,-5,-.115))
        left=rot(thigh,bank),rot(shin,bank),rot(flat,edge)
        # Laisser le patin droit ouvert sur le côté au sommet, puis le rapprocher.
        elev,az,flex,turn,toe=K((94,39,13,6,-15,23),(126,47,19,6,-16,20),
             (143,53,55,7,-24,24),(160,73,113,6,-32,23),
             (179,93,145,3,-27,24),(198,81,161,4,-21,23),
             (206,74,167,4,-18,23),(225,82,176,2,-13,24))
        v=rot(elev,0,az)@(-Z)
        up=(-Z).rotation_difference(v).to_matrix()@rot(z=turn)
        right=up,up@rot(flex),up@rot(flex+toe)
    else:
        pitch,lean,wind,roll,chin=K((94,18,10,-21,0,-18),(136,35,10,-27,1,-29),
            (152,46,8,-17,4,-37),(160,53,6,-6,5,-42),(179,74,0,9,-2,-53),
            (200,72,-2,6,-8,-51),(210,69,-2,1,-9,-50),(225,77,-2,-4,-11,-55))
        # Ciseaux en vol. La jambe qui a poussé remonte vers l'arrière.
        thigh,shin,bank,flat,edge,dy=K(
            (94,-28,21,14,.2,14,-.035),(137,-46,32,13,.4,16,-.036),
            (148,-39,31,9,2,12,-.09),(156,-20,17,5,10,7,-.15),
            (160,-9,10,3,28,3,-.193),(168,24,35,0,57,0,-.19),
            (179,60,66,0,91,0,-.19),(194,94,97,0,124,0,-.16),
            (200,100,103,0,129,0,-.147),(210,98,101,0,127,0,-.115),
            (225,105,107,0,136,0,-.115))
        spread,turn=K((158,0,0),(175,-19,20),(191,-11,32),(225,-4,44))
        up=rot(thigh,bank,spread)@rot(z=turn)
        left=up,up@rot(shin-thigh),up@rot(flat-thigh,edge-bank)
        # Le patin droit décrit un grand arc, puis vient prendre la charge.
        elev,az,flex,twist,point=K((94,39,13,6,-15,23),(128,58,18,5,-19,24),
            (149,78,38,5,-27,27),(160,88,60,4,-35,27),(169,81,83,4,-35,26),
            (179,58,110,6,-26,23),(189,28,139,9,-11,20),
            (200,12,164,22,0,9),(209,28,171,51,0,-16),(225,11,166,22,0,-6))
        v=rot(elev,0,az)@(-Z)
        up=(-Z).rotation_difference(v).to_matrix()@rot(z=twist)
        lower=up@rot(flex)
        blade=between(lower@rot(point),rot(K((191,27),(200,16),(206,6),(225,5.15))[0],-5),sm(185,200,i))
        right=up,lower,blade

    hips=rot((.64 if sit else .76)*pitch,roll)
    chest=rot(pitch,lean,wind)
    d={'Bassin':tr(O,hips),'Buste':tr(chest@Z*.227,chest),
       'Tête':tr(chest@V((0,-.013,.558)),chest@rot(chin,0,-wind*.48))}
    for s,k,(upper,lower,blade) in ((1,'.G',left),(-1,'.D',right)):
        hip=hips@X*(s*H)
        knee=hip-upper@Z*TH
        boot=knee-lower@Z*SH
        d['Cuisse'+k]=tr(hip,upper)
        d['Jambe'+k]=tr(knee,lower)
        d['Genou'+k]=tr(knee,between(upper,lower,.5))
        d['Patin'+k]=tr(boot,blade)
        if sit:
            x,y,z=K((94,.43,-.30,-.04),(135,.39,-.29,-.16),(153,.44,-.22,-.06),
                     (168,.33,-.36,.135),(181,.106,-.44,.09),(203,.137,-.43,-.055),
                     (225,-.065,-.44,-.14)) if s>0 else K(
                     (94,.48,.16,-.02),(135,.45,.20,-.16),(153,.49,-.09,-.09),
                     (168,.31,-.39,.122),(181,.10,-.44,.08),(203,.121,-.43,-.068),
                     (225,-.055,-.45,-.15))
        else:
            x,y,z=K((94,.43,-.30,-.04),(137,.42,-.27,-.11),(157,.485,-.17,.06),
                     (179,.51,.10,.06),(201,.42,.3,.034),(225,.394,.326,.032)) if s>0 else K(
                     (94,.48,.16,-.02),(137,.423,.271,-.074),(157,.456,.237,.06),
                     (179,.518,-.068,.055),(201,.47,-.214,.072),(225,.465,-.225,.07))
        plane=rot(z=wind)
        shoulder=chest@V((s*SW,0,SZ))
        wrist=shoulder+plane@V((s*x,y,z))
        elbow=ik(shoulder,wrist,plane@V((s*.53,.46,-1)),UA,FA)
        line=(wrist-elbow).normalized()*.44+(wrist-shoulder).normalized()*.56-Z*.081
        d['Bras'+k]=tr(shoulder,down(elbow-shoulder,plane@V((0,-1,.18)),'Y'))
        d['Avant-bras'+k]=tr(elbow,down(wrist-elbow,plane@V((0,-.33,1)),'Y'))
        d['Main'+k]=tr(wrist,down(line,plane@V((0,-.22,1)),'Y'))

    s=1 if sit or i<lands else -1
    foot=d['Patin'+side(s)]
    anchor=ankle_under(foot.to_3x3(),dy)
    if i>=lands:anchor+=V((.041+.071*(1-sm(lands,lands+19,i)),.003,0))
    return rotate_pose(d,0,anchor-foot.translation)

def generate(key,fn,hold):
    sit=key=='sit'
    land,steady,rate=TIMES[key]
    target=local(fn,hold['start'])
    if not sit:target=back(target)
    landing_side=1 if sit else -1
    omega=420. if sit else 324.
    end_rate=460. if sit else 350.
    ref=assise.yaw(1.20)
    def yaw(i):
        if i<=120:return assise.yaw(i/100)-ref
        return (sweep(i,120,OFF,88.,omega)+sweep(i,OFF,land,omega,end_rate)
                +sweep(i,land,steady,end_rate,rate))*.01
    final=yaw(steady)
    def air_pose(i):
        p=pose_local(i,sit)
        if i>land+12:
            p=connect(p,target,sm(land+12,steady,i),landing_side)
        return rotate_pose(p,yaw(i)-final,O)
    a=air_pose(OFF)
    b=air_pose(land)
    dt=(land-OFF)*.01
    # La vitesse horizontale transporte le centre de masse jusqu'à la reprise.
    # Déplacer la courbe entière laisse les poses et la tangente d'entrée intactes.
    start=mass_center(a)
    stop=mass_center(b)
    displacement=rot(z=yaw(OFF)-final)@V((.15,-1.23 if sit else -1.42,0))*dt
    shift=stop-start-displacement
    shift.z=0
    start+=shift
    pre=[shift.copy()]
    for i in reversed(range(OFF)):
        v=assise.inc((i+.5)/100).length
        pre.append(pre[-1]+rot(z=yaw(i+.5)-final)@Y*(.01*v))
    pre.reverse()

    def approach(i):
        t=i/100
        if i<=94:
            return rotate_pose(assise.pose(t),-ref-final,pre[i]-rot(z=-ref-final)@assise.gl(t))
        p=pose_local(i,sit)
        if i<130:
            ref_pose=rotate_pose(assise.pose(t),0,-assise.gl(t))
            ref_pose=rotate_pose(ref_pose,-assise.yaw(t),O)
            p=connect(ref_pose,p,sm(94,130,i),1)
        return rotate_pose(p,yaw(i)-final,pre[i])
    rows=[approach(i) for i in range(OFF+1)]
    for i in range(OFF+1,land):
        p=air_pose(i)
        u=(i-OFF)/(land-OFF)
        c=start.lerp(stop,u)+Z*(.5*GRAVITY*dt**2*u*(1-u))
        rows.append(rotate_pose(p,0,c-mass_center(p)))
    rows.extend(air_pose(i) for i in range(land,steady+1))
    # Lisser l'élan horizontal et l'amortissement au sol sur quelques
    # centièmes, sans toucher à la parabole de vol ni à la flexion du genou.
    for step,edge,n in [(-1,OFF,12),(1,land,10)]:
        first=edge+step*n
        correction=O.copy()
        orig=[mass_center(rows[edge+step*j]) for j in range(n+1)]
        for j in range(1,n+1):
            delta=displacement*(step/(land-OFF))-(orig[j]-orig[j-1])
            delta.z=0
            correction+=delta*(1-sm(0,n,j-1))
            idx=edge+step*j
            rows[idx]=rotate_pose(rows[idx],0,correction)
        for j in range(first+step,len(rows) if step>0 else -1,step):
            rows[j]=rotate_pose(rows[j],0,correction)
        if step<0:pre[0]+=correction
        else:
            # La tenue retrouve l'origine, sans dérive du centre du pivot.
            for j in range(len(rows)):rows[j]=rotate_pose(rows[j],0,-correction)
            pre[0]-=correction
    # Même ancrage et même vitesse que l'assise historique, déplacés en bloc.
    def entrance(t):return rotate_pose(assise.pose(t),-ref-final,pre[0]-rot(z=-ref-final)@assise.gl(0))
    start=Anchor(entrance,0,(1,1,1)).props()
    props=dict(flight=[[OFF/100,land/100]],rate=rate,
          phases=[[0,'Avant extérieur'],[1.23,'Flexion'],[1.46,'Appel'],[(OFF+1)/100,'Vol · '+('groupé' if sit else 'ciseaux')],
                  [land/100,'Réception'],[(land+12)/100,'Descente' if sit else 'Extension']],
          still=[(OFF+land)/200,165 if sit else -13,1.27 if sit else 1.13,3.54 if sit else 4.12,.16 if sit else 0])
    return rows,start,props

def build(models,emit):
    clips={}
    for key in TIMES:
        rows,anchor,props=generate(key,*models[key])
        land,steady,_=TIMES[key]
        for i,p in enumerate(rows):
            l,r=sample(p)[2::3]
            contact=(l<.0007,r<.0007)
            expected=(True,False) if i<=OFF else (False,False) if i<land else (key=='sit',key!='sit')
            assert min(l,r)>-.0001 and contact==expected,(key,i,l,r)
        name='fly-'+key
        emit(name,rows,anchor,None,props)
        clips['^'+key]=name
    return clips

