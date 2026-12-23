"""Côtés dégradés, boucles sur le dessus."""
from .courts import *

def build(tete,rng):
    def cotes(p,v,phi):return None if monte(.122,.146,p)>.75 else (degrade(p,long=.010),epi(v),.35,.05)
    def dessus(p,v,phi):
        haut=monte(.126,.158,p);return None if haut<.12 else (.017+.042*haut,vers(v,.1,-.7,.0),.85+.25*haut,-.50)
    c=Coupe(.00034);return c.ajoute('cheveux',pousse(tete,rng,9000,cotes,k=6)).ajoute('cheveux',pousse(tete,rng,11000,dessus,k=26,desordre=.34,frise=.0044,pas=.0165,marge=.020,epais=.012))
