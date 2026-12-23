"""Tête réaliste tirée de GNM Head (Google, Apache 2.0), montée sur l'os de la tête.

blender -b --factory-startup --python-exit-code 1 -P outils/visage.py -- chemin/gnm_head.npz

Écrit vendor/gnm/visage.json (forme et curseurs) et vendor/gnm/identites.json (de quoi composer d'autres
visages), seuls fichiers dont le studio a besoin ensuite. Repère de sortie : os de la tête, en mètres,
visage vers -Y et Z vers le haut, comme les autres pièces du studio.
"""
import base64,gzip,json,sys
from math import *
from pathlib import Path
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
W=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(W/'src'/'models'))
from meches.repere import *
OREILLES=.018
IDENTITES=60                                     # composantes gardées : 98,7 % des différences entre visages
COU=-.092                                        # le cou s'arrête sous le col

def lire(source):
    d=np.load(source,allow_pickle=False)
    g=dict(zip(d['vertex_group_names'].tolist(),d['vertex_groups']))
    vire=lambda a:np.stack([a[...,0],-a[...,2],a[...,1]],-1)
    P=ECHELLE*(vire(d['template_vertex_positions'].astype(float))-np.array([0,-OREILLES,YEUX]))+np.array([0,0,HAUT])
    B=ECHELLE*vire(d['vertex_identity_basis'][:170].astype(float))
    m=d['mirror_indices']
    return P,B,g,d['triangles'],m

def symetrique(D,m):
    r=D[...,m,:]*np.array([-1,1,1]);return (D+r)/2

# Un réglage change une mesure du visage et laisse les autres en place. Le
# modèle statistique choisit la façon la plus courante de l'obtenir.
def reglages(P,B,g,m):
    def zone(nom,cible=None,rayon=.006):
        w=(g[nom]>.5).astype(float)
        if cible is not None:w=w*np.exp(-((P-np.array(cible))**2).sum(1)/(2*rayon**2))
        return w/w.sum()
    peau=g['skin_exterior']>.5
    def pres(x,y,z,r=.006):
        q=np.array([x,y,z]);i=np.where(peau)[0][((P[peau]-q)**2).sum(1).argmin()]
        w=peau*np.exp(-((P-P[i])**2).sum(1)/(2*r*r));return w/w.sum()
    nez=np.where(g['nose_region']>.5)[0];bout=P[nez[P[nez,1].argmin()]]
    aile=P[nez[np.argmax(P[nez,0]-3*np.abs(P[nez,2]-bout[2]))]]
    lev=np.where((g['upper_lip']>.5)|(g['lower_lip']>.5))[0];coin=P[lev[P[lev,0].argmax()]]
    milieu=lambda n,f:P[(i:=np.where((g[n]>.5)&(np.abs(P[:,0])<.004))[0])[f(P[i,2])]]
    haut,bas=milieu('upper_lip',np.argmax),milieu('lower_lip',np.argmin)
    ment=np.where(g['chin_region']>.5)[0];menton=P[ment[P[ment,2].argmin()]]
    oeil=zone('left_eye');zo=float(oeil@P[:,2]);xo=float(oeil@P[:,0])
    front=lambda x,z:pres(x,-.13,z)
    X,Y,Z=0,1,2
    c=lambda w,a:(w,a)
    # nom de réglage → liste (poids, axe, signe). Côté gauche seul : la base est symétrisée.
    T=pres(0,0,.3);A=pres(0,.2,.1);bn=pres(*bout);me=pres(*menton)
    M=[
     ('tete_largeur','Tête','Largeur',[(pres(.09,.01,.12),X,1)]),
     ('tete_hauteur','Tête','Hauteur du crâne',[(T,Z,1)]),
     ('tete_profondeur','Tête','Arrière du crâne',[(A,Y,1)]),
     ('front_relief','Tête','Front bombé',[(front(0,.125),Y,-1)]),
     ('tempes','Tête','Largeur des tempes',[(pres(.09,-.06,.10),X,1)]),
     ('arcades','Tête','Arcades',[(front(.022,zo+.021),Y,-1)]),
     ('pommettes','Joues et mâchoire','Pommettes',[(zone('left_zygomatic_region'),X,1)]),
     ('joues','Joues et mâchoire','Volume des joues',[(zone('left_cheek_region'),X,1),(zone('left_cheek_region'),Y,-.6)]),
     ('machoire','Joues et mâchoire','Largeur de la mâchoire',[(pres(.075,-.025,menton[2]+.03),X,1)]),
     ('menton_hauteur','Joues et mâchoire','Longueur du menton',[(me,Z,-1)]),
     ('menton_avance','Joues et mâchoire','Avancée du menton',[(pres(0,-.13,menton[2]+.013),Y,-1)]),
     ('menton_largeur','Joues et mâchoire','Largeur du menton',[(pres(.024,-.10,menton[2]+.01),X,1)]),
     ('yeux_ecart','Yeux','Écartement',[(oeil,X,1)]),
     ('yeux_hauteur','Yeux','Hauteur',[(oeil,Z,1)]),
     ('yeux_enfonces','Yeux','Enfoncement',[(oeil,Y,1)]),
     ('yeux_ouverture','Yeux','Ouverture',[(front(xo,zo+.0065),Z,1),(front(xo,zo-.0065),Z,-1)]),
     ('yeux_inclinaison','Yeux','Inclinaison',[(pres(xo+.015,-.1,zo,.003),Z,1),(pres(xo-.015,-.1,zo,.003),Z,-1)]),
     ('nez_avance','Nez','Avancée',[(bn,Y,-1)]),
     ('nez_longueur','Nez','Longueur',[(bn,Z,-1)]),
     ('nez_ailes','Nez','Largeur des narines',[(pres(*aile,.003),X,1)]),
     ('nez_arete','Nez','Bosse de l’arête',[(front(0,(zo+bout[2])/2+.004),Y,-1)]),
     ('nez_dos','Nez','Largeur de l’arête',[(pres(.010,-.115,(zo+bout[2])/2,.003),X,1)]),
     ('nez_racine','Nez','Racine',[(front(0,zo+.003),Y,-1)]),
     ('bouche_largeur','Bouche','Largeur',[(pres(*coin,.003),X,1)]),
     ('bouche_hauteur','Bouche','Hauteur',[(zone('upper_lip'),Z,1),(zone('lower_lip'),Z,1)]),
     ('levre_haute','Bouche','Lèvre du haut',[(pres(*haut,.002),Z,1),(zone('upper_lip',(0,haut[1],haut[2]-.008),.002),Z,-1)]),
     ('levre_basse','Bouche','Lèvre du bas',[(pres(*bas,.002),Z,-1),(zone('lower_lip',(0,bas[1],bas[2]+.008),.002),Z,1)]),
     ('bouche_avance','Bouche','Avancée',[(zone('upper_lip'),Y,-1),(zone('lower_lip'),Y,-1)]),
     ('oreilles','Oreilles et cou','Oreilles décollées',[(zone('ears',(.095,.02,zo),.015),X,1)]),
     ('cou','Oreilles et cou','Largeur du cou',[(pres(.07,.02,menton[2]-.035,.012),X,1)]),
    ]
    S=symetrique(B,m)
    J=np.array([[0]*170]*len(M),float)
    for i,(_,_,_,parts) in enumerate(M):
        for w,a,s in parts:J[i]+=s*np.tensordot(S[:,:,a],w,(1,0))
    ecart=np.sqrt((J**2).sum(1));N=J/ecart[:,None]
    R=N.T@np.linalg.inv(N@N.T+.04*np.eye(len(M)))
    liste,deltas=[],[]
    for i,(k,gr,nom,_) in enumerate(M):
        c=R[:,i];c=c/(N[i]@c)*2.3
        D=np.tensordot(c,S,1);deltas.append(D)
        autres=np.abs(N@c);autres[i]=0
        liste.append({'id':k,'groupe':gr,'nom':nom,'mm':round(float(1000*2.3*ecart[i]),1),'fuite':round(float(autres.max()/2.3),2)})
    return liste,np.array(deltas)

def lisser(w,tri,n,passes):
    a=np.concatenate([tri[:,0],tri[:,1],tri[:,2]]);b=np.concatenate([tri[:,1],tri[:,2],tri[:,0]])
    deg=np.bincount(a,minlength=n)+np.bincount(b,minlength=n)
    for _ in range(passes):w=.5*w+.5*(np.bincount(a,w[b],n)+np.bincount(b,w[a],n))/np.maximum(1,deg)
    return w

# Départ du personnage : traits plus fins que la moyenne des visages.
DEPART={'machoire':-.80,'menton_largeur':-.60,'joues':-.10,'cou':-.9,'arcades':-.70,'tete_largeur':-.15,'menton_hauteur':-.15,'levre_haute':.42,'levre_basse':.40,'nez_ailes':-.30,'nez_avance':-.12,'yeux_ouverture':.55,'pommettes':.12,'oreilles':-.45}

def cils(P,tri,g,rng):
    ext=(g['skin_exterior']>.5)|(g['eye_exteriors']>.5)
    pts=[Vector(p) for p in P]
    tout=BVHTree.FromPolygons(pts,tri[ext[tri].all(1)].tolist())
    peau=BVHTree.FromPolygons(pts,tri[(g['skin_exterior']>.5)[tri].all(1)].tolist())
    oeil=BVHTree.FromPolygons(pts,tri[(g['eye_exteriors']>.5)[tri].all(1)].tolist())
    zo=HAUT
    # Cils : le bord de paupière est l'endroit où le rayon passe de l'œil à la peau.
    L=[];bords=[]
    def touche(x,z):
        o=Vector((x,-.3,z));a=peau.ray_cast(o,Vector((0,1,0)));b=oeil.ray_cast(o,Vector((0,1,0)))
        return b[0] is not None and (a[0] is None or b[0].y<a[0].y)
    for s in (-1,1):
        for haut in (1,-1):
            pts_=[]
            for x in np.linspace(.012,.052,81):
                zs=[z for z in np.arange(zo-.013,zo+.013,.00025) if touche(s*x,z)]
                if len(zs)<3:continue
                z=max(zs) if haut>0 else min(zs)
                h=peau.ray_cast(Vector((s*x,-.3,z+haut*.0006)),Vector((0,1,0)))
                if h[0]:pts_.append((x,h[0]))
            xs=np.array([p[0] for p in pts_]);ys=np.array([list(p[1]) for p in pts_])
            ys=np.stack([np.convolve(np.pad(ys[:,i],3,'edge'),np.ones(7)/7,'valid') for i in range(3)],1)
            bords.append(ys)
            for j in range(105 if haut>0 else 34):
                t=(j+rng.random())/(105 if haut>0 else 34);x=xs[0]+(xs[-1]-xs[0])*(.06+.93*t)
                p=Vector([np.interp(x,xs,ys[:,i]) for i in range(3)])
                lon=(.0052+.0030*t if haut>0 else .0026+.0008*t)*(.60+.5*rng.random())*min(1,.45+4*t)
                ev=(t-.38)*1.15+.10*rng.normal()+.16*sin(j*1.9);l=[]
                for k in range(6):
                    q=k/5
                    # Départ vers l'avant, puis courbe vers le haut ou le bas.
                    l.append(p+Vector((s*ev*lon*q,-lon*(q*.80-.22*q*q)+.0003,haut*lon*(.10*q+(.62 if haut>0 else .45)*q*q))))
                L.append(l)
    return {'cils':(L,.00010)},tout

def construire(source):
    rng=np.random.default_rng(11)
    P,B,g,tri,m=lire(source)
    liste,D=reglages(P,B,g,m);P=symetrique(P[None],m)[0]
    ecart=sum(D[i]*DEPART.get(r['id'],0) for i,r in enumerate(liste));P=P+ecart
    # Première composante : retour du personnage de départ au visage moyen. Les suivantes s'ajoutent à ce visage moyen.
    E=np.concatenate([-ecart[None],symetrique(B[:IDENTITES],m)])
    # Le cou s'affine pour entrer dans le col.
    bas=1-sm(-.090,-.018,P[:,2]);axe_=.022
    P[:,0]*=1-.20*bas;P[:,1]=axe_+(P[:,1]-axe_)*(1-.30*bas)+.010*bas;D=D*(1-.85*bas)[None,:,None];E=E*(1-.85*bas)[None,:,None]
    # Près du col, le cou ne suit presque plus les réglages : il le traverserait.
    col=(1-.92*(1-sm(-.066,-.014,P[:,2]))*sm(-.078,-.050,P[:,1]))[None,:,None];D=D*col;E=E*col
    print('Fuites entre réglages',max((r['fuite'],r['id']) for r in liste),'·',[(r['id'],r['mm']) for r in liste])
    brins,bvh=cils(P,tri,g,rng)
    n=len(P)
    garde=((g['skin']>.5)|(g['eye_exteriors']>.5))&(P[:,2]>COU)
    T=tri[garde[tri].all(1)]
    util=np.unique(T);nouveau=-np.ones(n,int);nouveau[util]=np.arange(len(util));T=nouveau[T]
    p=P[util];z=lambda k:g[k][util]
    oeil=z('eye_exteriors')>.5
    # Normales puis occlusion ambiante par lancer de rayons.
    N=np.zeros_like(p);f=np.cross(p[T[:,1]]-p[T[:,0]],p[T[:,2]]-p[T[:,0]])
    for k in range(3):np.add.at(N,T[:,k],f)
    N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
    dirs=rng.normal(size=(72,3));dirs/=np.linalg.norm(dirs,axis=1)[:,None]
    ao=np.zeros(len(p))
    for i in range(len(p)):
        o=Vector(p[i]+N[i]*.0006);s=t=0.
        for d in dirs:
            c=float(d@N[i])
            if c<0:d=-d;c=-c
            t+=c
            h=bvh.ray_cast(o,Vector(d),.09)
            if h[0] is None:s+=c
            else:s+=c*min(1,h[3]/.09)**1.3*.6
        ao[i]=s/t
    ao=lisser(ao,T,len(p),1)
    x,y,h=p[:,0],p[:,1],p[:,2]
    G=lambda cx,cy,cz,r:np.exp(-(((np.abs(x)-cx)**2+(y-cy)**2+(h-cz)**2)/r**2))
    bout=p[np.argmin(np.where(z('nose_region')>.5,y,9))]
    levres=lisser(np.maximum(z('upper_lip'),z('lower_lip')),T,len(p),1)
    rouge=np.clip(.9*G(.040,-.085,bout[2]+.004,.022)+.95*G(0,bout[1],bout[2],.016)+.55*G(.014,-.105,bout[2]-.004,.009)+.35*G(0,-.10,-.028,.016)+.75*lisser(z('ears'),T,len(p),2)+.25*G(0,-.09,.125,.03),0,1)
    cerne=np.clip(G(.030,-.092,HAUT-.017,.013)+.55*G(.030,-.092,HAUT+.012,.011),0,1)
    phi=angle(p);cuir=sm(-.004,.007,h-ligne(phi))*(1-lisser(z('ears'),T,len(p),1).clip(0,1))
    barbe=sm(.012,-.01,h-(bout[2]-.012)-.35*np.maximum(0,np.abs(x)-.02))*sm(-.065,-.045,h)*sm(.02,-.02,y)*(1-levres)
    interieur=1-z('skin_exterior');interieur[oeil]=0
    poids=sm(-.092,-.032,h)
    # Repère de chaque œil : centre et rayon de la sphère, iris face au regard.
    loc=np.zeros((len(p),3));yeux=[]
    for s,nom in ((1,'left_eye'),(-1,'right_eye')):
        k=oeil&(z(nom)>.5);q=p[k];dos=q[:,1]>np.quantile(q[:,1],.35)
        A=np.c_[2*q[dos],np.ones(dos.sum())];sol=np.linalg.lstsq(A,(q[dos]**2).sum(1),rcond=None)[0]
        c=sol[:3];r=sqrt(sol[3]+c@c);ir=P[(g['irises']>.5)&(g[nom]>.5)];ic=ir.mean(0)
        a=ic-c;a/=np.linalg.norm(a);u=np.cross([0,0,1],a);u/=np.linalg.norm(u);v=np.cross(a,u)
        d=q-c;loc[k]=np.stack([d@u,d@v,d@a],1)/r
        yeux.append({'centre':c.round(5).tolist(),'rayon':round(r,5),'iris':round(float(np.linalg.norm(ir-ic,axis=1).max()/r),3),'fond':round(float((ic-c)@a/r),3)})
    print('Yeux',yeux)
    M=np.stack([ao,levres,rouge,cerne,cuir,poids,barbe,interieur],1);M[oeil,1:4]=loc[oeil];M[oeil,7]=2
    d=np.round(D[:,util]*1e6/2).astype(int);assert np.abs(d).max()<32767   # pas de 2 µm
    e=np.round(E[:,util]*1e6/4).astype(int);assert np.abs(e).max()<32767   # pas de 4 µm
    parts=[p.astype('<f4').tobytes(),M.astype('<f4').tobytes(),T.astype('<u4').tobytes()]
    desc=[];ancres=[]
    from mathutils.kdtree import KDTree
    kd=KDTree(len(p));[kd.insert(Vector(q),i) for i,q in enumerate(p) if not oeil[i] and interieur[i]<.5];kd.balance()
    pts=[];anc=[]
    for nom,(L,larg) in brins.items():
        desc.append({'nom':nom,'n':len(L),'k':len(L[0]),'largeur':larg})
        for l in L:
            pts.append(np.array([list(v) for v in l]))
            anc.extend(kd.find(v)[1] for v in [l[0]]*len(l))
    q=np.round(np.concatenate(pts)*1e5).astype('<i2')
    ent=[d.astype('<i2').tobytes(),q.tobytes(),np.array(anc,'<u2').tobytes()]
    corps=b''.join(parts)+b''.join(ent);corps+=b'\0'*(-len(corps)%4)
    sig=json.loads((W/'generated/common/rig.json').read_text(encoding='utf8'))['signature']
    out={'signature':sig,'source':'GNM Head 4.0, Google, Apache 2.0, modifié','n':len(p),'t':len(T),'mots':len(corps)//4,'reglages':liste,'brins':desc,'yeux':yeux,
         'oreilles':np.nonzero(z('ears')>.5)[0].tolist(),'data':base64.b64encode(gzip.compress(corps,9,mtime=0)).decode()}
    f_=W/'vendor/gnm/visage.json';f_.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    # Milieu des deux paupières gauches : le lecteur garde les yeux assez ouverts.
    xo=yeux[0]['centre'][0];zo=yeux[0]['centre'][2];q=(interieur<.5)&~oeil&(np.abs(x-xo)<.004)&(y<-.07)
    bord=lambda s:int(np.where(q&(s*(h-zo)>0)&(np.abs(h-zo)<.012),np.abs(h-zo),9).argmin())
    lids=[bord(1),bord(-1)];print('Paupières',lids,p[lids].round(4).tolist())
    f2=W/'vendor/gnm/identites.json';c=e.astype('<i2').tobytes();c+=b'\0'*(-len(c)%4)
    f2.write_text(json.dumps({'signature':sig,'source':out['source'],'n':len(p),'k':len(e),'pas':4e-6,'paupieres':lids,'mots':len(c)//4,'data':base64.b64encode(gzip.compress(c,9,mtime=0)).decode()},separators=(',',':'),ensure_ascii=False),encoding='utf8')
    print('Identités',len(e),f2.stat().st_size//1024,'Ko')
    print('Visage',len(p),'sommets',len(T),'triangles',{b['nom']:b['n'] for b in desc},f_.stat().st_size//1024,'Ko')

if __name__=='__main__':construire(sys.argv[sys.argv.index('--')+1])
