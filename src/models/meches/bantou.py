"""Nœuds bantous : petites boules réparties sur la tête."""
from .torsades import *

from .attaches import *
def build(tete,rng):
    c=Coupe(.00042);c.cuir=.35;G=[v for v,b in quadrillage(tete,rng,30) if tete.coque(v)[2]>.045];cand=racines(tete,rng,16000);D=np.array([list(v) for v in G]);L=[]
    for v,_ in cand:
        s=np.sort(D@np.array(v))[::-1];j=int((D@np.array(v)).argmax());a=v.angle(G[j])
        if a<.07 or s[0]-s[1]<.010:continue
        h=.0008+.003*rng.random();L.append([tete.coque((v*(1-t)+G[j]*t).normalized(),.0004+h*min(1,3*t)+.004*t*t) for t in np.linspace(0,1-.06/a,7)])
    c.ajoute('cheveux',[l for l in L if propre(l)])
    for g in G:
        base=tete.coque(g);u=g.cross(Vector((1,.2,0))).normalized();w=g.cross(u);a=np.linspace(0,2*pi*3.1,44);t=a/a[-1];r=.0112*(1-.62*t);axe=np.array([list(base+g*(.003+.017*x)+(u*cos(y)+w*sin(y))*q) for x,y,q in zip(t,a,r)]);U,V=repere(axe);M=[]
        for _ in range(46):f=6.283*rng.random()+t*9;q=(.6+.4*sqrt(rng.random()))*.0047;M.append(axe+U*(np.cos(f)*q)[:,None]+V*(np.sin(f)*q)[:,None])
        c.ajoute('cheveux',M,base,axe[::2])
    return c
