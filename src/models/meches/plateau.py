"""Cheveux crépus hauts à plat, côtés dégradés."""
from .crepus import *

def build(tete,rng):
    def sens(p,v):h=float(sm(.098,.118,p[2]));return np.array(v)*(1-.96*h)+np.array([p[0]*.8,p[1]*.8,1.])*h
    def lon(p,d,bord):
        h=float(sm(.116,.136,p[2]))**1.6;return (.0022+.009*float(sm(.05,.115,p[2])))*(1-h)+h*max(.008,(.214-p[2])/max(.6,d[2]))
    return Coupe(.00034).ajoute('cheveux',crepus(tete,rng,14500,lon,sens),'racine')
