"""Outil des cheveux crépus : frisés serré, longueur au choix selon l'endroit."""
from .atelier import *

def crepus(tete,rng,n,longueur,sens=None,k=13,garde=None):
    """longueur(p, n, bord) en mètres. sens(p, v) : direction des cheveux."""
    L=[]
    for v,bord in racines(tete,rng,n):
        p=np.array(tete.coque(v))
        if garde and not garde(p):continue
        d=np.array(sens(p,v) if sens else np.array(v)*.75+np.array([0,.10,.22]),float);d/=np.linalg.norm(d);lon=longueur(p,d,bord)*(.74+.26*sqrt(rng.random()))
        if lon<.0015:continue
        u=np.cross(d,[0,.3,1.]);u/=np.linalg.norm(u)+1e-9;w=np.cross(d,u);a0,r=6.283*rng.random(),min(.0032,.10*lon+.0006)*(.7+.5*rng.random());tour=rng.choice([-1,1])*(.8+lon*52)*rng.uniform(.8,1.2);e=u*rng.normal()*.18+w*rng.normal()*.18
        L.append([p+d*.0003+(d+e*(j/(k-1)))*lon*j/(k-1)+(u*cos(a0+tour*6.283*j/(k-1))+w*sin(a0+tour*6.283*j/(k-1)))*r*min(1,j/3) for j in range(k)])
    return L
