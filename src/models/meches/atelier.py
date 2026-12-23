"""Atelier des mèches : la tête à coiffer, les outils de Blender et l'écriture des fichiers.

Une coiffure est une fonction build(tete, rng) qui rend une Coupe. Les outils
« … Hair Curves » viennent de Blender (bibliothèque Essentials, CC0).
"""
import base64,gzip,json
from math import *
from pathlib import Path
import bpy
import numpy as np
from mathutils import Quaternion,Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from .repere import *
W=Path(__file__).resolve().parents[3]
C=Vector((0,.012,.085))             # centre du crâne

class Tete:
    def __init__(self):
        f=json.loads((W/'vendor/gnm/visage.json').read_text(encoding='utf8'));b=gzip.decompress(base64.b64decode(f['data']));n,t=f['n'],f['t']
        self.p=np.frombuffer(b,'<f4',3*n).reshape(n,3).astype(float);self.m=np.frombuffer(b,'<f4',8*n,12*n).reshape(n,8);self.t=np.frombuffer(b,'<u4',3*t,44*n).reshape(t,3).astype(int)
        oreille=np.zeros(n,bool);oreille[f['oreilles']]=True;oeil=self.m[:,7]>1.5;dedans=(self.m[:,7]>.5)&~oeil
        pts=[Vector(q) for q in self.p];arbre=lambda k:BVHTree.FromPolygons(pts,self.t[k[self.t].all(1)].tolist())
        self.crane=arbre(~oreille&~dedans);self.surface=arbre(~oeil&~dedans)
        self.peau=~oeil&~dedans;self.oreille=oreille
        k=KDTree(n);[k.insert(pts[i],int(i)) for i in np.nonzero(self.peau)[0]];k.balance();self.proche=lambda v:k.find(v)[1]
    def coque(self,d,e=0):
        # Un rayon peut passer pile par la couture du milieu et ressortir de l'autre côté : on le décale un peu.
        for i in range(4):
            u=(d+Vector((.0011,.0007,.0005))*i).normalized();h=self.crane.ray_cast(C+u*.3,-u)[0]
            if h is not None and (h-C).dot(u)>.03:self.trou=False;return h+d*e
        self.trou=True;return self.crane.find_nearest(C+d*.08)[0]+d*e       # à la place de l'oreille, le crâne est ouvert
    def face(self,x,z):return self.surface.ray_cast(Vector((x,-.3,z)),Vector((0,1,0)))

class Coupe:
    """Mèches d'une pièce. lot : matière côté lecteur. ancre : None suit la peau point par point, sinon tout suit ce point.
    axe : ligne autour de laquelle le lot s'enroule, pour ses reflets et ses creux.
    regle : ce que devient le lot quand l'implantation recule. None : le cheveu disparaît avec sa racine. 'segment' : seule la
    partie devant la lisière disparaît. 'souple' : comme None, et le cheveu suit le visage en douceur. Un lot attaché à un point reste.
    creux : (ligne, aplatissement) si l'ombre des creux dépend d'une autre ligne, comme le milieu d'une tresse."""
    def __init__(self,largeur):self.largeur=largeur;self.lots=[];self.ombre=None;self.poils=None;self.cuir=1.
    def ajoute(self,lot,L,ancre=None,axe=None,creux=None,regle=None):
        L=np.array([[list(v) for v in l] for l in L],float);assert L.ndim==3 and np.isfinite(L).all(),lot
        self.lots.append((lot,L,ancre,axe,creux,regle or ('fixe' if ancre is not None and not isinstance(ancre,str) else None)));return self
    def donnees(self,tete):
        d=[];P=[];A=[]
        for lot,L,ancre,axe,creux,regle in self.lots:
            n,k=L.shape[:2]
            d.append({'lot':lot,'n':n,'k':k,**({'regle':regle} if regle else {}),**({'axe':np.round(np.array([list(a) for a in axe],float),4).tolist()} if axe is not None else {}),**({'creux':np.round(np.array([list(a) for a in creux[0]],float),4).tolist(),'plat':creux[1]} if creux else {})});P.append(L.reshape(-1,3))
            if ancre is None:A.extend(tete.proche(v) for v in L.reshape(-1,3))
            elif isinstance(ancre,str):A.extend(np.repeat([tete.proche(l[0]) for l in L],k))   # la racine porte tout le poil
            else:A.extend([tete.proche(ancre)]*(n*k))
        q=np.round(np.concatenate(P)*1e5);assert np.abs(q).max()<32767
        # Rangement sans perte, 40 % plus léger : on garde ce qui change d'un point au suivant, octets forts à part.
        e=[];o=0
        for l in d:
            r=q[o:o+l['n']*l['k']].astype(int).reshape(l['n'],l['k'],3);o+=l['n']*l['k'];s=np.diff(r,axis=1,prepend=0);s[:,2:]=np.diff(s[:,1:],axis=1);e.append(s.transpose(2,1,0).ravel())
        e=np.concatenate(e).astype('<i2').view('u1').reshape(-1,2);b=e[:,0].tobytes()+e[:,1].tobytes()+np.array(A,'<u2').tobytes()
        if self.ombre is not None:b+=np.round(255*self.ombre.clip(0,1)).astype('u1').tobytes()
        if self.poils is not None:b+=self.poils.tobytes()
        b+=b'\0'*(-len(b)%4)
        return {'largeur':self.largeur,**({'cuir':self.cuir} if self.cuir!=1 else {}),'lots':d,'ombre':self.ombre is not None,'poils':self.poils is not None,'mots':len(b)//4,'data':base64.b64encode(gzip.compress(b,9,mtime=0)).decode()}

# Outils de Blender.
def outil(nom):
    if nom not in bpy.data.node_groups:
        with bpy.data.libraries.load(bpy.utils.resource_path('LOCAL')+'/datafiles/assets/nodes/procedural_hair_node_assets.blend',link=False) as (_,b):b.node_groups=[nom]
    return bpy.data.node_groups[nom]
def courbes(L):
    c=bpy.data.hair_curves.new('Mèches');c.add_curves([len(l) for l in L]);c.points.foreach_set('position',np.array([[list(v) for v in l] for l in L],'f4').ravel())
    o=bpy.data.objects.new('Mèches',c);bpy.context.scene.collection.objects.link(o);return o
def passe(o,nom,**reglages):
    """Ajoute un outil. Une valeur texte commençant par @ lit un attribut."""
    g=outil(nom+' Hair Curves');m=o.modifiers.new(nom,'NODES');m.node_group=g
    ids={}
    for s in g.interface.items_tree:
        if s.item_type=='SOCKET' and s.in_out=='INPUT':ids[(s.name.lower(),s.socket_type)]=s.identifier;ids.setdefault(s.name.lower(),s.identifier)
    for k,v in reglages.items():
        k=k.replace('_',' ');i=ids.get((k,'NodeSocketObject'),ids[k]) if isinstance(v,bpy.types.Object) else ids[k]
        if isinstance(v,str) and v[0]=='@':m[i+'_use_attribute']=True;m[i+'_attribute_name']=v[1:]
        else:m[i]=v
    return o
def resultat(o):
    """Positions n × k × 3, puis l'objet est retiré."""
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;a=np.empty(3*len(e.points),'f4');e.points.foreach_get('position',a)
    n=len(e.curves);assert n and len(e.points)%n==0,o.modifiers[-1].name;a=a.reshape(n,-1,3).astype(float)
    bpy.data.objects.remove(o);return a
def spline(P,n):
    """Courbe lisse par tous les points P, à pas constant."""
    P=np.array([list(p) for p in P],float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);t=np.linspace(0,len(P)-1-1e-9,400);k=t.astype(int);u=(t-k)[:,None];a,b,c,d=Q[k],Q[k+1],Q[k+2],Q[k+3]
    R=.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(R,axis=0),axis=1))];return np.stack([np.interp(np.linspace(0,s[-1],n),s,R[:,i]) for i in range(3)],1)

# Gestes de coiffure partagés.
def racines(tete,rng,cible):
    L=[]
    while len(L)<cible:
        v=Vector(rng.normal(size=3)).normalized()
        if v.z<-.75:continue
        q=np.array(tete.coque(v))
        if tete.trou:continue
        phi=angle(q);bord=q[2]-ligne(phi)+.0075*sm(1.35,.85,phi)   # devant, on plante plus bas que la lisière courante
        if bord<-.001+.0055*rng.random()**2:continue
        # Davantage de racines près de la lisière.
        if rng.random()<.35+.65*exp(-(bord/.012)**2):L.append((v,bord))
    return L
def propre(l):
    # Un brin mal parti traverserait le visage ou se plierait derrière l'oreille.
    for a,b,c in zip(l,l[1:],l[2:]):
        if (b-a).length>1e-6 and (c-b).length>1e-6 and (b-a).angle(c-b)>.62:return False
    return all(p.z>float(ligne(angle(np.array(p))))-.010 or p.y>.03 for p in l)
def tires(coupe,tete,rng,B,cible=7600,trou=.12,arret=.17,epais=1.,garde=None):
    """Cheveux plaqués et tirés vers la direction B, plus de fins cheveux libres à la lisière."""
    cand=racines(tete,rng,cible);L=[]
    if garde:cand=[r for r in cand if garde(tete.coque(r[0]))]
    for v,_ in cand:
        ang=v.angle(B)
        if ang<trou:continue
        axe=v.cross(B).normalized();fin=1-arret/max(ang,arret*1.01);ep=.0016+.0052*rng.random();ph=6.28*rng.random();tors=.018*rng.normal();l=[]
        for k in range(10):
            t=k/9*fin;d=v.copy();d.rotate(Quaternion(axe,ang*t))
            d=(d+axe*(tors*sin(pi*k/9)+.004*sin(7*t+ph))).normalized()
            l.append(tete.coque(d,.0004+epais*(ep*min(1,k/2.2)*(1-.25*k/9)+.0035*sin(pi*min(1,t*1.1)))))
        if propre(l):L.append(l)
    coupe.ajoute('cheveux',L);L=[]
    for v,bord in cand:
        if bord>.005 or rng.random()>.5 or angle(np.array(tete.coque(v)))>1.35:continue
        axe=v.cross(B).normalized();vers=(B-v*v.dot(B)).normalized();lon=.010+.022*rng.random();ph=rng.normal()
        L.append([tete.coque((v+vers*lon/.1*(k/5)+axe*.03*ph*(k/5)**2).normalized(),.0004+.0022*sin(pi*k/6)) for k in range(6)])
    coupe.ajoute('duvet',[l for l in L if propre(l)])
def repere(axe):
    """Deux directions perpendiculaires à chaque point d'une ligne, sans torsion."""
    T=np.gradient(axe,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];U=np.zeros_like(T);u=np.array([1.,0,0])
    for i,t in enumerate(T):u=u-t*(u@t);u/=np.linalg.norm(u);U[i]=u
    return U,np.cross(T,U)
def lien(coupe,rng,axe,rayon,haut,ancre,n=420):
    """Mèche enroulée qui cache l'attache. axe : court segment suivi par le lien."""
    a=spline(axe,2);U,V=repere(a);L=[]
    for _ in range(n):
        h=rng.random();c=a[0]+(a[1]-a[0])*h;r=rayon*(1+.10*rng.random())*(1-.16*(2*h-1)**2);a0=6.283*rng.random();pas=haut*.35
        L.append([Vector(c+(U[0]*cos(x)+V[0]*sin(x))*r+(a[1]-a[0])/np.linalg.norm(a[1]-a[0])*pas*(k/9-.5)) for k in range(10) for x in [a0+2.0*k/9]])
    coupe.ajoute('cheveux',L,ancre,a)
def gerbe(rng,axe,n,rayon,profil,groupes=.35,desordre=.0025,coupe=.18,taille=.012):
    """Cheveux libres le long d'un axe : copies, longueurs inégales, mèches regroupées, désordre (outils de Blender), puis volume."""
    o=courbes([axe]);passe(o,'Duplicate',amount=n,radius=rayon,seed=int(rng.integers(1e6)))
    passe(o,'Trim',length_factor=1.,replace_length=False,random_offset=coupe,seed=int(rng.integers(1e6)))
    passe(o,'Clump',factor=groupes,shape=.35,tip_spread=.002,guide_distance=taille,existing_guide_map=False,seed=int(rng.integers(1e6)))
    a=resultat(o);k=a.shape[1];s=np.linalg.norm(np.diff(axe,axis=0),axis=1).sum()
    for l in a:                                       # resserre à l'attache, gonfle ensuite
        for i in range(k):
            j=np.argmin(((axe-l[i])**2).sum(1));l[i]=axe[j]+(l[i]-axe[j])*profil(j/(len(axe)-1))
    o=courbes(a);passe(o,'Frizz',distance=desordre,shape=.6,seed=int(rng.integers(1e6)));return resultat(o)
