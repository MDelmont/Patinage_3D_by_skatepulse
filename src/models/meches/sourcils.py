"""Formes de sourcils. Chaque poil est planté dans la peau et suit l'arcade."""
from .atelier import *

def tracer(tete,rng,ligne_,epais,nombre,longueur,largeur=.00007,debut=.0125,long=.0435,leve=0,trait=None):
    """ligne_ : hauteur au-dessus de l'œil, de la tête (0) à la queue (1). epais : demi-hauteur de la bande.
    leve : poils brossés vers le haut. trait : bande rasée (début, fin), d'un seul côté."""
    c=Coupe(largeur);L=[]
    for s in (-1,1):
        n=essais=0
        while n<nombre:
            essais+=1;assert essais<60*nombre
            t=rng.random()**.9;x=debut+long*t;ht=epais*(1-.72*t**1.6)*min(1,.55+4*t);v=2*rng.random()-1;z=HAUT+ligne_(t)+v*ht
            if rng.random()>(1-.75*abs(v)**2.2)*(.62+.38*sin(pi*min(1,t+.25))):continue
            if trait and s>0 and trait[0]-.13<t+.05*v<trait[1]:continue
            pente=atan((ligne_(min(1,t+.05))-ligne_(max(0,t-.05)))/(long*(min(1,t+.05)-max(0,t-.05))))
            a=pente+.10+(.85-1.15*min(1,t*2.6))*(t<.4)-(.10 if t>=.4 else 0)-v*.42*(1 if t>.12 else .3)+.09*rng.normal()+leve*(1-.6*t)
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
def courts(tete,rng):return tracer(tete,rng,lambda t:.0190+.0050*sin(1.9*t),.0034,520,.0062,long=.0300)
def tombants(tete,rng):return tracer(tete,rng,lambda t:.0200+.0072*sin(2.0*t)-.0105*t**3,.0030,620,.0066,long=.0460)
def releves(tete,rng):return tracer(tete,rng,lambda t:.0166+.0150*t-.0022*t**4,.0029,600,.0064)
def ronds(tete,rng):return tracer(tete,rng,lambda t:.0160+.0125*sin(2.65*t),.0026,560,.0058)
def anguleux(tete,rng):return tracer(tete,rng,lambda t:.0172+.0125*min(t/.62,1)-.0095*max(0,(t-.62)/.38),.0028,600,.0060)
def plats(tete,rng):return tracer(tete,rng,lambda t:.0205+.0006*sin(3*t),.0026,560,.0066)
def fournis(tete,rng):return tracer(tete,rng,lambda t:.0186+.0080*sin(1.85*t)-.0036*t**4,.0056,1250,.0086,.000078)
def clairsemes(tete,rng):return tracer(tete,rng,lambda t:.0182+.0082*sin(1.85*t)-.0040*t**4,.0032,230,.0062,.000062)
def crayon(tete,rng):return tracer(tete,rng,lambda t:.0205+.0100*sin(2.3*t),.0009,420,.0050,.00006,long=.0450)
def brosses(tete,rng):return tracer(tete,rng,lambda t:.0180+.0084*sin(1.85*t)-.0036*t**4,.0038,820,.0088,leve=.62)
def unis(tete,rng):return tracer(tete,rng,lambda t:.0184+.0078*sin(1.9*max(0,t-.16))-.0036*t**4,.0036,980,.0070,debut=-.0040,long=.0598)
def trait(tete,rng):return tracer(tete,rng,lambda t:.0184+.0085*sin(1.85*t)-.0040*t**4,.0034,760,.0060,trait=(.66,.76))
def ecartes(tete,rng):return tracer(tete,rng,lambda t:.0184+.0084*sin(1.9*t)-.0040*t**4,.0030,560,.0062,debut=.0190,long=.0380)
def inquiets(tete,rng):return tracer(tete,rng,lambda t:.0262-.0050*t-.0050*t**2,.0029,620,.0066)
