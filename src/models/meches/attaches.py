"""Outils des coiffures attachées : boules, queues et nattes posées sur le crâne."""
from .atelier import *

def cote(s):return lambda p:p[0]*s>.0008
def boule(c,rng,base,B,rayon=.0395,n=3000,ecrase=.86):
    """Chignon : cheveux enroulés autour d'une boule."""
    centre=base+B*(.86*rayon);u=B.cross(Vector((1,0,0)));u=(u if u.length>.2 else B.cross(Vector((0,1,0)))).normalized();w=B.cross(u);L=[]
    for _ in range(n):
        th=.30+1.75*rng.random();a0=6.283*rng.random();r=rayon*(1+.11*rng.random());sens=1+.9*rng.random();pas=.42*rng.normal();l=[]
        for k in range(10):
            t=k/9;a=a0+sens*(t-.5)*2.2;b=th+pas*(t-.5)+.10*sin(3*a+1.2);rr=r*(1+.035*sin(5*a+4*b))
            l.append(centre+(B*cos(b)*ecrase+(u*cos(a)+w*sin(a))*sin(b))*rr*(1-.10*abs(2*t-1)**3))
        L.append(l)
    return c.ajoute('cheveux',L,base,[centre])
def chute(c,rng,base,axe,n=3600,depart=.0085,plein=.021,pointe=.0085,ondule=.003):
    """Queue libre le long d'un axe (26 points)."""
    k=len(axe);U,V=repere(axe);u=np.linspace(0,1,k);M=[(6.283*rng.random(),sqrt(rng.random()),rng.normal(size=2)*.0016,6.283*rng.random()) for _ in range(80)];L=[]
    for _ in range(n):
        a,r,e,ph=M[int(rng.integers(80))];a+=.20*rng.normal();r=min(1.,abs(r+.10*rng.normal()));g=depart+(plein-depart)*sm(.02,.34,u)-(plein-pointe)*sm(.42,1,u);w=u*(1-.34*rng.random()**1.6)
        P,Q,R=(np.stack([np.interp(w,u,X[:,i]) for i in range(3)],1) for X in (axe,U,V));o=ondule*np.sin(5.5*u+ph)*sm(.15,.6,u)+e[0]*sm(.4,1,u)*2.6
        L.append(P+Q*(np.cos(a)*r*g+o)[:,None]+R*(np.sin(a)*r*g*.85+e[1]*u)[:,None])
    c.ajoute('cheveux',L,base,axe)
def vers_dehors(axe):
    """Repère d'une natte posée : V sort du crâne, U est en travers."""
    T=np.gradient(axe,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];ex=axe-np.array(C);ex[:,2]*=np.where(axe[:,2]<.03,.1,1);V=ex-T*(ex*T).sum(1)[:,None];V/=np.linalg.norm(V,axis=1)[:,None];return np.cross(V,T),V
def natte(c,rng,axe,large=.0036,relief=.0019,pas=.0165,brin=.0029,plat=.0021,n=27,fin=.45,debut=.45,regle='segment'):
    """Trois brins qui se croisent le long de l'axe, à plat sur le crâne puis libres."""
    U,V=vers_dehors(axe);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(axe,axis=0),axis=1))];u=s/s[-1];g=(debut+(1-debut)*sm(0,.05,u))*(1-fin*sm(.75,1,u))
    for m in range(3):
        t=2*pi*(s/pas+m/3);l=axe+U*(large*np.sin(t)*g)[:,None]+V*(relief*np.sin(2*t)*g)[:,None];L=[]
        for _ in range(n):
            f=6.283*rng.random()+.5*rng.normal()*(u-.5);r=.55+.45*sqrt(rng.random());L.append(l+U*(np.cos(f)*r*brin*g)[:,None]+V*(np.sin(f)*r*plat*g)[:,None])
        c.ajoute('cheveux',L,None,l,creux=(axe,.5),regle=regle)
def rangee(tete,a,e=.0024):
    """Ligne à distance constante du milieu du crâne, de la lisière du front à la nuque."""
    P=[]
    for th in np.radians(np.arange(8,250,2.)):
        d=Vector((sin(a),-cos(a)*cos(th),cos(a)*sin(th))).normalized();q=np.array(tete.coque(d,e))
        if q[2]-ligne(angle(q))>.0015 and np.isfinite(q).all():P.append(q)
        elif len(P)>12:break
    return np.array(P)
def rejoindre(c,tete,rng,lignes,n=8200,avance=5,k=9,lot='cheveux'):
    """Cheveux plaqués, tirés de leur racine vers la natte la plus proche."""
    D=[(P-np.array(C))/np.linalg.norm(P-np.array(C),axis=1)[:,None] for P in lignes];L=[]
    for v,_ in racines(tete,rng,n):
        w=np.array(v);j=max(range(len(D)),key=lambda j:(D[j]@w).max());i=int((D[j]@w).argmax());d=Vector(D[j][min(len(D[j])-1,i+avance)]);h=.0005+.0032*rng.random();o=v.cross(d)*.05*rng.normal()
        l=[tete.coque((v*(1-t)+d*t+o*sin(pi*t)).normalized(),.0004+h*min(1,4*t)) for t in np.linspace(0,.97,k)]
        if propre(l):L.append(l)
    return c.ajoute(lot,L)
