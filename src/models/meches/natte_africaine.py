"""Une seule natte posée au milieu, du front jusque dans le dos."""
from .attaches import *

def build(tete,rng):
    c=Coupe(.00036);P=rangee(tete,0.,.0058);b=P[-1];axe=spline([*P[::7],b,b+[0,.010,-.014],[0,max(b[1],.055)+.018,b[2]*.35-.022],[0,.102,-.066],[0,.120,-.120],[0,.136,-.215]],200)
    natte(c,rng,axe,.0122,.0050,.054,.0098,.0060,260,.38,.30);return rejoindre(c,tete,rng,[P],9500,7,11)
