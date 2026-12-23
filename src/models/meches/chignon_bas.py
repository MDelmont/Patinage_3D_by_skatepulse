"""Chignon bas, sur la nuque."""
from .attaches import *

def build(tete,rng):
    c=Coupe(.00030);B=Vector((0,.90,-.40)).normalized();tires(c,tete,rng,B);return boule(c,rng,tete.coque(B),B,.036,2800,.72)
