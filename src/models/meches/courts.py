"""Outil des cheveux courts et des franges : chaque cheveu avance pas à pas sur le crâne.

regle(p, v, phi) décrit un cheveu selon sa racine : longueur, direction, angle au départ, angle au bout.
Un angle de 0 le plaque, 1,5 le dresse tout droit. None : pas de cheveu ici.
"""
from .atelier import *

EPI=Vector((.10,.62,.78)).normalized()
def vers(v,x,y,z):
    """Direction (x, y, z) couchée sur le crâne au point v."""
    d=Vector((x,y,z));d=d-v*d.dot(v);return d.normalized() if d.length>1e-4 else Vector((0,-1,0))
def epi(v):return vers(v,*(v-EPI*1.0001)) if (v-EPI).length>.02 else Vector((0,-1,0))
def pousse(tete,rng,n,regle,k=9,desordre=.16,frise=0,pas=.014,marge=.012,bas=None,epais=.0022):
    """bas(phi) : hauteur sous laquelle un cheveu ne descend pas devant. frise : rayon des boucles."""
    L=[];W=rng.normal(size=(5,3))*22;ph=rng.uniform(0,6.28,5);t=np.linspace(0,1,k)
    for v,_ in racines(tete,rng,n):
        p=np.array(tete.coque(v));r=regle(p,v,float(angle(p)))
        if r is None:continue
        lon,f,e0,e1=r;lon*=.82+.30*rng.random();cote=v.cross(f).normalized()
        # Le désordre est commun aux cheveux voisins : il forme des mèches.
        b=float(np.sin(W@np.array(v)+ph).sum())/2.2;f=(f+cote*(desordre*b+.35*desordre*rng.normal())).normalized();e0*=1+.22*b*desordre/.16*.5
        d=v.copy();h=.0003;couche=.0004+epais*rng.random();ds=lon/(k-1);l=[tete.coque(d,h)];a0,sens=6.28*rng.random(),rng.choice([-1,1])
        for i in range(1,k):
            e=e0+(e1-e0)*(i-.5)/(k-1);h=max(h+ds*sin(e),couche*min(1,i/3));r0=(l[-1]-C).length;q=d.copy();d=(d+f*(ds*cos(e)/r0)).normalized()
            f=(f-d*f.dot(d)).normalized();l.append(tete.coque(d,h))
        l=np.array([list(x) for x in l])
        if not np.isfinite(l).all() or np.linalg.norm(np.diff(l,axis=0),axis=1).max()>2.2*ds+.003:continue
        if frise:
            U,V=repere(l);s=t*lon;a=a0+sens*6.283*s/pas;g=frise*sm(0,.35,t);l=l+U*(np.cos(a)*g)[:,None]+V*(np.sin(a)*g)[:,None]
            for i in range(1,k):
                w=Vector(l[i])-C;m=tete.coque(w.normalized());x=(Vector(l[i])-m).dot(w.normalized())
                if x<.0008:l[i]=np.array(m+w.normalized()*.0008)
        if all(q[1]>.03 or q[2]>(bas(float(angle(q))) if bas else float(ligne(angle(q)))-marge) for q in l):L.append(l)
    return np.array(L)
def monte(a,b,p):return float(sm(a,b,p[2]))
def degrade(p,court=.0022,long=.013,a=.050,b=.128):
    """Longueur des côtés : ras en bas, plus long en montant."""
    return court+(long-court)*monte(a,b,p)
def frange(p):return p[1]<-.050 and p[2]>.132 and abs(p[0])<.056      # racines qui tombent sur le front
def frange_droite(tete,rng,n=3400,z=.110,larg=1.24,texture=.05):
    """Frange coupée droite au-dessus des sourcils."""
    def r(p,v,phi):
        if not frange(p):return None
        w=(Vector((p[0]*larg,-.105,z))-C).normalized();return (1.06*v.angle(w)*.102,vers(v,*(w-v)),.62,-.30)
    return pousse(tete,rng,n*4,r,k=10,desordre=texture,bas=lambda phi:z-.010,epais=.004)
def frange_rideau(tete,rng,n=3600,long=.092):
    """Frange ouverte au milieu, qui rejoint les pommettes."""
    def r(p,v,phi):
        if not frange(p):return None
        s=1. if p[0]>.002 else -1.;return (long*(.62+.38*min(1,abs(p[0])/.035)),vers(v,s*.95,-.25,-.42),.80,-.38)
    return pousse(tete,rng,n*4,r,k=13,desordre=.07,bas=lambda phi:.112-.075*float(sm(.35,.95,phi)),epais=.005)
