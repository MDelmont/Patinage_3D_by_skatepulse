"""Entrées des sauts. Un pas du catalogue, une courte reprise sur la carre, puis l'appel.

L'entrée choisie pour chaque famille est dans config/sauts.json. Les tables des
sauts ne changent pas et une combinaison commence toujours après l'entrée.
"""
from rig import *
from transitions import Anchor, aof, rotate_pose, side, vflat
from appuis_pirouettes import reflect
from reprises import Reprise
import croises, pas, suite

RYTHME, LANCEMENT = 1.25, .6    # le pas s'accélère jusqu'à la vitesse de l'appel, s
MODULES = {'threeEdge':suite,'mohawk':pas,'avance':pas,'cross':croises}

def etat(code):return tuple(1 if c in 'LFO' else -1 for c in code)

def temps_du_pas(t):
    """Temps dans le pas, avec l'accélération du départ. Intégrale de l'adoucissement."""
    u=min(1.,t/LANCEMENT)
    return t+(RYTHME-1)*(LANCEMENT*(u**3-.5*u**4)+max(0.,t-LANCEMENT))

def longue_courbe(depart):
    """Tenir la carre de départ. La courbe s'ouvre peu à peu, comme avant un Lutz."""
    base=pas.pose(0,'bracket',depart)
    ancre=Anchor(lambda t:pas.pose(t,'bracket',depart),0,etat(depart))
    trace=[(O.copy(),0.)]
    for i in range(1600):
        p,h=trace[-1];w=ancre.w*(1-.42*sm(0,1.2,i*.0025))*.0025
        trace.append((p+rot(z=h+w/2)@(rot(z=ancre.travel)@(-Y))*(ancre.speed*.0025),h+w))
    def pose(t):
        i=min(1599,max(0,int(t*400)));f=min(1.,max(0.,t*400-i))
        p,h=trace[i][0].lerp(trace[i+1][0],f),blend(trace[i][1],trace[i+1][1],f)
        return rotate_pose(base,h,ancre.at+p-rot(z=h)@ancre.at)
    return pose

def pas_de(nom, depart):
    if nom=='courbe':return longue_courbe(depart)
    gauche=depart[0]=='L'
    fn=lambda t:MODULES[nom].pose(t,nom,depart if gauche else 'L'+depart[1:])
    return fn if gauche else reflect(fn)

def poser(d, vers, pied):
    """Déplacement à plat qui amène le patin d'appui de d sur celui de vers."""
    a,b=d['Patin'+pied],vers['Patin'+pied]
    r=rot(z=aof(b)-aof(a))
    return tr(vflat(b.translation)-r@vflat(a.translation),r)

class Entree:
    """Saut précédé de son entrée. `decalage` est le temps ajouté avant le saut."""
    def __init__(self, saut, spec, carre):
        self.saut,self.decalage=saut,round(spec['duree']+spec['reprise']+spec['elan']-saut.decollage,2)
        self.coupe,self.fin=spec['duree'],round(spec['duree']+spec['reprise'],2)
        source=pas_de(spec['pas'],spec['depart'])
        def avance(t):return source(temps_du_pas(max(0.,t)))
        etat_appel=etat(carre);debut=self.coupe-self.decalage
        self.lien=Reprise(Anchor(avance,self.coupe,etat_appel),Anchor(saut,self.fin-self.decalage,etat_appel),
                          dict(duration=spec['reprise']),lambda t:avance(self.coupe+t),lambda t:saut(debut+t))
        pied=side(etat_appel[0]);n=self.lien.quantum
        M1=poser(self.lien.frame(n),saut(self.fin-self.decalage),pied)
        self.poses=[{k:M1@m for k,m in self.lien.frame(i).items()} for i in range(n+1)]
        M0=poser(avance(self.coupe),self.poses[0],pied)
        self.avant=lambda t:{k:M0@m for k,m in avance(t).items()}
    def __call__(self, t):
        if t>=self.fin-1e-6:return self.saut(t-self.decalage)
        if t<=self.coupe:return self.avant(t)
        return self.poses[round((t-self.coupe)*100)]
