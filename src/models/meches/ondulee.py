"""Longs cheveux ondulés."""
from .lache import *

from .courts import *
def build(tete,rng):
    A=[(.056,84,.083,.088,.004),(.010,96,.080,.080,.008),(-.035,112,.080,.078,.018),(-.080,128,.095,.080,.030),(-.150,132,.098,.078,.048),(-.225,136,.090,.076,.054)]
    L,qui=chemins(tete,rng,6000,40,A,volume=.017,meches=110);L=finir(tete,onduler(L,qui,rng,.0088,.080,debut=.22))
    return Coupe(.00038).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3000,raie=RAIE))
