"""Tresses fines et longues, séparées."""
from .torsades import *

def build(tete,rng):
    c=Coupe(.00055);c.cuir=.95;return garnir(c,rng,guides(tete,rng,150,96),3,8,.0021,.0020,.021,tete=tete)
