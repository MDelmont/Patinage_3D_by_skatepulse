"""Cheveux courts dressés, dessus à plat."""
from .courts import *

def build(tete,rng):
    def r(p,v,phi):
        haut=monte(.115,.155,p);return (degrade(p,.003,.011)*(1-haut)+.019*haut,vers(v,0,-1,0),.70+.68*haut,.60+.75*haut)
    return Coupe(.00024).ajoute('cheveux',pousse(tete,rng,19000,r,k=6,desordre=.12))
