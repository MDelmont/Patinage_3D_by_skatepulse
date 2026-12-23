"""Long dégradé à étages, pointes tournées vers l'extérieur."""
from .lache import *

from .courts import *
def build(tete,rng):
    A=[(.056,84,.083,.088,.004),(.010,96,.080,.080,.008),(-.035,112,.080,.078,.018),(-.080,128,.095,.080,.030),(-.150,132,.098,.078,.048),(-.225,136,.090,.076,.054)]
    L,qui=chemins(tete,rng,7200,30,A,raie=0.,volume=.022,meches=120,taille=lambda p:.50+.50*float(1-sm(.095,.165,p[2])),garde=lambda p:not frange(p));L=finir(tete,onduler(L,qui,rng,.0085,.110,debut=.30))
    return Coupe(.00034).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,3000,raie=0.)).ajoute('cheveux',frange_rideau(tete,rng,3000,.105))
