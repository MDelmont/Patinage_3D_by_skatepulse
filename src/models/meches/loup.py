"""Coupe loup : très effilée, volume dessus, frange légère."""
from .lache import *

from .courts import *
def build(tete,rng):
    A=[(.056,84,.083,.088,.004),(.010,96,.080,.080,.008),(-.035,112,.080,.078,.018),(-.080,128,.095,.080,.030),(-.150,132,.098,.078,.048),(-.225,136,.090,.076,.054)]
    L,qui=chemins(tete,rng,6600,28,A,raie=0.,volume=.024,meches=230,ecart=.25,taille=lambda p:.30+.42*float(1-sm(.075,.160,p[2])),coupes=.25,garde=lambda p:not frange(p));L=finir(tete,onduler(L,qui,rng,.0056,.050,debut=.20,desordre=.0030))
    return Coupe(.00034).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3000,raie=0.)).ajoute('cheveux',frange_droite(tete,rng,2300,.112,1.32,.26))
