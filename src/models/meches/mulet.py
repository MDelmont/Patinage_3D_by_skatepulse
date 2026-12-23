"""Court devant et dessus, long dans la nuque."""
from .lache import *

from .courts import *
def build(tete,rng):
    def r(p,v,phi):
        if p[1]>.022 and p[2]<.120:return None
        haut=monte(.110,.150,p);avant=float(sm(-.02,-.08,p[1]))*haut;f=(epi(v)*(1-.6*avant)+vers(v,-.6,-.7,0)*.6*avant).normalized();return (.013+.030*haut,f,.28+.55*haut,-.05)
    A=[(.030,70,.082,.080,.004),(-.015,66,.076,.070,.010),(-.050,62,.084,.075,.020),(-.095,60,.092,.077,.034)]
    L,qui=chemins(tete,rng,4200,20,A,volume=.010,meches=90,garde=lambda p:p[1]>.012 and p[2]<.135,coupes=.35,raie=0.)
    return Coupe(.00030).ajoute('cheveux',finir(tete,onduler(L,qui,rng,.0036,.050)),regle='souple').ajoute('cheveux',pousse(tete,rng,13500,r,k=9,desordre=.24,marge=.016,epais=.004))
