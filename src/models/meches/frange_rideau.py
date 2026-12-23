"""Cheveux longs, frange ouverte au milieu."""
from .lache import *

from .courts import *
def build(tete,rng):
    A=[(.056,84,.083,.088,.004),(.010,96,.080,.080,.008),(-.035,112,.080,.078,.018),(-.080,128,.095,.080,.030),(-.150,132,.098,.078,.048),(-.225,136,.090,.076,.054)]
    L,qui=chemins(tete,rng,7000,27,A,raie=0.,volume=.014,meches=130,garde=lambda p:not frange(p));L=finir(tete,onduler(L,qui,rng,.0036,.095,debut=.35))
    return Coupe(.00034).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3000,raie=0.)).ajoute('cheveux',frange_rideau(tete,rng))
