"""Cheveux crépus courts."""
from .crepus import *

def build(tete,rng):
    def lon(p,d,bord):return (.007+.015*float(sm(.05,.150,p[2])))*(.5+.5*float(sm(-.004,.020,bord)))
    return Coupe(.00032).ajoute('cheveux',crepus(tete,rng,15000,lon,k=9),'racine')
