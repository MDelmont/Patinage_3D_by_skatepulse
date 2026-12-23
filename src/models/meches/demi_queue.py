"""Dessus attaché, le reste lâché."""
from .lache import *

from .attaches import *
def bas(p):return p[2]<.116+.40*min(0,p[1])
def lachees(tete,rng):
    A=[(.056,88,.080,.086,.004),(.010,98,.079,.080,.008),(-.035,112,.080,.078,.018),(-.080,128,.095,.080,.030),(-.150,132,.098,.078,.048),(-.225,136,.090,.076,.054)]
    L,qui=chemins(tete,rng,5600,27,A,volume=.006,meches=120,garde=bas,raie=0.);return finir(tete,onduler(L,qui,rng,.0034,.095,debut=.35))
def build(tete,rng):
    c=Coupe(.00034);B=Vector((0,.80,.60)).normalized();c.ajoute('cheveux',lachees(tete,rng),regle='souple');tires(c,tete,rng,B,7600,garde=lambda p:not bas(p));base=tete.coque(B);b=np.array(base);d=np.array(B)
    chute(c,rng,base,spline([b-.004*d,b+.010*d,b+[0,.026,-.004],b+[0,.032,-.035],b+[0,.026,-.090],b+[0,.030,-.150]],26),2600,.007,.019,.010);lien(c,rng,[b+.001*d,b+.010*d],.0095,.008,base,300)
    return c
