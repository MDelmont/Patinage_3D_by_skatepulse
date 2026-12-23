"""Tresses collées : des rangées tressées à plat sur le crâne, de la lisière à la nuque, puis libres."""
from .atelier import *

RANGS=[radians(a) for a in (-74,-60,-46,-31,-15.5,0,15.5,31,46,60,74)]
LARGEUR,RELIEF,PAS=.0036,.0019,.0165
def chemin(tete,a):
    """Rangée à distance constante du milieu du crâne."""
    P=[]
    for th in np.radians(np.arange(8,250,2.)):
        d=Vector((sin(a),-cos(a)*cos(th),cos(a)*sin(th))).normalized();q=np.array(tete.coque(d,.0024))
        if q[2]-ligne(angle(q))>.0015 and np.isfinite(q).all():P.append(q)
        elif len(P)>12:break
    return np.array(P)
def build(tete,rng):
    c=Coupe(.00052);c.cuir=.16;lignes=[]
    for a in RANGS:
        P=chemin(tete,a);lignes.append(P);b=P[-1];x=b[0]
        # La partie libre suit la nuque puis le dos.
        queue=[b+[0,.004,-.012],[x*.86,max(b[1],.055)+.010,b[2]*.35-.022],[x*.80,.088+.004*rng.random(),-.066],[x*.84,.106,-.115-.02*rng.random()]]
        axe=spline([*P[::6],b,*queue],236);U,V=repere(axe)
        # Le relief sort du crâne : V regarde vers l'extérieur.
        T=np.gradient(axe,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];ex=axe-np.array(C);ex[:,2]*=np.where(axe[:,2]<.03,.1,1);V=ex-T*(ex*T).sum(1)[:,None];V/=np.linalg.norm(V,axis=1)[:,None];U=np.cross(V,T)
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(axe,axis=0),axis=1))];u=s/s[-1];g=(.45+.55*sm(0,.05,u))*(1-.45*sm(.75,1,u))
        for m in range(3):
            t=2*pi*(s/PAS+m/3);l=axe+U*(LARGEUR*np.sin(t)*g)[:,None]+V*(RELIEF*np.sin(2*t)*g)[:,None];L=[]
            for _ in range(27):
                f=6.283*rng.random()+.5*rng.normal()*(u-.5);r=.55+.45*sqrt(rng.random());L.append(l+U*(np.cos(f)*r*.0029*g)[:,None]+V*(np.sin(f)*r*.0021*g)[:,None])
            c.ajoute('cheveux',L,None,l,creux=(axe,.5),regle='segment')
    # Cheveux tirés de la peau vers la rangée la plus proche.
    L=[];D=[(P-np.array(C))/np.linalg.norm(P-np.array(C),axis=1)[:,None] for P in lignes]
    for v,_ in racines(tete,rng,17000):
        j=max(range(len(D)),key=lambda j:(D[j]@np.array(v)).max());i=int((D[j]@np.array(v)).argmax());d=Vector(D[j][min(len(D[j])-1,i+4)])
        if v.angle(d)>.22:continue
        L.append([tete.coque((v*(1-t)+d*t).normalized(),.0003+.0016*t) for t in np.linspace(0,1,6)])
    return c.ajoute('duvet',L)
