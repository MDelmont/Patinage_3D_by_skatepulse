"""Barbes et moustache. L'épaisseur s'annule sur les bords et autour de la bouche."""
from math import *
from chevelure import Coiffe,V,sm
from head import face

def _poil(parent,epaisseur,bas=-24.5,haut=70):
    c=Coiffe(parent)
    def fn(u,v):
        a=(2*u-1)*1.62;z=bas+(haut-bas)*v
        x,y,_=face(a,z);d=epaisseur(abs(x),z,a)
        n=V((x/78**2,y/95**2,(z-95)/330**2)).normalized()
        # Sans poil, la surface plonge : elle ne doit pas ressortir au bout du nez.
        return V((x,y,z))+n*(d-1.1-7*(1-sm(0,.6,d)))
    c.grille(c.cheveux,fn,110,66,False,'Barbe')

def _bouche(x,z,rx=25,rz=9.5):return sm(.86,1.25,hypot(x/rx,(z-14)/rz))
def _joue(x,z):
    # Limite supérieure, de la lèvre à la patte devant l'oreille.
    limite=27+32*sm(30,70,x)
    return 1-sm(limite-7,limite+3,z)
def _grain(x,z):return .45*sin(1.9*x)*sin(1.3*z+.6*x)

def courte(parent):
    _poil(parent,lambda x,z,a:(3.1+_grain(x,z))*_joue(x,z)*_bouche(x,z)*(1-sm(1.42,1.6,abs(a))))
def pleine(parent):
    def d(x,z,a):
        menton=exp(-(x/34)**2)*(1-sm(-2,14,z))
        return (6.5+13*menton+1.5*_grain(x,z))*_joue(x,z)*_bouche(x,z)*(1-sm(1.42,1.6,abs(a)))
    _poil(parent,d)
def moustache(parent):
    def d(x,z,a):
        centre=26.5-6*sm(8,30,x)
        return (5.2+_grain(x,z))*exp(-((z-centre)/4.6)**4)*(1-sm(22,31,x))*(.72+.28*sm(0,5,x))
    _poil(parent,d,8,40)
