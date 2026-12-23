"""Côtés courts, dessus relevé et rabattu en arrière."""
from .courts import *

def build(tete,rng):
    def r(p,v,phi):
        haut=monte(.122,.148,p);avant=float(sm(.02,-.075,p[1]));f=(epi(v)*(1-haut)+vers(v,.18,1,.1)*haut).normalized();return (degrade(p)*(1-haut)+(.034+.030*avant)*haut,f,.35+(.40+.50*avant)*haut,.05-.30*haut)
    return Coupe(.00026).ajoute('cheveux',pousse(tete,rng,16500,r,k=11,desordre=.09,epais=.005))
