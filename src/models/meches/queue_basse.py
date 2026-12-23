"""Queue basse, dans le dos."""
from .attaches import *

def build(tete,rng):
    c=Coupe(.00030);B=Vector((0,.90,-.40)).normalized();tires(c,tete,rng,B);base=tete.coque(B);b=np.array(base);d=np.array(B)
    chute(c,rng,base,spline([b-.003*d,b+.012*d+[0,0,-.004],b+[0,.024,-.030],b+[0,.026,-.080],b+[0,.032,-.150],b+[0,.036,-.255]],26),4200,.0085,.022,.008);lien(c,rng,[b+.001*d,b+.012*d],.0118,.010,base)
    return c
