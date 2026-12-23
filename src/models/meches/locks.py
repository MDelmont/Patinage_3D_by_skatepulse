"""Locks aux épaules."""
from .torsades import *

def build(tete,rng):
    c=Coupe(.00055);c.cuir=.95;return garnir(c,rng,guides(tete,rng,150,46,[*LONGUES[:4],(-.105,128,.099,.083,.040)],.0046,.002,.30),1,38,.004,.0040,.030,duvet=.10,tete=tete)
