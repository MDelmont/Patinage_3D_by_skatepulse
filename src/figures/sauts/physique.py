"""Vol et amorti calculés par la physique, communs aux sauts qui le demandent.

La fiche d'un saut choisit ce calcul avec « methode » : « physique ». Les tables
donnent la forme du corps. Le centre de masse suit une parabole et l'élan de
rotation reste constant : serrer les bras accélère, les ouvrir ralentit.
"""
from rig import *
from membres import SIDES, blend_pose, complete, leg, move, transform, upper
from transitions import aof

PAS = .0025                      # intervalle de calcul, s
DEBUT, FIN = .16, .15            # fermeture et ouverture, à leur vitesse réelle, s
BRAS = .17                       # durée de fermeture des bras, s
SERRE = .388                     # dernier temps des tables où le corps est serré
POUSSEE, FREIN = .045, .055      # fin de poussée de la pointe, puis frein de la lame, s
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

class Vol:
    """Le vol d'un saut. `geste` est la fonction des tables, x est en secondes."""
    def __init__(self, saut, geste):
        self.saut,self.geste,self.T,self.duree=saut,geste,saut.en_vol,saut.vol
        self.depart=saut.appel(saut.gestes,0)
        self.arrivee=saut.reception(saut.gestes,0,saut.arrivee())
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
    def locale(self, x):
        """Forme du corps, bassin à l'origine et tourné vers -Y."""
        d=transform(complete(self.geste(self.T,self.temps(x))),V((0,0,0)),M.Identity(3))
        if x<.10:blend_pose(d,self.depart,1-sm(0,.10,x))
        if x<BRAS:
            # Serrer les bras par les articulations. Suivre le trajet des mains
            # ferait vriller l'avant-bras quand il passe devant l'épaule.
            e=blend_pose(transform(complete(self.geste(self.T,BRAS)),V((0,0,0)),M.Identity(3)),self.depart,1-sm(0,BRAS,x))
            pont=d['Buste']@e['Buste'].inverted()
            for k in ('Bras.G','Avant-bras.G','Main.G','Bras.D','Avant-bras.D','Main.D'):d[k]=pont@e[k]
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
        penche=AXE*sm(.02,.2,x)*(1-sm(self.duree-.16,self.duree-.01,x))
        if penche:
            r=rot(y=-penche)
            d=move(d,tr(C-r@C,r))
        return d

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
    q=p-Z*creux+hip@V((0,-.25*creux,0))+Z*(.022*tenue)
    d.update(move(d,tr(q-p,M.Identity(3))))
    back=d['Buste'].to_3x3()
    neck=back.transposed()@d['Tête'].to_3x3()
    penche=rot(x=110*creux-5*tenue)
    upper(d,hip@penche@hip.transposed()@back,rot(x=-(110*creux-5*tenue)*.6)@neck)
    leg(d,-1,'.D',appui.translation,appui.to_3x3())
    A=q+hip@X*H
    F=libre.translation+(q-p)*.5
    haut=q+hip@V((.15,.79,-.315))
    F=F.lerp(haut,tenue)
    R=libre.to_3x3()
    if (F-A).length>.8585:F=A+(F-A).normalized()*.8585
    F.z=max(F.z,floor(R)+.018)
    # Même plan de genou que les tables.
    pole=rot(z=sm(-.07,.13,t)*(1-sm(.23,.63,t))*32)@hip@V((.145,-1,0))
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
