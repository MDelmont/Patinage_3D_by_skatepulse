"""Cheveux tirés, gros pompon afro sur le dessus."""
from .crepus import *

def build(tete,rng):
    c=Coupe(.00034);B=Vector((0,.55,.84)).normalized();tires(c,tete,rng,B,8200);base=tete.coque(B);o=np.array(base+B*.040);L=[]
    for _ in range(7600):
        d=rng.normal(size=3);d/=np.linalg.norm(d);p=np.array(base)*.55+o*.45+d*.012;q=o+d*np.array([.066,.060,.056])*(.72+.30*sqrt(rng.random()));t=np.linspace(0,1,13)[:,None];u=np.cross(d,[.2,.3,1.]);u/=np.linalg.norm(u);w=np.cross(d,u);a=6.283*(rng.random()+t*rng.uniform(2.2,3.4)*rng.choice([-1,1]))
        L.append(p+(q-p)*t+(u*np.cos(a)+w*np.sin(a))*.0030*np.minimum(1,t*4))
    L=[l for l in L if min((Vector(x)-tete.coque((Vector(x)-C).normalized())).dot((Vector(x)-C).normalized()) for x in l[3::3])>.0]
    c.ajoute('cheveux',L,base);b=np.array(base);d=np.array(B);lien(c,rng,[b+.001*d,b+.010*d],.0135,.009,base,300);return c
