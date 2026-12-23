"""Repère commun à la tête réaliste et à ses mèches : os de la tête, en mètres."""
import numpy as np

ECHELLE=.965;YEUX=.303;HAUT=.086   # HAUT : hauteur des yeux
# Naissance des cheveux : hauteur selon l'angle autour de la tête, 0 devant.
LIGNE=np.array([(0,371),(14,373),(27,376),(37,369),(46,353),(55,338),(64,322),(72,300),(79,288),(86,308),(96,319),(106,314),(117,284),(132,250),(150,216),(180,208)],float)
def ligne(phi):return ECHELLE*(np.interp(np.degrees(phi),LIGNE[:,0],LIGNE[:,1])/1000-YEUX)+HAUT
def angle(p):return np.arctan2(np.abs(p[...,0]),-(p[...,1]-.002))
def sm(a,b,t):
    t=np.clip((t-a)/(b-a),0,1);return t*t*(3-2*t)
