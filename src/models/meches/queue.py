"""Queue de cheval haute, qui retombe en s'ouvrant."""
from .atelier import *

def build(tete,rng):
    c=Coupe(.00030);B=Vector((0,.84,.54)).normalized();tires(c,tete,rng,B)
    base=tete.coque(B);b=np.array(base);d=np.array(B);L=[]
    # Chaque cheveu part de l'attache dans sa propre direction, puis retombe : l'arrondi vient de là.
    axe=spline([b-.004*d,b+.012*d,b+[0,.034,.004],b+[0,.047,-.030],b+[0,.050,-.090],b+[0,.047,-.165],b+[0,.046,-.240]],26)
    U,V=repere(axe);u=np.linspace(0,1,26)
    meche=[(6.283*rng.random(),sqrt(rng.random()),rng.normal(size=2)*.0016,6.283*rng.random()) for _ in range(90)]
    for _ in range(4600):
        a,r,e,ph=meche[int(rng.integers(90))];a+=.20*rng.normal();r=min(1.,abs(r+.10*rng.normal()))
        # Serré à l'attache, plein au milieu, pointes inégales et affinées.
        g=.0085+.0215*sm(.02,.34,u)-.0215*sm(.42,1,u);fin=1-.34*rng.random()**1.6;w=u*fin
        P=np.stack([np.interp(w,u,axe[:,i]) for i in range(3)],1);Q=np.stack([np.interp(w,u,U[:,i]) for i in range(3)],1);R=np.stack([np.interp(w,u,V[:,i]) for i in range(3)],1)
        o=.0030*np.sin(5.5*u+ph)*sm(.15,.6,u)+e[0]*sm(.4,1,u)*2.6+.0045*np.sin(4.2*u-.6)*sm(.2,.8,u)
        L.append(P+Q*(np.cos(a)*r*g*1.12+o)[:,None]+R*(np.sin(a)*r*g*.80+e[1]*u)[:,None])
    c.ajoute('cheveux',L,base,axe)
    lien(c,rng,[b+.001*d,b+.013*d],.0118,.010,base)
    return c
