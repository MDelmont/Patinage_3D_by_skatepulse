"""Carré : cheveux lisses coupés à la mâchoire, pointes un peu rentrées."""
from .lache import *

def build(tete,rng):
    A=[(.056,76,.082,.090,.004),(.020,70,.084,.088,.004),(-.012,66,.080,.082,.004),(-.034,64,.071,.072,.004)]
    L,qui=chemins(tete,rng,8200,20,A)
    L=finir(tete,onduler(L,qui,rng,.0014,.09))
    return Coupe(.00032).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3200))
