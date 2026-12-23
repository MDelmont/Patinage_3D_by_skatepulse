"""Formes de sourcils. Chaque poil est planté dans la peau et suit l'arcade."""
from .atelier import *

def tracer(tete,rng,ligne_,epais,nombre,longueur,largeur=.00007,debut=.0125,long=.0435):
    """ligne_ : hauteur au-dessus de l'œil, de la tête (0) à la queue (1). epais : demi-hauteur de la bande."""
    c=Coupe(largeur);L=[]
    for s in (-1,1):
        n=essais=0
        while n<nombre:
            essais+=1;assert essais<60*nombre
            t=rng.random()**.9;x=debut+long*t;ht=epais*(1-.72*t**1.6)*min(1,.55+4*t);v=2*rng.random()-1;z=HAUT+ligne_(t)+v*ht
            if rng.random()>(1-.75*abs(v)**2.2)*(.62+.38*sin(pi*min(1,t+.25))):continue
            pente=atan((ligne_(min(1,t+.05))-ligne_(max(0,t-.05)))/(long*(min(1,t+.05)-max(0,t-.05))))
            a=pente+.10+(.85-1.15*min(1,t*2.6))*(t<.4)-(.10 if t>=.4 else 0)-v*.42*(1 if t>.12 else .3)+.09*rng.normal()
            lon=longueur*(.85+.38*rng.random())*(1-.30*t);l=[]
            for k in range(6):
                q=k/5*lon;aa=a-.45*k/5;h=tete.face(s*(x+q*cos(aa)),z+q*sin(aa))
                if h[0] is None:break
                l.append(h[0]+h[1]*(.0002+.0011*sin(pi*k/6)))
            if len(l)==6:L.append(l);n+=1
    L=[L[i] for i in rng.permutation(len(L))]
    x,y,h=tete.p.T;t=(np.abs(x)-debut)/long;u=t.clip(0,1);z=HAUT+np.array([ligne_(q) for q in u])
    c.ombre=np.exp(-((h-z-.001)/(epais*1.45))**2)*sm(-.10,.12,t)*(1-sm(.75,1.08,t))*(y<-.05)
    return c.ajoute('sourcils',L,'racine')
def naturels(tete,rng):return tracer(tete,rng,lambda t:.0182+.0088*sin(1.85*t)-.0040*t**4,.0031,620,.0066)
def droits(tete,rng):return tracer(tete,rng,lambda t:.0196+.0040*sin(1.8*t)-.0035*t**4,.0041,900,.0070,.000075)
def arques(tete,rng):return tracer(tete,rng,lambda t:.0192+.0098*sin(2.15*t**1.25)-.0030*t**5,.0020,440,.0054,.00006,long=.0445)
