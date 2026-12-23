"""Dégradé court, dessus texturé ramené vers l'avant."""
from .courts import *

def build(tete,rng):
    def r(p,v,phi):
        haut=monte(.122,.150,p);f=(epi(v)*(1-haut)+vers(v,.15,-1,-.1)*haut).normalized();return (degrade(p)*(1-haut)+.030*haut,f,.35+.45*haut,.05)
    return Coupe(.00026).ajoute('cheveux',pousse(tete,rng,16500,r,k=8,desordre=.30,marge=.014,epais=.003))
