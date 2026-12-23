"""Cheveux longs lâchés, passés derrière les épaules."""
from .lache import *

def build(tete,rng):
    A=[(.056,84,.083,.088,.004),(.010,96,.080,.080,.008),(-.035,112,.080,.078,.018),(-.080,128,.095,.080,.030),(-.150,132,.098,.078,.048),(-.235,136,.090,.076,.054)]
    L,qui=chemins(tete,rng,7600,28,A,volume=.013,meches=130)
    L=finir(tete,onduler(L,qui,rng,.0034,.095,debut=.35))
    return Coupe(.00034).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3200))
