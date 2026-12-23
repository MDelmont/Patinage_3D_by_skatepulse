"""Deux petits chignons sur le dessus."""
from .attaches import *

def build(tete,rng):
    c=Coupe(.00030)
    for s in (-1,1):B=Vector((s*.52,.22,.80)).normalized();tires(c,tete,rng,B,9000,garde=cote(s));boule(c,rng,tete.coque(B),B,.027,1700)
    return c
