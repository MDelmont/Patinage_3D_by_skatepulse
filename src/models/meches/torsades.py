"""Outils des tresses libres, locks et vanilles : une centaine de mèches séparées, plantées en quadrillage."""
from .lache import *

LONGUES=[(.056,80,.086,.092,.004),(.010,90,.086,.084,.008),(-.035,108,.084,.082,.018),(-.080,126,.097,.084,.032),(-.150,130,.100,.082,.050),(-.225,134,.094,.080,.056)]
def quadrillage(tete,rng,n):
    """n racines bien réparties, choisies de proche en proche."""
    # Au-dessus de la lisière seulement : une mèche plantée plus bas disparaîtrait avec l'implantation.
    R=[r for r in racines(tete,rng,3600) if (lambda q:q[2]-ligne(angle(q))>.0022)(np.array(tete.coque(r[0])))];P=np.array([list(tete.coque(v)) for v,_ in R]);d=np.full(len(P),9.);q=[int(np.argmin(P[:,1]+.3*np.abs(P[:,0])))]
    while len(q)<n:d=np.minimum(d,np.linalg.norm(P-P[q[-1]],axis=1));q.append(int(d.argmax()))
    return [R[i] for i in q]
def guides(tete,rng,n,k,anneaux=LONGUES,rayon=.004,volume=.002,coupes=.12,raie=0.):
    L,_=chemins(tete,rng,n,k,anneaux,volume=volume,meches=n,ecart=0,coupes=coupes,graines=quadrillage(tete,rng,n),raie=raie)
    for l in L:
        for i in range(2,k):l[i]=hors_du_dos(hors_de_la_tete(tete,l[i],rayon),rayon)
    return L
def garnir(c,rng,L,brins,cheveux,rayon,brin,pas,relief=.6,duvet=0.,tete=None):
    """brins : 1 pour une lock, 2 pour une vanille, 3 pour une tresse."""
    for l in L:
        U,V=repere(l);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(l,axis=0),axis=1))];u=s/s[-1];g=(.55+.45*sm(0,.06,u))*(1-.35*sm(.82,1,u));M=[];ph=6.28*rng.random();b=1+.16*np.sin(s*260+ph)*(brins==1)
        for m in range(brins):
            t=2*pi*(s/pas+m/brins)+ph
            if brins==3:x,y=np.sin(t),relief*np.sin(2*t)
            elif brins==2:x,y=np.cos(t),np.sin(t)
            else:x=y=0*t
            for _ in range(cheveux):
                f=6.283*rng.random()+(2*pi*s/pas if brins<3 else .5*rng.normal()*(u-.5));r=(.62+.38*sqrt(rng.random()))*b*(1+duvet*rng.normal()*np.sin(s*420+6.28*rng.random()))
                M.append(l+U*((x*rayon+np.cos(f)*r*brin)*g)[:,None]+V*((y*rayon+np.sin(f)*r*brin)*g)[:,None])
        c.ajoute('cheveux',M,None,l[::3],regle='souple')
    # Sous les mèches, les cheveux couchés vers leur racine : on voit les raies, pas un crâne nu.
    P=np.array([l[0] for l in L]);D=P-np.array(C);D/=np.linalg.norm(D,axis=1)[:,None];M=[]
    for v,_ in racines(tete,rng,15000):
        s=np.sort(D@np.array(v))[::-1];g=Vector(D[int((D@np.array(v)).argmax())]);a=v.angle(g)
        if a<.02 or a>.16 or s[0]-s[1]<.0016:continue
        h=.0006+.0018*rng.random();l=[tete.coque((v*(1-t)+g*t).normalized(),.0003+h*min(1,3*t)) for t in np.linspace(0,1,6)]
        if propre(l):M.append(l)
    return c.ajoute('cheveux',M)
