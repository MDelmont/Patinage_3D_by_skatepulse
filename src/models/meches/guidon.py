"""Moustache en guidon : les pointes dépassent la bouche et remontent."""
from .atelier import *

def build(tete,rng):
    L=[]
    for s in (-1,1):
        for _ in range(620):
            t=rng.random();x=.0015+.021*t;z=.0335-.0060*t+(.0050-.0022*t)*(2*rng.random()-1);h=tete.face(s*x,z)
            if h[0] is None:continue
            p=np.array(h[0]);r=.55+.45*rng.random();e=rng.normal(size=3)*.0010
            # Tous rejoignent une même pointe, qui s'enroule vers le haut.
            pts=[p,p+[s*.006,-.0028,-.0022]]+[np.array([s*a,b,c])+e*(1-.7*i/4) for i,(a,b,c) in enumerate(((.027,-.1005,.0225),(.036,-.0965,.0205),(.0425,-.0935,.0245),(.0445,-.0925,.0310),(.0415,-.0935,.0350)))]
            pts=[q for q in pts if s*q[0]>=s*p[0]-1e-6];l=spline(pts,14)
            fin=r if rng.random()<.6 else .5+.5*r;l=np.stack([np.interp(np.linspace(0,fin,12),np.linspace(0,1,14),l[:,i]) for i in range(3)],1)
            for i in range(12):
                q=Vector(l[i]);g=tete.surface.find_nearest(q);d=(q-g[0]).dot(g[1]);m=.0002+.0030*min(1,i/6)
                if d<m:l[i]=np.array(q+g[1]*(m-d))
            L.append(l)
    L=[L[i] for i in rng.permutation(len(L))]           # le lecteur en montre une partie : les deux côtés doivent s'éclaircir ensemble
    return Coupe(.00012).ajoute('moustache',L,regle='souple')
