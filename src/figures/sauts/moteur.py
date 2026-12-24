"""Mécanique commune des sauts. Les valeurs des gestes sont dans chaque module de saut.

Ce fichier ne contient pas de réglage propre à un saut. Une correction faite ici
s'applique à tous. Les tables sont lues dans T, la copie fusionnée que possède
chaque saut (tables de sa famille, puis champ « gestes » de sa fiche).
"""
from copy import deepcopy
from rig import *
from transitions import aof
from membres import *
from sauts import physique

# Repère interne du geste. Le bassin est replacé sur la trajectoire de chaque saut.
DEPART = (.021,.014,1.055)

def approche(T, t):
    v,r=T.get('elan',(3.86,10.6))
    s=t*v
    return V((r*(1-cos(s/r)),r*sin(s/r),0)), -degrees(s/r)

def sortie(T, t):
    v,r=T['courbe_sortie']
    s=(t-.52)*v
    return V((-.070-r*(1-cos(s/r)),1.89+r*sin(s/r),0)),degrees(s/r)

def geste(T, t):
    """Corps complet à partir des tables d'un saut. Le repère est replacé ensuite."""
    D={}
    def K(name):return series(t,*T[name])
    a,az=approche(T,t); b,bz=sortie(T,t)
    pitch,lean,delta,tw,neck,chin=K('corps')
    ang=delta+(az*(1-sm(-.20,0,t)) if t<0 else bz*sm(.52,.65,t))
    # Path of the pelvis relative to the blade, including edge lean and the catch.
    if t<0:
        u,v,h=K('bassin_appel')
        P=a+rot(z=az)@V((u,v,h))
    elif t<=.52:
        P=V((.021,.014+3.625*t,1.055-.043*t/.52+4.905*t*(.52-t)))
    else:
        u,v,h=K('bassin_reception')
        P=b+rot(z=bz)@V((u,v,h))
    hip=rot(z=ang)
    back=rot(pitch,lean,ang+tw)
    chest=P+back@V((0,0,.227))
    D['Bassin']=tr(P,hip)
    D['Buste']=tr(chest,back)
    D['Tête']=tr(P+back@V((0,-.013,.558)),back@rot(chin,0,neck))
    for s,tag in [(1,'.G'),(-1,'.D')]:
        A=P+hip@V((s*H,0,0))
        if s==1:
            edge,tilt,turn=K('lame_G')
            r=rot(tilt,edge,az+turn)
            tip=a+rot(z=az)@V((sin(radians(edge))*.145,.01+.13*sm(-.16,-.04,t),0))
            foot=tip+Z*floor(r)
            if t>-.075:
                f=sm(-.075,.012,t)
                x,y,z,p,yaw=K('patin_G')
                foot=blend(foot,P+hip@V((x,y,z)),f)
                r=rot(blend(tilt,p,f),edge*(1-f),blend(az+turn,ang+yaw,f))
        else:
            if t<=0:
                x,y,z,fp,ry=K('patin_D_appel')
                r=rot(fp,0,ry+az)
                anchored=V(T['pointe'])-r@V((0,-.195,-.117))
                foot=blend(P+rot(z=az)@V((x,y,z)),anchored,sm(-.225,-.16,t))
                if t<-.16 and (foot-A).length>.856:foot=A+(foot-A).normalized()*.856
            else:
                x,y,z,fp,edge,ry=K('patin_D')
                f=sm(.476,.52,t)
                r=rot(fp,edge,blend(ang+ry,720+bz-5*(1-sm(.52,.562,t)),f))
                foot=blend(P+hip@V((x,y,z)),b+rot(z=bz)@V((sin(radians(edge))*.145,0,0))+Z*floor(r),f)
        if foot.z<floor(r): foot.z=floor(r)
        pole=hip@V((.145*s,-1,0))
        if s==1:pole=rot(z=sm(.45,.65,t)*(1-sm(.75,1.15,t))*32)@pole
        J=ik(A,foot,pole,TH,SH)
        for part,u,v,l in [('Cuisse',A,J,TH),('Jambe',J,foot,SH)]:
            d=v-u
            D[part+tag]=tr(u,down(d,hip@X)@M.Diagonal(V((1,1,d.length/l))))
        D['Patin'+tag]=tr(foot,r)
        # Wrist trajectory defined in chest space. Higher hand crosses over the lower one.
        if s==1:
            x,y,z,po=K('main_G')
        else:
            x,y,z,po=K('main_D')
        A=P+back@V((s*SW,0,SZ))
        W=A+back@V((s*x,y,z))
        J=ik(A,W,back@V((s*(.22+po),.62,-1)),UA,FA)
        # Smooth forearm roll. Wrist extends through hand.
        U=down(J-A,back@(-Y),axis='Y')
        B=down(W-J,back@V((0,-.66,.75)),axis='Y')
        D['Bras'+tag]=tr(A,U)
        D['Avant-bras'+tag]=tr(J,B)
        handDir=((W-J).normalized()*.72+(W-A).normalized()*.28 - Z*.095).normalized()
        tight=sm(.01,.13,t)*(1-sm(.37,.5,t))
        handDir=(handDir*(1-tight)+back@V((-s*.96,.22,.035 if s>0 else .19))*tight).normalized()
        palm=back@V((0,-.27-.73*tight,1.-.86*tight))
        D['Main'+tag]=tr(W,down(handDir,palm,axis='Y'))
    return D

def rotation_ajoutee(u):
    # Integral of a trapezoidal angular velocity with eased ramps at both ends.
    # No extra speed at release or touchdown, exactly one extra revolution.
    r=.18
    if u>.5:return 360-rotation_ajoutee(1-u)
    x=clamp(u/r)
    return 360*(r*(x**3-.5*x**4)+max(0.,u-r))/(1-r)

def appel_pique_dehors(T, t):
    """Dehors arrière gauche et piqué droit."""
    d=complete(geste(T,t))
    if T['degagement'] and -.215<t<-.16:
        p=d['Patin.D'].translation
        r=d['Patin.D'].to_3x3()
        p.z=max(p.z,floor(r)+T['degagement']*sm(-.16,-.19,t))
        leg(d,-1,'.D',p,r)
    return d

def appel_pique_dedans(T, t):
    """Dedans arrière gauche et piqué droit."""
    lean,shift = T['dedans']
    # The left blade follows the opposite curvature from the Lutz. Retain the
    # right pick in world space even as the pelvis travels over it.
    base,az = arc(T['courbe_appel'],t)
    old,outer = approche(T,t)
    d = appel_pique_dehors(T,t)
    ref = rot(z=az-outer)
    inside = 1-sm(-.16,-.05,t)
    p = base+ref@(d['Bassin'].translation-old) - rot(z=az)@X*(shift*inside)
    hip = rot(z=aof(d['Bassin'])+(az-outer)*inside)
    d = transform(d,p,hip)
    R = d['Buste'].to_3x3()
    upper(d,R@rot(y=lean*inside),R.transposed()@d['Tête'].to_3x3())
    r = rot(0,-8-3*sm(-1,-.28,t),az)
    f = base+rot(z=az)@V((-.025,.01+.13*sm(-.16,-.04,t),floor(r)))
    u = sm(-.16,-.055,t)
    target = d['Patin.G']
    R = slerp(r,target,u)
    foot = f.lerp(target.translation,u)
    foot.z = floor(R)+max(0,target.translation.z-floor(target.to_3x3()))*u
    leg(d,1,'.G',foot,R)
    u = sm(-.255,-.16,t)
    target = d['Patin.D']
    R = rot(z=(outer-az)*u)@target.to_3x3()
    fixed = V(T['pointe'])-R@TIP
    f = target.translation.lerp(fixed,u)
    if t<-.16:
        free(d,-1,'.D',f,R,.016*(1-u))
    else:
        leg(d,-1,'.D',fixed,R)
    return d

def appel_carre(T, t):
    """Appel depuis la carre, sans piqué. Le sens et le pied viennent des tables."""
    def K(name):return series(t,*T[name])
    base,az = arc(T['courbe_appel'],t)
    if T['avant']:az-=180
    frame = rot(z=az)
    s = T['porteur']
    k = '.G' if s==1 else '.D'
    ankle = T['cheville']
    h,drop,pitch,roll = K('elan_bassin')
    yaw,wind,gaze = K('elan_torsion')
    x,y,z,fp,ry = K('elan_libre')
    hip = rot(z=az+yaw)
    back = rot(pitch,ankle*.74*(1-sm(-.22,0,t)),az+yaw+wind)
    bank = ankle*(1+.18*sm(-.95,-.35,t))*(1-sm(-.11,0,t))
    r = rot(roll,bank,az+yaw*sm(-.16,.016,t)*.86)
    f = base + frame@V((sin(radians(bank))*.145,0,floor(r)))
    # Place the supporting hip above the blade at full extension.
    press = sm(-.32,0,t)
    offset = T['decalage']
    p = (base + frame@V((offset,drop,h))).lerp(f-Z*floor(r)-hip@X*(s*H)+Z*h,press)
    if T['fermeture']:
        side,ahead = T['fermeture']
        # Close the back edge to the left. As the heel rises, compensate
        # for the sideways sweep of the toe underneath the supporting hip.
        close = X*(side*sm(-.148,0,t))
        p -= close
        f -= close + Y*(ahead*sm(-.043,0,t))
    d = transform(complete(geste(T,t)),p,hip)
    upper(d,back,rot(-pitch*.7,0,gaze))
    if 'elan_bras' in T:
        arms(d,*K('elan_bras'))
    leg(d,s,k,f,r)
    free(d,-s,'.G' if s==-1 else '.D',p+hip@V((x,y,z)),hip@rot(fp,0,ry))
    return d

def reception(T, t, point):
    """Dehors arrière droit. Le point est la verticale du bassin au contact."""
    return move(complete(geste(T,.52+t)),M.Translation(point-V((.021,1.899,0))))

def simple(T, d, pos, hip, u):
    S=T['simple']
    amount=sm(.02,.29,u)*(1-sm(.69,.985,u))
    mid=move(d,M.Identity(4))
    arms(mid,*S['bras'])
    leg(mid,1,'.G',pos+hip@V(S['jambe']),hip@rot(*S['pied']))
    blend_pose(d,mid,amount*S['dosage'])

def fusionner(gestes, ajustements):
    """Appliquer la fiche d'un saut sur une copie des tables de sa famille.

    Une liste remplace la table. Un objet {"temps": [valeurs]} ne change que les
    clés citées, et null retire une clé.
    """
    T=deepcopy(gestes)
    def tuples(v):return tuple(map(tuples,v)) if isinstance(v,list) else v
    for name,value in ajustements.items():
        if name not in T:raise ValueError('Geste inconnu : '+name+'. Choix : '+', '.join(T))
        old=T[name]
        if isinstance(value,dict) and isinstance(old,dict):
            unknown=set(value)-set(old)
            if unknown:raise ValueError(name+' : réglage inconnu '+', '.join(unknown))
            old.update({k:tuples(v) for k,v in value.items()})
            continue
        if isinstance(value,dict):
            if not (isinstance(old,tuple) and isinstance(old[0],tuple)):raise ValueError(name+' n\'est pas une table')
            rows={row[0]:row for row in old}
            for key,row in value.items():
                at=float(key)
                if row is None:
                    if at not in rows:raise ValueError(name+' : aucune clé à '+key+' s')
                    del rows[at]
                else:rows[at]=(at,*row)
            value=tuple(rows[k] for k in sorted(rows))
        value=tuples(value)
        if isinstance(old,tuple) and isinstance(old[0],tuple):
            if len(value)<2 or any(len(row)!=len(old[0]) for row in value):
                raise ValueError(name+' : '+str(len(old[0])-1)+' valeurs attendues par temps')
            times=[row[0] for row in value]
            if times!=sorted(set(times)):raise ValueError(name+' : temps en double ou en désordre')
        elif isinstance(old,tuple) and value is not None and len(value)!=len(old):raise ValueError(name+' : '+str(len(old))+' valeurs attendues')
        T[name]=value
    if dict((r[0],r[1:]) for r in T['bassin_reception']).get(.52)!=(.091,.009,1.012):
        raise ValueError('bassin_reception : la clé 0.52 est le point de contact, garder [0.091, 0.009, 1.012]')
    return T

class Saut:
    """Un saut autonome. Il possède sa copie des tables et ne lit aucun autre saut."""
    def __init__(self, fiche, gestes, appel, reception=reception, silhouette=None, vol=None, depart=None):
        self.id=fiche['id']
        self.tours,self.decollage,self.vol=fiche['tours'],fiche['appel'],fiche['vol']
        self.gestes=fusionner(gestes,fiche.get('gestes',{}))
        self.appel,self.reception,self.silhouette=appel,reception,silhouette
        self.suivi=vol if fiche.get('methode')=='geste' else None
        self.depart=self.gestes.get('depart',depart) if self.suivi else None
        # Le vol vise la pose de réception de ce saut, sans réglage en double.
        contact=self.reception(self.gestes,0,V((0,0,0)))['Bassin']
        self.hauteur,self.cap=round(contact.translation.z,6),round(aof(contact),4)
        self.sortie=fiche.get('sortie')
        # Retouches limitées au vol : l'appel et la réception gardent leurs poses.
        self.en_vol=fusionner(self.gestes,fiche.get('en_vol',{}))
        self.physique=physique.Vol(self,geste) if fiche.get('methode')=='physique' else None
    def chute(self):
        return round(self.depart[2]-self.hauteur,6)
    def __call__(self, t):
        if self.suivi:return self.relatif(t-self.decollage)
        return self.relatif(round(t-self.decollage,8))
    def relatif(self, x):
        """Pose à x secondes du dernier contact."""
        if self.physique:
            if x<=0:return self.appel(self.gestes,x)
            if x<self.vol:return self.physique(x)
            return self.apres(round(x-self.vol,8))
        return self.suivi(self,x) if self.suivi else self.parametrique(x)
    def apres(self, t):
        """Pose à t secondes de la réception."""
        d=self.reception(self.gestes,t,self.arrivee())
        # Tomber de plus haut demande de plier davantage.
        if self.physique:physique.amortir(d,t,.11*4.905*self.vol**2/4,self.sortie)
        return d
    def arrivee(self):
        p=V(self.depart) if self.suivi else self.appel(self.gestes,0)['Bassin'].translation
        return V((p.x,p.y+self.gestes['vitesse']*self.vol,0))
    def parametrique(self, x):
        T,flight=self.gestes,self.vol
        if x<=0:return self.appel(T,x)
        release=self.appel(T,0)
        p0=release['Bassin'].translation
        v=T['vitesse']
        finish=V((p0.x,p0.y+v*flight,0))
        if x>=flight:return self.reception(T,x-flight,finish)
        # Trajectoire balistique, en mètres.
        u=x/flight
        pos=p0+Y*(v*x)+Z*((self.hauteur-p0.z)*u+4.905*x*(flight-x))
        start=aof(release['Bassin'])
        # Un départ vers l'avant ajoute de lui-même le demi-tour de l'Axel.
        angle=360*self.tours+self.cap-start
        ramp=min(angle,flight*T['impulsion'])
        yaw=start+ramp*u+(angle-ramp)*rotation_ajoutee(u)/360
        hip=rot(z=yaw)
        d=transform(complete(geste(T,.52*u)),pos,hip)
        if self.silhouette:self.silhouette(T,d,pos,hip,u)
        elif self.tours==1:simple(T,d,pos,hip,u)
        if u<.32:blend_pose(d,release,1-sm(0,.32,u))
        if 'bottine' in T and u<.32:
            # Écarter la bottine libre avant de croiser les chevilles.
            side,across,up=T['bottine']
            open_out=sm(0,.16,u)*(1-sm(.16,.27,u))
            draw=sm(.02,.20,u)*(1-sm(.20,.32,u))
            for s,k in SIDES:
                m=d['Patin'+k]
                f=m.translation+hip@V((s*side*open_out,-s*across*draw,up*draw))
                leg(d,s,k,f,m.to_3x3())
        # Amener la lame de réception vers la glace en fin de vol.
        opening=T['ouverture']
        if u>opening:blend_pose(d,self.reception(T,0,finish),sm(opening,1,u))
        return d
