"""Une natte fait le tour de la tête."""
from .attaches import *

def build(tete,rng):
    c=Coupe(.00036);P=[]
    for f in np.radians(np.arange(0,361,6)):
        a=min(f,2*pi-f);z=.149-.052*float(sm(.5,2.3,a));e=(Vector((.09*sin(f),.012-.10*cos(f),z))-C).normalized();P.append(np.array(tete.coque(e,.0062)))
    P=np.array(P);natte(c,rng,spline(P[::2],250),.0098,.0044,.046,.0080,.0056,190,0,1,None);return rejoindre(c,tete,rng,[P],8600,0,9)
