"""Raccorder deux poses, intégrer une rotation et estimer le centre de masse."""
from rig import *
from transitions import side
from positions import between, rotation

GRAVITY=9.81

def sweep(t,a,b,w0,w1):
    """Intégrale d'une vitesse angulaire dont les deux pentes limites sont nulles."""
    u=clamp((t-a)/(b-a))
    return (b-a)*(w0*u+(w1-w0)*u**3*(1-.5*u))

def mass_center(d):
    """Estimation segmentaire. La flexion des jambes déplace le bassin en vol."""
    def p(k):return d[k].translation
    c=p('Bassin')*.18+p('Buste')*.32+p('Tête')*.08
    for k in ('.G','.D'):
        c+=p('Cuisse'+k)*.055+p('Jambe'+k)*.08+p('Patin'+k)*.025
        c+=p('Bras'+k)*.015+p('Avant-bras'+k)*.022+p('Main'+k)*.013
    return c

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
