"""Barbe complète, découpée en zones. Blender plante les poils sur la peau.

Le lecteur choisit ensuite les poils à montrer. Chaque poil porte trois octets :
zone, rang de remplissage (les petits rangs apparaissent en premier) et distance
à la ligne de joue, en dixièmes de millimètre autour de 128.
"""
from .atelier import *

def surface(tete,densite):
    """Peau du visage en objet Blender, avec un dépliage simple : une case par triangle."""
    t=tete.t[tete.peau[tete.t].all(1)];n=len(t);cote=ceil(sqrt(n));m=bpy.data.meshes.new('Peau');m.from_pydata(tete.p.tolist(),[],t.tolist())
    i=np.arange(n);base=np.stack([i%cote,i//cote],1)[:,None]+np.array([(.1,.1),(.9,.1),(.1,.9)])[None];uv=base/cote
    m.uv_layers.new(name='UVMap').data.foreach_set('uv',uv.astype('f4').ravel())
    m.attributes.new('densite','FLOAT','POINT').data.foreach_set('value',densite.astype('f4'))
    o=bpy.data.objects.new('Peau',m);bpy.context.scene.collection.objects.link(o);return o,t,uv
def planter(tete,rng,densite,sens,longueur,parcm2,k=6,largeur=.00010):
    """sens(p) : direction de pousse. longueur(p) : en mètres. parcm2 : poils par cm² là où la densité vaut 1."""
    o,_,_=surface(tete,densite);vide=courbes([[(0,0,0),(0,0,.001)]])
    passe(vide,'Generate',surface=o,hair_length=.004,control_points=2,density=parcm2*1e4,density_mask='@densite',seed=4)
    m=vide.modifiers['Generate'];i=next(s.identifier for s in m.node_group.interface.items_tree if s.item_type=='SOCKET' and s.name=='Surface UV Map');m[i+'_use_attribute']=True;m[i+'_attribute_name']='UVMap'
    pieds=resultat(vide)[:,0];bpy.data.objects.remove(o);L=[]
    for r in pieds:
        h=tete.surface.find_nearest(Vector(r));p=np.array(h[0]);n=np.array(h[1]);d=sens(p)+.16*rng.normal(size=3);d=d-n*(d@n);d/=np.linalg.norm(d)+1e-9
        lon=longueur(p)*(.70+.6*rng.random());leve=.30+.25*rng.random();l=[]
        for j in range(k):
            s=j/(k-1);l.append(p+lon*(d*s+n*leve*s*(1-.55*s)))
        L.append(l)
    g=courbes(L);passe(g,'Frizz',distance=.0007,shape=.5,seed=6);L=resultat(g)
    # Aucun poil sous la peau : il glisse au-dessus, de plus en plus haut vers la pointe.
    for l in L:
        for j in range(k):
            q=Vector(l[j]);h=tete.surface.find_nearest(q);e=(q-h[0]).dot(h[1]);mini=.0001+.0011*j/(k-1)
            if e<mini:l[j]=np.array(q+h[1]*(mini-e))
    return L

ZONES=('moustache','menton','joues','pattes','cou')
def ligne_joue(a,y):return np.interp(a,[0,.013,.021,.030,.040,.050,.060,.070],[.046,.046,.036,.022,.006,.002,.010,.030])+.040*sm(-.050,-.015,y)
def machoire(y):return np.interp(y,[-.100,-.060,-.020,.010],[-.021,-.013,.006,.016])
def build(tete,rng):
    x,y,h=tete.p.T;a=np.abs(x);levres=np.where(tete.peau,tete.m[:,1],0);v=tete.p[levres>.5];coin=float(v[np.abs(v[:,0])>.020][:,2].mean())
    # Zone de plantation : large, jusqu'à la ligne de joue la plus haute.
    haut=ligne_joue(a,y);bas=np.interp(y,[-.090,-.045,-.010],[-.056,-.048,-.022])
    m=tete.peau*(1-1.6*levres).clip(0,1)*sm(.016,.011,h-haut)*sm(-.004,.005,h-bas)*sm(.004,-.010,y)*~tete.oreille
    m=m*np.where((a<.020)&(h>coin),sm(.0375,.0335,h),1)*(1-sm(.068,.078,h))              # rien dans les narines ni au-dessus de l'oreille
    def sens(p):
        s=1. if p[0]>0 else -1.;b=abs(p[0])
        if p[2]>coin-.002 and b<.034:return np.array([s*min(1,b/.010)*.95,0,-.70])
        return np.array([s*.10,.12 if b>.045 else -.25,-1.])
    def longueur(p):
        if p[2]>coin-.002 and abs(p[0])<.030:return .0062
        return .0060+.0050*float(sm(.010,-.025,p[2]))*float(sm(.060,.025,abs(p[0])))
    L=planter(tete,rng,m,sens,longueur,88);r=L[:,0];b=np.abs(r[:,0]);yy,z=r[:,1],r[:,2]
    zone=np.full(len(L),2)
    zone[(b>.054)&(yy>-.040)&(z>.008)]=3
    zone[(b<.0275+.10*np.maximum(0,coin-z-.010))&(z<=coin)&(yy<-.055)]=1
    zone[(b<.036)&(z>coin-.003)&(yy<-.075)]=0
    zone[z<machoire(yy)-.001]=4
    # Remplissage : mélange de hasard et de taches douces, pour des trous naturels. Joues d'abord clairsemées.
    k=rng.normal(size=(14,3));k*=(2*pi/rng.uniform(.009,.026,14))[:,None]/np.linalg.norm(k,axis=1)[:,None];tache=np.sin(r@k.T+rng.uniform(0,6.28,14)).sum(1)
    note=.55*rng.random(len(L))+.45*(tache.argsort().argsort()/len(L))+np.array([0,-.06,.16,.04,.10])[zone]
    rang=np.empty(len(L));
    for q in range(5):
        i=np.nonzero(zone==q)[0];rang[i]=note[i]
    rang=np.clip((rang-rang.min())/(np.quantile(rang,.995)-rang.min()),0,1)
    bord=np.where(zone>=2,(ligne_joue(b,yy)-z)*1e4,127);bord=np.where(zone==4,127,bord)
    c=Coupe(.00010).ajoute('barbe',L,'racine');c.poils=np.stack([zone,np.round(255*rang),np.clip(np.round(bord),-127,127)+128],1).astype('u1');return c
