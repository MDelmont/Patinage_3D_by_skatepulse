"""Vanilles : torsades à deux brins, mi-longues."""
from .torsades import *

def build(tete,rng):
    c=Coupe(.00055);c.cuir=.95;return garnir(c,rng,guides(tete,rng,150,72,[(.056,78,.086,.092,.004),(.015,74,.087,.088,.004),(-.030,78,.083,.082,.010),(-.052,86,.086,.082,.018)],.0044,.002,.25),2,15,.0021,.0024,.015,tete=tete)
