"""Chignon haut : mèches tirées puis enroulées autour d'une boule."""
from .atelier import *

def build(tete,rng):
    c=Coupe(.00030);B=Vector((0,.78,.63)).normalized();tires(c,tete,rng,B)
    base=tete.coque(B);centre=base+B*.034;u=B.cross(Vector((1,0,0))).normalized();w=B.cross(u);L=[]
    for _ in range(3000):
        th=.30+1.75*rng.random();a0=6.283*rng.random();r=.0395+.0045*rng.random();sens=1.0+.9*rng.random();pas=.42*rng.normal();l=[]
        for k in range(10):
            t=k/9;a=a0+sens*(t-.5)*2.2;b=th+pas*(t-.5)+.10*sin(3*a+1.2);rr=r*(1+.035*sin(5*a+4*b));ep=1-.10*(abs(2*t-1)**3)
            l.append(centre+(B*cos(b)*.86+(u*cos(a)+w*sin(a))*sin(b))*rr*ep)
        L.append(l)
    return c.ajoute('cheveux',L,base,[centre])
