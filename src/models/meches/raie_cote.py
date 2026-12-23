"""Raie sur le côté, dessus peigné."""
from .courts import *

def build(tete,rng):
    def r(p,v,phi):
        haut=monte(.116,.146,p);s=-1. if p[0]<.036 else 1.;f=(epi(v)*(1-haut)+vers(v,s,.22 if s<0 else .1,-.12)*haut).normalized();lon=(.014*(1-haut)+(.056 if s<0 else .022)*haut);return (lon,f,.22+.38*haut,-.06-.10*haut)
    return Coupe(.00026).ajoute('cheveux',pousse(tete,rng,16500,r,k=11,desordre=.04,epais=.004,marge=.014))
