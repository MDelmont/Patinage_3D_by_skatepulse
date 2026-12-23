"""Cheveux plaqués en arrière."""
from .courts import *

def build(tete,rng):
    def r(p,v,phi):
        haut=monte(.060,.140,p);return (.026+.052*haut,vers(v,.18*np.sign(p[0]),1,-.30*(1-haut)),.10+.12*haut,-.02)
    return Coupe(.00028).ajoute('cheveux',pousse(tete,rng,14500,r,k=12,desordre=.035,epais=.0055))
