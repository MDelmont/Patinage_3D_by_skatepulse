"""Changement de pied dans une pirouette tournée à gauche.
Les mouvements locaux tournent autour de l'origine. Seule la sortie avance.
"""
from rig import *
from transitions import Anchor, rotate_pose, mix
from positions import local, rotation, between, frame
from contacts import sample
import socle_pirouette as socle

REFLECT=M.Diagonal(V((-1,1,1,1)))
SWAP={k:k[:-1]+('G' if k.endswith('.D') else 'D') if k.endswith(('.G','.D')) else k for k in NAMES}
def reflect(d):
    return {k:REFLECT@d[other]@REFLECT for k,other in SWAP.items()}

def back(d):
    """Changer le côté porteur en gardant la carre, le sens et le centre du cercle."""
    dest=reflect(d)
    f=d['Patin.G'].translation
    old=dest['Patin.D'].translation
    # Le contact reste du même côté de l'axe. Corriger la direction des deux
    # os porteurs plutôt que de translater le centre avec le changement de pied.
    dx=(old.x-f.x)/(TH+SH)
    def adjust(name):
        r=rotation(dest,name)
        v=r@Z
        x=v.x+dx
        u=V((0,v.y,v.z)).normalized()*sqrt(1-x*x)+X*x
        return v.rotation_difference(u).to_matrix()@r
    tibia,thigh=adjust('Jambe.D'),adjust('Cuisse.D')
    knee=f+tibia@Z*SH
    hip=knee+thigh@Z*TH
    delta=hip-dest['Cuisse.D'].translation
    for m in dest.values():m.translation+=delta
    dest['Patin.D']=d['Patin.G'].copy()
    dest['Jambe.D']=tr(knee,tibia)
    dest['Genou.D']=tr(knee,between(thigh,tibia,.5))
    dest['Cuisse.D']=tr(hip,thigh)
    return dest

# Le pied arrivant prend la charge avant le départ de l'ancien appui.
# Les extrémités servent de poses communes à toutes les positions.
GATE=46
CONTACT_IN,CONTACT_OUT=21,25
def gate(i):
    f=i/GATE
    a=sm(0,CONTACT_IN,i)
    b=sm(CONTACT_OUT,GATE,i)
    u=sm(9,37,i)
    root=V((.022*sin(2*pi*sm(0,1,f)),.117+.029*sin(pi*f)**2,.878-.042*sin(pi*f)**2))
    pitch=18+3*sin(pi*f)**2
    lean=3-6*u
    torso=rot(pitch,lean,8-16*u)
    d={'Bassin':tr(root,rot(.64*pitch)),
       'Buste':tr(root+torso@Z*.227,torso),
       'Tête':tr(root+torso@V((0,-.013,.558)),torso@rot(-pitch-1,0,6-12*u))}
    for s,k in ((1,'.G'),(-1,'.D')):
        # Lame chargée sur le rocker, deux pointes séparées à la reprise.
        lift=b if s>0 else 1-a
        x=blend(.041,.085,a)+.059*b if s>0 else blend(-.144,-.085,a)+.126*b
        y=-.058*lift
        r=rot(5.15+11*lift,-5+4*sin(pi*f)**2,-s*(10*sin(pi*f)**2+4*lift))
        foot=V((x,y,0))-r@V((-.002,-.115,-floor(r)))
        foot.z=floor(r)+.124*lift
        hip=root+X*(s*H)
        knee=ik(hip,foot,V((.105*s,-1,0)),TH,SH)
        upper,lower=down(knee-hip,X),down(foot-knee,X)
        d['Cuisse'+k]=tr(hip,upper)
        d['Jambe'+k]=tr(knee,lower)
        d['Genou'+k]=tr(knee,between(upper,lower,.5))
        d['Patin'+k]=tr(foot,r)
        # Ouvrir les avant-bras pour contenir la vitesse au changement.
        shoulder=root+torso@V((s*SW,0,SZ))
        wrist=shoulder+V((s*(.355+.108*sin(pi*f)**2),-.292+.11*sin(pi*f)**2,-.091+.046*s))
        elbow=ik(shoulder,wrist,V((s*.58,.56,-1)),UA,FA)
        d['Bras'+k]=tr(shoulder,down(elbow-shoulder,V((0,-1,.19)),'Y'))
        d['Avant-bras'+k]=tr(elbow,down(wrist-elbow,V((0,-1,.42)),'Y'))
        d['Main'+k]=tr(wrist,down(wrist-shoulder,V((0,-1,.40)),'Y'))
    return d

def connection(pose,backwards,enter,n):
    # Le même passage sert aux trois positions. Le pied gauche est
    # temporairement le porteur dans le repère du solveur de jambes.
    a,b=(reflect(back(pose)),reflect(gate(GATE))) if backwards else (pose,gate(0))
    if enter:a,b=b,a
    out=[]
    for i in range(n+1):
        p=frame(a,b,i/n)
        if backwards:p=reflect(p)
        out.append(p)
    return out

def release():
    """Retrouver la sortie arrière extérieure sans reposer le pied libre."""
    n=48
    t0=7.33
    start=gate(GATE)
    speed=260.
    end_rate=(socle.yaw(t0+.005)-socle.yaw(t0-.005))*100
    def yaw(f):return n*.01*(f*speed+(end_rate-speed)*f**3*(1-.5*f))
    ang=yaw(1)-socle.yaw(t0)
    def gliding(t):return rotate_pose(socle.pose(t),ang,O)
    base=gliding(t0)
    anchor=base['Patin.D'].translation
    dest=rotate_pose(base,-yaw(1),O)
    q=dest['Patin.D'].translation
    goal=V((.041,.018,q.z))
    dest=rotate_pose(dest,0,goal-q)
    final=rot(z=yaw(1))@goal
    vel=(gliding(t0+.005)['Patin.D'].translation-gliding(t0-.005)['Patin.D'].translation)*100
    tangent=rot(z=-yaw(1))@vel-Z.cross(goal)*radians(end_rate)
    tangent.z=0
    shift=O.copy()
    rows=[]
    for i in range(n+1):
        f=i/n
        if i:
            mid=(i-.5)/n
            shift+=rot(z=yaw(mid))@tangent*(.01*mid**2)
        rows.append(rotate_pose(mix(start,dest,sm(0,1,f)),yaw(f),shift))
    delta=shift+final-anchor
    def exit_pose(t):return rotate_pose(gliding(t),0,delta)
    rows.extend(exit_pose(t/100) for t in range(round(t0*100)+1,881))
    end=Anchor(exit_pose,8.80,(-1,-1,1)).props()
    return rows,dict(end=end,rate=speed,glide=n)

def generate(spec,models):
    poses={}
    for key,meta in spec['positions'].items():
        fn,h=models[key]
        steps=round((h['end']-h['start'])*100)
        front=[local(fn,h['start']+i/100) for i in range(steps+1)]
        poses[key]=front
        yield 'hold-'+key,[back(p) for p in front],{}
        for rev in (False,True):
            for enter in (False,True):
                anchor=front[0 if enter else -1]
                n=meta['frames']+6
                tag=('in-' if enter else 'out-')+('back-' if rev else 'front-')+key
                yield tag,connection(anchor,rev,enter,n),{}
    for src,p in poses.items():
        for dst,q in poses.items():
            if src==dst:continue
            n=spec['positions'][src]['frames']+spec['positions'][dst]['frames']
            yield 'change-'+src+'-'+dst,[back(frame(p[-1],q[0],i/n)) for i in range(n+1)],{}
    yield 'switch',[gate(i) for i in range(GATE+1)],dict(begin=CONTACT_IN,finish=CONTACT_OUT,rate=345)
    yield 'exit',*release()

def build(spec,models,emit):
    moves={}
    for key,rows,props in generate(spec,models):
        for i,p in enumerate(rows):
            l,r=sample(p)[2::3]
            assert min(l,r)>-.0008 and min(l,r)<.0006,(key,i,l,r)
            assert max(l,r)>.0007 or key=='switch' and CONTACT_IN<=i<=CONTACT_OUT,(key,i,l,r)
        name='foot-'+key
        emit(name,rows,None,props.pop('end',None),dict(kind='footwork',**props))
        moves['!'+key]=name
    return moves
