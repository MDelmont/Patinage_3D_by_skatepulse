"""Changer de position dans le repère du patin porteur, sans imposer l'angle du tour."""
from rig import *
from transitions import aof, rotate_pose
from contacts import sample

def rotation(d,key):
    return d[key].to_quaternion().to_matrix()

def between(a,b,u):
    return a.to_quaternion().slerp(b.to_quaternion(),u).to_matrix()

def local(fn,t):
    pose=fn(t)
    return rotate_pose(pose,-aof(pose['Patin.G']),O)

def direction(r):
    # Décomposer une direction en hauteur, azimut et rotation autour du fémur.
    v=r@(-Z)
    direct=(-Z).rotation_difference(v).to_matrix()
    az=atan2(-v.x,v.y)
    return acos(max(-1,min(1,-v.z))),az if az>0 else az+2*pi,aof(direct.transposed()@r)

def frame(a,b,t):
    if t<=0:return a
    if t>=1:return b
    u=sm(0,1,t)
    w=sin(pi*t)**2
    def at(k):return a[k].translation.lerp(b[k].translation,u)
    def turn(k,f=u):return between(rotation(a,k),rotation(b,k),f)
    def relative(d,parent,k):return rotation(d,parent).transposed()@rotation(d,k)
    def bend(parent,k,f=u):return between(relative(a,parent,k),relative(b,parent,k),f)

    # Chaîne montante depuis la lame en charge. La flexion de la jambe
    # porteuse définit la hauteur du bassin, y compris au fond de l'assise.
    blade=turn('Patin.G')
    ankle=at('Patin.G')
    ankle.z=floor(blade)
    shank=turn('Jambe.G')
    thigh=turn('Cuisse.G')
    knee=ankle+shank@Z*SH
    hip=knee+thigh@Z*TH
    half=(at('Cuisse.G')-at('Bassin')).normalized()*H
    pelvis=hip-half
    chest=turn('Buste',sm(0,.96,t))
    d={'Patin.G':tr(ankle,blade),'Jambe.G':tr(knee,shank),
       'Genou.G':tr(knee,between(thigh,shank,.5)),'Cuisse.G':tr(hip,thigh),
       'Bassin':tr(pelvis,turn('Bassin')),'Buste':tr(pelvis+chest@Z*.227,chest),
       'Tête':tr(pelvis+chest@V((0,-.013,.558)),turn('Tête'))}

    # Faire passer la jambe libre par le côté ouvert. Interpoler les angles
    # articulaires pour ne jamais raccourcir la jambe entre arrière et avant.
    start=direction(rotation(a,'Cuisse.D'))
    end=direction(rotation(b,'Cuisse.D'))
    sweep=abs(start[1]-end[1])>1.5
    low=a['Bassin'].translation.z<b['Bassin'].translation.z
    f=sm(.095,1,t) if low else sm(0,.905,t)
    angle,az,twist=(blend(x,y,f) for x,y in zip(start,end))
    if sweep:
        angle-=radians(24)*w
        twist-=16*w
    else:
        angle+=radians(5)*w
    v=V((-sin(angle)*sin(az),sin(angle)*cos(az),-cos(angle)))
    upper=(-Z).rotation_difference(v).to_matrix()@rot(z=twist)
    lower=upper@bend('Cuisse.D','Jambe.D',f)@rot(17*w if sweep else 0)
    boot=lower@bend('Jambe.D','Patin.D',f)
    free=pelvis-half
    joint=free-upper@Z*TH
    foot=joint-lower@Z*SH
    d['Cuisse.D']=tr(free,upper)
    d['Jambe.D']=tr(joint,lower)
    d['Genou.D']=tr(joint,between(upper,lower,.5))
    d['Patin.D']=tr(foot,boot)

    # Les mains suivent la rotation des épaules avec un léger décalage.
    for s,k in ((1,'.G'),(-1,'.D')):
        shoulder=pelvis+chest@V((s*SW,0,SZ))
        upper=turn('Bras'+k,sm(.025,.97,t))
        lower=turn('Avant-bras'+k,sm(.055,.988,t))
        elbow=shoulder-upper@Z*UA
        wrist=elbow-lower@Z*FA
        d['Bras'+k]=tr(shoulder,upper)
        d['Avant-bras'+k]=tr(elbow,lower)
        d['Main'+k]=tr(wrist,turn('Main'+k,sm(.08,1,t)))
    return d

def build(spec,models,emit):
    # Chaque position fournit ses deux extrémités, indépendamment du pied,
    # de l'entrée, de la vitesse ou du nombre de tours choisis dans le lecteur.
    parts={}
    for key,span in spec['positions'].items():
        fn,h=models[key]
        parts[key]=(local(fn,h['start']),local(fn,h['end']),span['frames'])
    moves={}
    for src,(_,a,leave) in parts.items():
        for dst,(b,_,enter) in parts.items():
            if src==dst:continue
            n=leave+enter
            rows=[frame(a,b,i/n) for i in range(n+1)]
            for i,pose in enumerate(rows):
                x,y,z,_,_,lift=sample(pose)
                assert abs(z)<.0001 and abs(hypot(x,y)-.041)<.001 and lift>.02,(src,dst,i,z,lift)
            key=src+'_'+dst
            name='change-'+key
            emit(name,rows,None,None,dict(kind='position'))
            moves['%'+key]=name
    return moves
