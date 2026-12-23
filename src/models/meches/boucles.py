"""Boucles mi-longues : des mèches enroulées en ressort."""
from .lache import *

def build(tete,rng):
    A=[(.056,74,.088,.094,.004),(.015,72,.092,.094,.006),(-.040,74,.084,.084,.012)]
    L,qui=chemins(tete,rng,3500,64,A,volume=.020,meches=150,ecart=.02,coupes=.55)
    # Les cheveux d'une mèche se rapprochent de leur chef de file, puis s'enroulent ensemble.
    for m in range(qui.max()+1):
        i=np.nonzero(qui==m)[0]
        if len(i):g=.95*sm(.08,.38,np.linspace(0,1,L.shape[1]))[:,None];L[i]=L[i]*(1-g)+L[i].mean(0)*g
    L=finir(tete,onduler(L,qui,rng,.0098,.043,debut=.20,desordre=.0011,plat=1.))
    L=[l for l in L if not any(p[1]<.014 and p[2]<.094 and abs(p[0])<.092 for p in l)]     # collée à la joue, une boucle isolée ferait un trait devant l'oreille
    return Coupe(.00048).ajoute('cheveux',L,regle='souple').ajoute('cheveux',repousses(tete,rng,L,4600))
