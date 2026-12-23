"""Crête au milieu, côtés rasés."""
from .courts import *

def build(tete,rng):
    def cotes(p,v,phi):return None if abs(p[0])<.017 and p[2]>.05 else (.0034,epi(v),.55,.3)
    c=Coupe(.00028).ajoute('cheveux',pousse(tete,rng,13500,cotes,k=4));L=[]
    for v,_ in racines(tete,rng,30000):
        p=np.array(tete.coque(v))
        if abs(p[0])>.018 or p[2]<.045:continue
        haut=monte(.06,.15,p);lon=(.024+.040*haut)*(.72+.32*rng.random());d=v+Vector((-p[0]*9+.06*rng.normal(),.22+.05*rng.normal(),.10));d.normalize();L.append([Vector(p)+d*(lon*t)+Vector((0,.010*t*t,0)) for t in np.linspace(.01,1,8)])
    return c.ajoute('cheveux',L,'racine')
