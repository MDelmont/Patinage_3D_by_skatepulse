"""Deux nattes collées, du front jusque dans le dos."""
from .attaches import *

def build(tete,rng):
    c=Coupe(.00036);R=[]
    for a in (-.44,.44):
        P=rangee(tete,a,.0052);R.append(P);b=P[-1];x=b[0]
        axe=spline([*P[::7],b,b+[0,.008,-.014],[x*.95,max(b[1],.055)+.016,b[2]*.35-.022],[x*.95,.096,-.066],[x*1.05,.114,-.115],[x*1.05,.126,-.190]],190);natte(c,rng,axe,.0094,.0042,.044,.0078,.0052,170,.35,.40)
    return rejoindre(c,tete,rng,R)
