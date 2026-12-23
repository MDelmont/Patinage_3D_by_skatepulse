"""Pixie : court et effilé, mèche longue balayée sur le front."""
from .courts import *

def build(tete,rng):
    def r(p,v,phi):
        haut=monte(.110,.155,p);avant=float(sm(-.02,-.08,p[1]))*haut
        f=(epi(v)*(1-.8*avant)+vers(v,-1,-.35,-.25)*avant).normalized();return (.020+.030*haut+.016*avant,f,.20+.42*haut,-.10-.18*avant)
    return Coupe(.00026).ajoute('cheveux',pousse(tete,rng,15000,r,k=10,desordre=.13,bas=lambda phi:min(.108+.0*phi,float(ligne(phi))-.010) if phi<.8 else float(ligne(phi))-.022,epais=.004))
