"""Mi-court, raie au milieu, mèches qui s'ouvrent sur le front."""
from .courts import *

def build(tete,rng):
    def r(p,v,phi):
        haut=monte(.112,.150,p);avant=float(sm(.01,-.06,p[1]))*haut;s=1. if p[0]>.002 else -1.
        f=(epi(v)*(1-haut)+(vers(v,s,-.35*avant+.35*(1-avant),-.18)*haut)).normalized();return (.022+(.052+.016*avant)*haut,f,.28+.52*haut,-.10-.32*haut)
    return Coupe(.00028).ajoute('cheveux',pousse(tete,rng,15000,r,k=12,desordre=.08,bas=lambda phi:.116-.034*float(sm(.4,1.,phi)) if phi<1.25 else float(ligne(phi))-.026,epais=.006))
