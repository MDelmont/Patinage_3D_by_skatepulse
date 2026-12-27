"""Vol et amorti calculés par la physique, communs à tous les sauts.

Les tables donnent la forme du corps. Le centre de masse suit une parabole et l'élan de
rotation reste constant : serrer les bras accélère, les ouvrir ralentit.
"""
from rig import *
from membres import SIDES, arms, blend_pose, complete, leg, move, transform, upper
from transitions import aof

PAS = .0025                      # intervalle de calcul, s
DEBUT, FIN = .16, .15            # fermeture et ouverture, à leur vitesse réelle, s
BRAS = .17                       # durée de fermeture des bras, s
SERRE = .388                     # dernier temps des tables où le corps est serré
POUSSEE, FREIN = .045, .055      # fin de poussée de la pointe, puis frein de la lame, s
SUITE = .035                     # durée pendant laquelle le geste d'appel se prolonge, s
DETENTE = .014                   # la jambe qui a poussé finit de se tendre en l'air, s
ELANCE, REJOINT = .34, .46       # le poids du corps rejoint le vol, puis la lame, s
ETALE = .06                     # descente du bassin répartie autour d’une jambe tendue, s
IMPULSION, AMORTI = .24, .34    # durée de la poussée vers le haut, puis de l'amorti, s
OUVERTURE_LIBRE = 10             # genou libre tourné vers l'extérieur à la réception, degrés
AXE = 3.5                        # inclinaison du corps en vol, degrés

# Masses relatives. Les volumes larges sont coupés en deux points écartés,
# sinon leur rotation propre ne compterait pas.
def masses(d):
    out=[]
    def point(m,p):out.append((m,p))
    p,h=d['Bassin'].translation,d['Bassin'].to_3x3()
    q,b=d['Buste'].translation,d['Buste'].to_3x3()
    for s in (1,-1):
        point(.071,p+h@V((s*.105,.01,.02)))
        point(.162,q+b@V((s*.115,.0,.12)))
        point(.040,d['Tête'].translation+d['Tête'].to_3x3()@V((s*.065,0,.1)))
    for s,k in SIDES:
        for m,a,z in ((.1,'Cuisse','Jambe'),(.045,'Jambe','Patin'),(.027,'Bras','Avant-bras'),(.016,'Avant-bras','Main')):
            point(m,d[a+k].translation.lerp(d[z+k].translation,.45))
        point(.034,d['Patin'+k].translation+d['Patin'+k].to_3x3()@V((0,-.05,-.08)))
        point(.007,d['Main'+k].translation+d['Main'+k].to_3x3()@V((0,0,-.07)))
    return out

def centre(points):
    total=sum(m for m,_ in points)
    return sum((p*m for m,p in points),V((0,0,0)))/total

def ouvrir(T, d):
    """Silhouette plus ouverte des simples."""
    S=T['simple']
    mid=move(d,M.Identity(4))
    arms(mid,*S['bras'])
    leg(mid,1,'.G',V(S['jambe']),rot(*S['pied']))
    blend_pose(d,mid,S['dosage'])

class Elan:
    """Pose du dernier contact, prolongée par sa vitesse.

    Le mouvement de l'appel continue un instant dans l'air au lieu de se figer.
    """
    def __init__(self, avant, pose, h):
        zero=lambda d:transform(d,V((0,0,0)),M.Identity(3))
        a,self.pose=zero(avant),zero(pose)
        self.libres=[k for _,k in SIDES if pose['Patin'+k].translation.z-floor(pose['Patin'+k].to_3x3())>.01]
        self.tour={};self.pas={}
        for k,m in self.pose.items():
            q=m.to_quaternion()@a[k].to_quaternion().inverted()
            if q.w<0:q.negate()
            axe,angle=q.to_axis_angle()
            self.tour[k]=(axe,degrees(angle)/h)
            self.pas[k]=(m.translation-a[k].translation)/h
    def __call__(self, x):
        t=SUITE*(1-exp(-x/SUITE))
        d=dict(self.pose)
        for k,m in self.pose.items():
            axe,v=self.tour[k]
            d[k]=tr(m.translation,M.Rotation(radians(v*t),3,axe)@m.to_3x3())
        for s,k in SIDES:
            A=X*(s*H);m=self.pose['Patin'+k]
            # Le pied qui vient de pousser quitte la glace en finissant de se tendre.
            if k in self.libres:f=m.translation+self.pas['Patin'+k]*t
            else:
                long=(m.translation-A).length;place=max(.004,.858-long)
                pousse=max(0,-self.pas['Patin'+k].z)*DETENTE*(1-exp(-x/DETENTE))
                f=m.translation-Z*(place*(1-exp(-pousse/place)))
            if (f-A).length>.858:f=A+(f-A).normalized()*max(.858,(m.translation-A).length)
            leg(d,s,k,f,d['Patin'+k].to_3x3(),self.pose['Jambe'+k].translation-A)
        return d

class Vol:
    """Le vol d'un saut. `geste` est la fonction des tables, x est en secondes."""
    def __init__(self, saut, geste):
        self.saut,self.geste,self.T,self.duree=saut,geste,saut.en_vol,saut.vol
        self.depart=saut.appel(saut.gestes,0)
        self.suite=Elan(saut.appel(saut.gestes,-.01),self.depart,.01)
        self.arrivee=saut.reception(saut.gestes,0,saut.arrivee())
        self.jambes=self.T.get('jambes',.10)
        self.axe=AXE*clamp((self.duree-.35)/.2)
        n=self.n=round(self.duree/PAS)
        L=[masses(self.locale(i*PAS)) for i in range(n+1)]
        self.centres=[centre(p) for p in L]
        rayons=[[(m,p-c) for m,p in q] for q,c in zip(L,self.centres)]
        inertie=[sum(m*(r.x*r.x+r.y*r.y) for m,r in q) for q in rayons]
        propre=[]
        for i in range(n+1):
            a,b=max(0,i-1),min(n,i+1)
            propre.append(sum(m*(r.x*(v.y-u.y)-r.y*(v.x-u.x)) for (m,r),(_,u),(_,v) in zip(rayons[i],rayons[a],rayons[b]))/((b-a)*PAS))
        # Cap voulu à la réception, puis l'élan qui y mène exactement.
        self.cap=aof(self.depart['Bassin'])
        tours=360*saut.tours+saut.cap-self.cap
        avant=self.vitesse(lambda x:saut.appel(saut.gestes,x),0,-1)
        apres=self.vitesse(lambda x:saut.reception(saut.gestes,x,V((0,0,0))),0,1)
        # Aux deux contacts, la glace peut encore pousser ou freiner.
        w=[sm(-.010,POUSSEE,i*PAS)*(1-sm(self.duree-FREIN,self.duree+.012,i*PAS)) for i in range(n+1)]
        bord=[avant if i<n/2 else apres for i in range(n+1)]
        fixe=[w[i]*-propre[i]/inertie[i]+(1-w[i])*radians(bord[i]) for i in range(n+1)]
        libre=[w[i]/inertie[i] for i in range(n+1)]
        def somme(l):return sum((a+b)*.5*PAS for a,b in zip(l,l[1:]))
        self.elan=(radians(tours)-somme(fixe))/somme(libre)
        self.omega=[a+self.elan*b for a,b in zip(fixe,libre)]
        self.angles=[0.]
        for a,b in zip(self.omega,self.omega[1:]):self.angles.append(self.angles[-1]+degrees((a+b)*.5*PAS))
        self.c0=centre(masses(self.depart));self.c1=centre(masses(self.arrivee))
    @staticmethod
    def vitesse(f, x, sens):
        d=aof(f(x+sens*.004)['Bassin'])-aof(f(x)['Bassin'])
        return ((d+180)%360-180)*sens/.004
    def temps(self, x):
        """Temps des tables. Seul le milieu du vol, déjà serré, est étiré."""
        if x<=DEBUT:return x
        return blend(DEBUT,SERRE,clamp((x-DEBUT)/(self.duree-DEBUT-FIN*.6)))
    def forme(self, x):
        """Silhouette voulue en l'air, bassin à l'origine et tourné vers -Y."""
        d=transform(complete(self.geste(self.T,self.temps(x))),V((0,0,0)),M.Identity(3))
        if self.saut.silhouette:self.saut.silhouette(self.T,d)
        elif self.saut.tours==1:ouvrir(self.T,d)
        return d
    def locale(self, x):
        """Forme du corps, bassin à l'origine et tourné vers -Y."""
        d=self.forme(x)
        if x<self.jambes:blend_pose(d,self.suite(x),1-sm(0,self.jambes,x))
        if x<BRAS:
            # Serrer les bras par les articulations. Suivre le trajet des mains
            # ferait vriller l'avant-bras quand il passe devant l'épaule.
            e=blend_pose(self.forme(BRAS),self.suite(x),1-sm(0,BRAS,x))
            pont=d['Buste']@e['Buste'].inverted()
            for k in ('Bras.G','Avant-bras.G','Main.G','Bras.D','Avant-bras.D','Main.D'):d[k]=pont@e[k]
        if 'bottine' in self.T:
            # Écarter la bottine libre avant de croiser les chevilles.
            side,across,up=self.T['bottine']
            loin=sm(0,.09,x)*(1-sm(.09,.16,x))
            croise=sm(.01,.12,x)*(1-sm(.12,.19,x))
            if loin or croise:
                for s,k in SIDES:
                    m=d['Patin'+k]
                    leg(d,s,k,m.translation+V((s*side*loin,-s*across*croise,up*croise)),m.to_3x3())
        # S’ouvrir vers la réception, sans à-coup au contact.
        u=clamp((x-self.duree+FIN)/FIN)
        if u:blend_pose(d,self.arrivee,u*u*(3-2*u))
        return d
    def __call__(self, x):
        i=min(self.n-1,int(x/PAS));f=x/PAS-i
        cap=rot(z=self.cap+blend(self.angles[i],self.angles[i+1],f))
        c=self.centres[i].lerp(self.centres[i+1],f)
        u=x/self.duree
        C=self.c0.lerp(self.c1,u)+Z*(4.905*x*(self.duree-x))
        d=transform(self.locale(x),C-cap@c,cap)
        penche=self.axe*sm(.02,.2,x)*(1-sm(self.duree-.16,self.duree-.01,x))
        if penche:
            r=rot(y=-penche)
            d=move(d,tr(C-r@C,r))
        return d

def clamp_i(i, n):return max(0,min(n,i))

def deplacer(d, pas, tendue=.8605):
    """Déplacer le corps de pas. Un patin posé reste où il est, un patin levé suit."""
    e=move(d,M.Translation(pas))
    pieds=[]
    for s,k in SIDES:
        m=d['Patin'+k];hanche=d['Cuisse'+k].translation
        leve=m.translation.z-floor(m.to_3x3())
        F=m.translation+pas*sm(0,.09,leve)
        # Un pied libre qui descend avec le corps reste au-dessus de la glace.
        marge,bas=max(0,leve-.012),m.translation.z-F.z
        if bas>0:F.z=m.translation.z-(marge*(1-exp(-bas/marge)) if marge>1e-6 else 0)
        pieds.append((s,k,F,m.to_3x3(),d['Jambe'+k].translation-hanche))
        # Une jambe ne s'étire pas : le bassin descend si elle est trop loin.
        A=e['Cuisse'+k].translation
        long=max(tendue,(hanche-m.translation).length)
        haut=sqrt(max(0,long**2-(A.x-F.x)**2-(A.y-F.y)**2))
        if A.z-F.z>haut:e=move(e,M.Translation(Z*(F.z+haut-A.z)))
    for pied in pieds:leg(e,*pied)
    return e

class Appui:
    """Le poids du corps passe de la glisse au vol, et du vol à la glisse, d'un seul mouvement.

    Les tables donnent la forme. Seules, elles faisaient avancer puis reculer le
    poids du corps de plus de 1 m/s autour des contacts : le corps tremblait.
    La correction est nulle aux deux bouts de l'intervalle de `debut` à `fin`.

    En hauteur, les tables sont gardées, mais la vitesse au contact devient celle du
    vol. Un quadruple plie et pousse donc plus qu'un simple, et s'amortit plus bas.
    """
    GRILLE = .005
    def __init__(self, pose, debut, fin, avant=None, apres=None):
        h=self.GRILLE;self.debut=debut;T=fin-debut;n=self.n=round(T/h)
        c=lambda t:centre(masses(pose(t)))
        a,b=c(debut),c(fin)
        # Vitesse du poids du corps aux deux bouts : celle du vol, ou celle des tables.
        v0=avant or (c(debut+h)-c(debut-h))/(2*h)
        v1=apres or (c(fin+h)-c(fin-h))/(2*h)
        e=.0025
        def haut(t):
            if apres:
                x=t-fin
                return manque*x*(1+x/IMPULSION)**2 if x>-IMPULSION else 0
            x=t-debut
            return manque*x*(1-x/AMORTI)**2 if x<AMORTI else 0
        manque=apres.z-(b-c(fin-e)).z/e if apres else avant.z-(c(debut+e)-a).z/e
        poses=[pose(debut+i*h) for i in range(n+1)];buts=[]
        for i in range(n+1):
            u=i/n
            buts.append(a+(b-a)*(10*u**3-15*u**4+6*u**5)+v0*(T*(u-6*u**3+8*u**4-3*u**5))+v1*(T*(-4*u**3+7*u**4-3*u**5)))
            buts[-1].z=centre(masses(poses[i])).z+haut(debut+i*h)
        def suivre(bas, monter=False):
            pas=[V((0,0,z)) for z in bas]
            for i in range(1,n):
                for _ in range(5):
                    g=centre(masses(deplacer(poses[i],pas[i])))
                    pas[i]+=V((buts[i].x-g.x,buts[i].y-g.y,buts[i].z-g.z if monter else 0))
            return pas
        # Au plus près du contact, une jambe déjà tendue ne peut pas monter plus.
        self.pas=suivre([0]*(n+1),True)
        z=[q.z for q in self.pas]
        # Une jambe presque tendue fait descendre le bassin. L'étaler évite que le genou claque.
        bas=[deplacer(d,q,.852)['Bassin'].translation.z-d['Bassin'].translation.z-q.z for d,q in zip(poses,self.pas)]
        if min(bas)<-.0005:
            r=round(ETALE/h)
            creux=[min(bas[max(0,i-r):i+r+1]) for i in range(n+1)]
            w=[(1-(k/(r+1))**2)**2 for k in range(-r,r+1)]
            doux=[sum(a*creux[clamp_i(i+k,n)] for a,k in zip(w,range(-r,r+1)))/sum(w) for i in range(n+1)]
            self.pas=suivre([z[i]+q*sm(0,.10,i*h)*(1-sm(T-.10,T,i*h)) for i,q in enumerate(doux)])
    def __call__(self, d, t):
        x=(t-self.debut)/self.GRILLE
        if x<=0 or x>=self.n:return d
        i=int(x)
        return complete(deplacer(d,self.pas[i].lerp(self.pas[min(self.n,i+1)],x-i)))

def amortir(d, t, effort, sortie):
    """Amorti et sortie selon l'effort, sans toucher aux poses de raccord.

    t part de la réception. Rien ne change avant 0,09 s ni à la fin de la sortie.
    """
    if t<=.09 or t>=sortie-.02:return d
    hip=d['Bassin'].to_3x3()
    p=d['Bassin'].translation
    # Plier plus après un saut haut, puis remonter.
    creux=effort*sm(.09,.24,t)*(1-sm(.30,.85,t))
    # Porter la sortie : grandir, allonger la jambe libre, ouvrir les bras.
    tenue=sm(.22,.75,t)*(1-sm(sortie-.75,sortie-.04,t))
    appui=d['Patin.D'].copy()
    libre=d['Patin.G'].copy()
    pli=d['Jambe.D'].translation-d['Cuisse.D'].translation
    q=p-Z*creux+hip@V((0,-.25*creux,0))+Z*(.022*tenue)
    d.update(move(d,tr(q-p,M.Identity(3))))
    back=d['Buste'].to_3x3()
    neck=back.transposed()@d['Tête'].to_3x3()
    penche=rot(x=110*creux-5*tenue)
    upper(d,hip@penche@hip.transposed()@back,rot(x=-(110*creux-5*tenue)*.6)@neck)
    leg(d,-1,'.D',appui.translation,appui.to_3x3(),pli)
    A=q+hip@X*H
    F=libre.translation+(q-p)*.5
    haut=q+hip@V((.15,.79,-.315))
    F=F.lerp(haut,tenue)
    R=libre.to_3x3()
    if (F-A).length>.8585:F=A+(F-A).normalized()*.8585
    F.z=max(F.z,floor(R)+.018)
    # Même plan de genou que les tables.
    pole=rot(z=sm(-.07,.13,t)*(1-sm(.23,.63,t))*OUVERTURE_LIBRE)@hip@V((.145,-1,0))
    leg(d,1,'.G',F,R,pole)
    if tenue:
        back=d['Buste'].to_3x3()
        for s,k,cible in ((1,'.G',V((.485,-.15,.035))),(-1,'.D',V((.50,-.02,-.005)))):
            start=q+back@V((s*SW,0,SZ))
            w=start+back@V((s*cible.x,cible.y,cible.z))
            m=d['Main'+k].translation
            w=m.lerp(w,tenue)
            elbow=ik(start,w,back@V((s*.30,.62,-1)),UA,FA)
            d['Bras'+k]=tr(start,down(elbow-start,back@(-Y),axis='Y'))
            d['Avant-bras'+k]=tr(elbow,down(w-elbow,back@V((0,-.66,.75)),axis='Y'))
            sens=(w-elbow).normalized()*.72+(w-start).normalized()*.28-Z*.095
            d['Main'+k]=tr(w,down(sens,back@V((0,-.27,1)),axis='Y'))
    return d
