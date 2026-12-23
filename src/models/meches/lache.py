"""Cheveux lâchés : une raie, puis des mèches qui descendent autour du crâne et retombent.

Chaque cheveu suit le crâne de sa racine jusqu'à la hauteur des oreilles, puis passe par
des anneaux de plus en plus bas. Un anneau = (hauteur, angle avant, demi-largeur, demi-profondeur, centre).
"""
from .atelier import *

RAIE=.016                                         # la raie est un peu sur le côté
# Dos et épaules du corps dans le repère de la tête : hauteur, demi-largeur, arrière.
DOS=np.array([(-.045,.060,.066),(-.060,.120,.092),(-.080,.178,.098),(-.120,.190,.106),(-.160,.165,.115),(-.200,.157,.124),(-.240,.148,.123),(-.300,.128,.115)])
def hors_du_dos(p,e):
    """Repousse un point derrière le dos."""
    if p[2]>-.045:return p
    l,y=(np.interp(-p[2],-DOS[:,0],DOS[:,i]) for i in (1,2));k=min(1,abs(p[0])/l)
    p[1]=max(p[1],.010+(y-.010)*sqrt(max(0,1-k**2.6))+e);return p
def hors_de_la_tete(tete,p,e):
    if p[2]<-.07:return p                         # plus bas, il n'y a plus que le dos
    h=tete.surface.find_nearest(Vector(p),.03)
    if h[0] is None:return p
    d=(Vector(p)-h[0]).dot(h[1]);return p if d>=e else np.array(Vector(p)+h[1]*(e-d))
def hors_du_front(p,marge):
    """Fait longer la lisière à un cheveu qui couperait par le front ou la tempe."""
    c=np.array(C);r=np.linalg.norm(p-c)
    for _ in range(40):
        if p[1]>.0 or p[2]<.088 or p[2]>ligne(angle(p))+marge:break
        d=(p-c)/r+np.array([0,.022,.022]);p=c+d/np.linalg.norm(d)*r
    return p
def chemins(tete,rng,n,k,anneaux,volume=.012,meches=160,ecart=.10,coupes=.0,raie=RAIE,garde=None,taille=None,graines=None):
    """Lignes de n cheveux, k points. Les cheveux d'une même mèche arrivent au même endroit."""
    # Près de la raie et du front, tous les cheveux s'écartent : on y en plante davantage.
    pres=lambda v:(lambda q:q[2]>.125 and (abs(q[0]-raie)<.030 or q[1]<-.045))(tete.coque(v))
    if graines:R=graines
    elif garde:
        R=[]
        while len(R)<n:R+=[r for r in racines(tete,rng,2*n) if garde(tete.coque(r[0]))]
        R=R[:n]
    else:R=racines(tete,rng,int(n*.70));R+=[r for r in racines(tete,rng,2*n) if pres(r[0])][:n-len(R)];R+=racines(tete,rng,n-len(R)) if len(R)<n else []
    centres=np.array([list(v) for v,_ in R]);cles=centres[rng.permutation(len(R))[:meches]];L=[]
    qui=np.argmax(centres@cles.T,1);jit=rng.normal(size=(meches,3));court=1-coupes*rng.random(meches)
    for (v,_),m in zip(R,qui):
        p=np.array(tete.coque(v));s=1. if p[0]>raie*(p[1]<.03) else -1.;w=float(angle(p))/pi
        # Les cheveux du dessus passent par-dessus ceux du dessous.
        couche=.003+volume*float(sm(.05,.185,p[2]))*(.70+.30*rng.random())+.002*rng.random()
        w=np.clip(w+.05*jit[m,0]*sin(pi*w)+ecart*.35*rng.normal()*sin(pi*w),0,1);pts=[]
        z0,a0,l0,b0,y0=anneaux[0];psi=radians(a0+(180-a0)*w);cible=Vector((s*(l0+couche)*sin(psi),y0-(b0+couche)*cos(psi),z0));d1=(cible-C).normalized()
        haut=(v+Vector((s*.45*float(1-sm(-.02,.045,p[1])),.10+.30*float(sm(-.01,.05,p[1])),.28 if v.z>.3 else .05))).normalized()
        for t in np.linspace(0,1,7)[:-1]:
            d=(v*(1-t)**2+haut*2*t*(1-t)+d1*t*t).normalized();q=tete.coque(d,.0006+(couche+.003*sin(pi*t))*min(1,(4.5*t)**.7+.12));pts.append(np.array(q))
        fin=(1-.16*rng.random()**1.5)*court[m]
        # Une racine basse, dans la nuque, ne remonte pas vers les anneaux du haut.
        bas=[A for A in anneaux[:-1] if A[0]<p[2]-.006]+[anneaux[-1]];premier=len(anneaux)-len(bas)
        if premier:pts=[p,np.array(tete.coque((v+Vector((0,.10,-.12))).normalized(),.0006+.5*couche))]
        for i,(z,a,l,b,y) in enumerate(bas,premier):
            if premier and z>p[2]-.004:z=p[2]-.010*(1+.3*rng.random())
            elif i==len(anneaux)-1:z=anneaux[i-1][0]+(z-anneaux[i-1][0])*fin
            psi=radians(a+(180-a)*w);q=np.array([s*(l+couche)*sin(psi),y-(b+couche)*cos(psi),z])+np.array([.004*jit[m,1],.003*jit[m,2],0])*(i>0)
            pts.append(hors_du_dos(q,.003+couche*.8))
        l=spline(pts,k)
        for i in range(2,k):
            q=hors_du_front(l[i],-.004+.006*min(1,i/5)+.010*rng.random()*min(1,i/6))
            if q is not l[i]:l[i]=hors_de_la_tete(tete,q,.0015+.7*couche)
            if l[i][2]<.09:l[i]=hors_du_dos(hors_de_la_tete(tete,l[i],.0015+.5*couche),.002+couche*.6)
        if taille:
            f=taille(p)*(1-.14*rng.random());l=np.stack([np.interp(np.linspace(0,f,k),np.linspace(0,1,k),l[:,i]) for i in range(3)],1)
        L.append(l)
    return np.array(L),qui
def onduler(L,qui,rng,rayon,pas,debut=.25,desordre=.0010,plat=.7):
    """Enroule chaque mèche en ressort. Un petit rayon donne des ondulations, un grand des boucles."""
    ph=rng.uniform(0,6.28,qui.max()+1);sens=rng.choice([-1,1],qui.max()+1);ry=rng.uniform(.75,1.25,qui.max()+1);k=L.shape[1]
    for l,m in zip(L,qui):
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(l,axis=0),axis=1))];U,V=repere(l);a=ph[m]+sens[m]*2*pi*s/(pas*ry[m])+.22*rng.normal();g=rayon*ry[m]*sm(debut*.4,debut*1.6,s/s[-1])*(1+.18*rng.normal())
        l+=U*(np.cos(a)*g)[:,None]+V*(np.sin(a)*g*plat)[:,None]+rng.normal(size=3)*desordre*sm(.2,.8,np.linspace(0,1,k))[:,None]
    return L
def finir(tete,L,e=.0010):
    for l in L:
        for i in range(1,len(l)):l[i]=hors_du_dos(hors_de_la_tete(tete,hors_du_front(l[i],-.003),e),e)
    # Une mèche qui déborde encore sur le front ou la tempe est retirée.
    return [l for l in L if not any(p[1]<.0 and p[2]>.088 and p[2]<ligne(angle(p))-.009 for p in l)]
def repousses(tete,rng,L,n=3200,long=.036,k=7,raie=RAIE):
    """Cheveux courts le long de la raie et du front : ils couvrent le cuir chevelu que les longs laissent voir en s'écartant."""
    D=[l for l in L if l[0][2]>.120 and (abs(l[0][0]-raie)<.034 or l[0][1]<-.040)];R=[]
    for _ in range(12*n if D else 0):
        if len(R)>=n:break
        l=D[rng.integers(len(D))];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(l,axis=0),axis=1))];t=np.linspace(0,1,k);q=np.stack([np.interp(t*long*(.6+.4*rng.random()),s,l[:,i]) for i in range(3)],1)
        q=q+(rng.normal(size=3)*[.0045,.0045,.0025])*(1-.6*t)[:,None]
        q[:,0]-=(q[0][0]-raie)*.95*rng.random()*(1-t)*(q[0][1]<.03)      # certains partent du bord même de la raie
        if (l[0][0]-raie)*(q[0][0]-raie)<0 and q[0][1]<.03:continue
        r=[]
        for i,p in enumerate(q):
            v=Vector(p)-C;h=tete.coque(v.normalized());r.append(np.array(h+v.normalized()*min(.0003+.0030*t[i],max(.0003,(Vector(p)-h).dot(v.normalized())))))
        if r[0][2]>ligne(angle(r[0]))-.0075:R.append(r)
    return R
