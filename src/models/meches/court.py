"""Coupe courte : dégradé sur les côtés, plus long dessus, mèche avant relevée sur le côté."""
from .atelier import *

def build(tete,rng):
    c=Coupe(.00026);epi=Vector((.10,.62,.78)).normalized();L=[]
    for v,bord in racines(tete,rng,15000):
        p=tete.coque(v);haut=float(sm(.118,.168,p.z));avant=float(sm(-.030,-.085,p.y))*haut
        # Les cheveux partent de l'épi : vers l'avant dessus, vers le bas sur les côtés.
        f=-(epi-v*v.dot(epi));f=f.normalized() if f.length>1e-3 else Vector((0,-1,0));cote=v.cross(f)
        f=(f*(1-.55*avant)+cote*(-.95*avant)+cote*.13*rng.normal()).normalized()
        lon=(.0075+.012*float(sm(.060,.125,p.z))+.022*haut)*(.75+.4*rng.random());lon=min(lon,.007+max(0,bord)*1.6+.030*avant)
        leve=.0015+.0045*float(sm(.06,.13,p.z))+.0085*haut+.0045*avant;ph=rng.normal();l=[]
        for k in range(8):
            s=k/7;d=(v+f*(lon*s/.1)+cote*(.018*ph*s*s)).normalized()
            l.append(tete.coque(d,.0003+leve*(.75+.12*ph)*sin(pi*min(1,.08+.62*s))*min(1,3*s)))
        # Rien sur le visage, et des pattes courtes.
        if all(q.z>float(ligne(angle(np.array(q))))-.012-.030*avant or q.y>.03 for q in l) and p.z>.045+.05*(p.y<-.02):L.append(l)
    return c.ajoute('cheveux',L)
