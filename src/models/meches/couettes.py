"""Deux couettes hautes."""
from .attaches import *

def build(tete,rng):
    c=Coupe(.00030)
    for s in (-1,1):
        B=Vector((s*.70,.55,.42)).normalized();tires(c,tete,rng,B,9000,garde=cote(s));base=tete.coque(B);b=np.array(base);d=np.array(B)
        chute(c,rng,base,spline([b-.004*d,b+.012*d,b+[s*.026,.018,-.004],b+[s*.036,.026,-.045],b+[s*.036,.028,-.100],b+[s*.034,.034,-.165]],26),2600,.008,.018,.008);lien(c,rng,[b+.001*d,b+.011*d],.0100,.009,base,300)
    return c
