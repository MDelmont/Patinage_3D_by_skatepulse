"""Outils communs aux coiffures. Repère de la tête en millimètres, visage vers -Y.

Une coiffure appelle ces fonctions avec ses propres valeurs. Aucune forme de
coiffure n'est décrite ici.
"""
from math import *
import bpy
from mathutils import Vector as V
from figure import mat
from head import section
from rig import sm

CENTRE=V((0,5,95))
# Angle depuis le front, hauteur de la naissance des cheveux.
LISIERE=[(0,139),(.38,138),(.68,131),(.95,112),(1.15,86),(1.27,74),(1.38,84),(1.55,91),(1.78,86),(1.98,56),(2.3,24),(2.75,12),(3.1416,10)]

def lisiere(a,keys=LISIERE):
    a=abs(atan2(sin(a),cos(a)))
    for (p,x),(q,y) in zip(keys,keys[1:]):
        if a<=q:return x+(y-x)*sm(p,q,a)
    return keys[-1][1]

def crane(a,z,d=0):
    """Point du crâne, écarté de d vers l'extérieur."""
    w,f,b=section(min(193.9,z))
    p=V((w*sin(a),(b+f)/2-(b-f)/2*cos(a),z))
    n=p-CENTRE
    n=V((n.x/80**2,n.y/98**2,n.z/100**2)).normalized()
    return p+n*d

class Coiffe:
    def __init__(self,parent):
        self.parent=parent
        self.cheveux=mat('Brun expresso','281726',0,.42)
        self.meche=mat('Brun acajou','3F2631',0,.40)
        self.parure=mat('Lien','1B2533',.05,.5)
    def grille(self,m,fn,na,nb,ferme=True,nom='Coiffure'):
        n=na+int(not ferme)
        v=[V(fn(i/na,j/nb))*.001 for j in range(nb+1) for i in range(n)]
        f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(nb) for i in range(na)]
        me=bpy.data.meshes.new(nom);me.from_pydata(v,[],f);me.materials.append(m)
        for p in me.polygons:p.use_smooth=True
        me.update()
        ob=bpy.data.objects.new(nom,me);self.parent.users_collection[0].objects.link(ob);ob.parent=self.parent
    def calotte(self,epaisseur,keys=LISIERE,na=108,nb=26):
        """Cheveux posés sur le crâne. epaisseur(angle, hauteur 0..1) en mm."""
        def fn(u,v):
            a=2*pi*u;h=lisiere(a,keys);t=sin(v*pi/2)
            return crane(a,h+(193.8-h)*t,epaisseur(a,v)*sm(0,.16,v)-1.6*(1-sm(0,.10,v)))
        self.grille(self.cheveux,fn,na,nb)
    def ligne(self,fn,r,n=16,w=7,m=None,nom='Coiffure'):
        pts=[V(fn(j/n)) for j in range(n+1)];cadres=[]
        for j,p in enumerate(pts):
            d=(pts[min(n,j+1)]-pts[max(0,j-1)]).normalized()
            a=d.orthogonal() if not cadres else cadres[-1][0]-d*cadres[-1][0].dot(d)
            a.normalize();cadres.append((a,d.cross(a)))
        def tube(u,v):
            j=round(v*n);a,b=cadres[j];k=r(v) if callable(r) else r
            return pts[j]+(a*cos(2*pi*u)+b*sin(2*pi*u))*k
        self.grille(m or self.cheveux,tube,w,n,True,nom)
    def boule(self,p,r,na=10,nb=7,m=None):
        def fn(u,v):
            a=2*pi*u;b=(v-.5)*3.1
            return p[0]+r[0]*cos(a)*cos(b),p[1]+r[1]*sin(a)*cos(b),p[2]+r[2]*sin(b)
        self.grille(m or self.cheveux,fn,na,nb)
    def peignes(self,but,depuis=(0,2*pi),n=40,d=4.3,r=1.9,keys=LISIERE):
        """Mèches fines tirées de la lisière vers un point d'attache."""
        but=V(but)
        for j in range(n):
            a=depuis[0]+(depuis[1]-depuis[0])*(j+.5)/n;h=lisiere(a,keys)
            # Rien au-dessus de l'oreille : la corde passerait sur la peau.
            if .9<abs(atan2(sin(a),cos(a)))<2.02:continue
            dep=crane(a,h+4,1)
            def fn(t):
                q=dep.lerp(but,t);v=q-CENTRE
                # Ramener la corde sur l'ovale du crâne.
                k=1/sqrt((v.x/(79+d))**2+(v.y/(98+d))**2+(v.z/(100+d))**2)
                return CENTRE+v*(k*(1-sm(.9,1,t))+sm(.9,1,t))
            self.ligne(fn,lambda t:.3+r*sin(pi*min(1,.06+t*.94)),14,5,self.meche if j%3==0 else self.cheveux)
