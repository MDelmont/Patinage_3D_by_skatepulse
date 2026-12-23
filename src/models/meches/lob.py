"""Mi-long ondulé, aux épaules."""
from .lache import *

from .courts import *
def build(tete,rng):
    A=[(.056,78,.083,.090,.004),(.015,76,.083,.086,.004),(-.025,80,.078,.080,.010),(-.052,90,.082,.080,.018),(-.078,100,.090,.084,.026)]
    L,qui=chemins(tete,rng,7000,26,A,volume=.014,meches=130);L=finir(tete,onduler(L,qui,rng,.0062,.056,debut=.25))
    return Coupe(.00034).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3000,raie=RAIE))
