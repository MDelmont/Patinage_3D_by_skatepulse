"""Cheveux rasés à quelques millimètres."""
from .atelier import *

def build(tete,rng):
    epi=Vector((.10,.62,.78)).normalized();L=[]
    for v,_ in racines(tete,rng,19000):
        f=-(epi-v*v.dot(epi));f=f.normalized() if f.length>1e-3 else Vector((0,-1,0));lon=.0032+.0016*rng.random();cote=v.cross(f)*.25*rng.normal()
        L.append([tete.coque((v+(f+cote)*(lon*s/.1)).normalized(),.0002+.0020*s) for s in (0,.5,1)])
    return Coupe(.00020).ajoute('cheveux',L,'racine')
