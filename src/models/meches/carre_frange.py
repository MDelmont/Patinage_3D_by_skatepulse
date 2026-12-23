"""Carré court à frange droite."""
from .lache import *

from .courts import *
def build(tete,rng):
    A=[(.056,76,.082,.090,.004),(.020,70,.084,.088,.004),(-.010,66,.081,.083,.004),(-.026,64,.073,.074,.004)]
    L,qui=chemins(tete,rng,7600,20,A,raie=0.,garde=lambda p:not frange(p));L=finir(tete,onduler(L,qui,rng,.0012,.09))
    return Coupe(.00032).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3000,raie=0.)).ajoute('cheveux',frange_droite(tete,rng))
