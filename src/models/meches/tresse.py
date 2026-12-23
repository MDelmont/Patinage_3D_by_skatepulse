"""Tresse classique : trois grosses mèches qui se croisent, attachée bas sur la nuque.

Chaque mèche suit x = a·sin(t), profondeur = b·sin(2t), décalée d'un tiers de tour
par rapport à la suivante. Les cheveux restent groupés dans leur mèche.
"""
from .atelier import *

LARGEUR,RELIEF=.0112,.0050          # balancement de chaque mèche
PAS=.066                            # longueur d'un cycle complet
def tresser(coupe,rng,axe,ancre,nombre=900,epais=1.):
    n=len(axe);U,V=repere(axe);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(axe,axis=0),axis=1))];u=s/s[-1]
    serre=sm(-.02,.07,u)*(1-.30*sm(.45,1,u))*epais          # part de l'attache, s'affine vers le bas
    for m in range(3):
        t=2*pi*(s/PAS+m/3);c=axe+U*(LARGEUR*np.sin(t)*serre)[:,None]+V*(RELIEF*np.sin(2*t)*serre)[:,None]
        T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];N=V-T*(V*T).sum(1)[:,None];N/=np.linalg.norm(N,axis=1)[:,None];B=np.cross(T,N)
        large,haut=.0083*(.35+.65*serre),.0056*(.35+.65*serre);L=[]
        for _ in range(nombre):
            a=6.283*rng.random();r=.55+.45*sqrt(rng.random());vrille=.5*rng.normal();ph=6.283*rng.random();ond=.03*rng.random()
            f=a+vrille*(u-.5)+ond*np.sin(9*u+ph);q=r*(1+.03*np.sin(14*u+ph))
            L.append(c+B*(np.cos(f)*q*large)[:,None]+N*(np.sin(f)*q*haut)[:,None])
        coupe.ajoute('cheveux',L,ancre,c,creux=(axe,.52))
    # Quelques cheveux échappés.
    L=[]
    for _ in range(70):
        i=int(rng.integers(3,n-10));d=U[i]*rng.normal()+V[i]*abs(rng.normal());d/=np.linalg.norm(d);h=.012+.022*rng.random()
        L.append([axe[i]+d*(.011+.012*k/9*rng.uniform(.6,1))+(axe[min(n-1,i+4)]-axe[i])/np.linalg.norm(axe[min(n-1,i+4)]-axe[i])*h*k/9 for k in range(10)])
    coupe.ajoute('duvet',L,ancre)
def build(tete,rng):
    c=Coupe(.00030);B=Vector((0,.985,.17)).normalized();tires(c,tete,rng,B)
    base=tete.coque(B);b=np.array(base);d=np.array(B)
    axe=spline([b-.003*d,b+.013*d+[0,0,-.004],b+[0,.024,-.030],b+[0,.027,-.080],b+[0,.029,-.150],b+[0,.031,-.255]],72)
    tresser(c,rng,axe,base)
    bout=axe[-1]
    touffe=spline([bout+[0,0,.008],bout+[0,0,-.012],bout+[0,.002,-.032],bout+[0,0,-.055]],10)
    c.ajoute('cheveux',gerbe(rng,touffe,900,.0085,lambda t:.62+.70*sm(0,.4,t)-.85*sm(.45,1,t),coupe=.30),base,touffe)
    lien(c,rng,[bout+[0,0,.005],bout+[0,0,-.006]],.0078,.007,base,300)
    lien(c,rng,[b+.001*d,b+.010*d],.0125,.009,base)
    return c
