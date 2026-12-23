"""Cheveux crépus en volume arrondi."""
from .atelier import *

def build(tete,rng):
    L=[];k=15
    for v,bord in racines(tete,rng,11500):
        p=np.array(tete.coque(v));n=np.array(v)*.75+np.array([0,.10,.22]);n/=np.linalg.norm(n)
        # Longueur qui mène à une boule autour de la tête, un peu plus courte près de la lisière.
        c=p-np.array([0,.004,.118]);b=float(c@n);lon=max(.006,-b+sqrt(max(0,b*b-float(c@c)+.126**2)))*(.45+.55*float(sm(-.004,.026,bord)))*float(sm(-.03,.05,p[2])*.75+.25)*(.72+.28*sqrt(rng.random()))
        u=np.cross(n,[0,0,1.]);u/=np.linalg.norm(u)+1e-9;w=np.cross(n,u);a0,tour,r=6.283*rng.random(),rng.choice([-1,1])*rng.uniform(2.6,3.8),.0022+.0014*rng.random();d=u*rng.normal()*.20+w*rng.normal()*.20
        L.append([p+n*.0003+(n+d*(j/(k-1)))*lon*j/(k-1)+(u*cos(a0+tour*6.283*j/(k-1))+w*sin(a0+tour*6.283*j/(k-1)))*r*min(1,j/3) for j in range(k)])
    return Coupe(.00034).ajoute('cheveux',L,'racine')
