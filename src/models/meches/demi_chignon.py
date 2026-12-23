"""Dessus en petit chignon, le reste lâché."""
from .demi_queue import *

def build(tete,rng):
    c=Coupe(.00034);B=Vector((0,.62,.78)).normalized();c.ajoute('cheveux',lachees(tete,rng),regle='souple');tires(c,tete,rng,B,7600,garde=lambda p:not bas(p));return boule(c,rng,tete.coque(B),B,.027,2000)
