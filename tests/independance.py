"""Vérifier dans Blender que modifier un saut ne change aucun autre saut."""
from pathlib import Path
from copy import deepcopy
import ast,importlib,sys
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(root/p) for p in ('outils','src/engine','src/figures')]
import catalogue,elan_aerien
from transitions import unpack
from sauts.moteur import fusionner

catalog=catalogue.load()
cards={c['id']:c for c in catalog['figures'] if 'family' in c}
modules={f:importlib.import_module(s['module']) for f,s in catalog['families'].items()}
FAMILLES={m.__name__.split('.')[-1] for m in modules.values()}

# 1. Aucun saut n'importe un autre saut. Rien d'autre n'importe un saut.
for path in [*(root/'src').rglob('*.py')]:
    for node in ast.walk(ast.parse(path.read_text(encoding='utf-8'))):
        if isinstance(node,ast.ImportFrom):found={(node.module or '').split('.')[-1],*(a.name for a in node.names)}
        elif isinstance(node,ast.Import):found={a.name.split('.')[-1] for a in node.names}
        else:continue
        assert not found&FAMILLES,(path.name,found&FAMILLES)

# Entre les autres figures, seuls ces liens sont admis. La cambrée, la Biellmann,
# le Y et le I sont des variations de la debout. Les entrées des sauts reprennent les pas. Tout autre partage passe par
# le moteur, sans tables de geste.
LIENS={('cambree','debout'),('extensions','debout'),('aeriens','elan_aerien'),('spirales','gestes_spirale'),
       ('entrees','pas'),('entrees','suite'),('entrees','croises')}
figures={p.stem:p for p in (root/'src/figures').glob('*.py')}
liens=set()
for folder in ('figures','engine'):
    for path in (root/'src'/folder).glob('*.py'):
        for node in ast.walk(ast.parse(path.read_text(encoding='utf-8'))):
            names=[node.module or ''] if isinstance(node,ast.ImportFrom) else [a.name for a in node.names] if isinstance(node,ast.Import) else []
            liens.update((path.stem,n) for n in names if n in figures)
assert liens<=LIENS,('Dépendance entre figures',liens-LIENS)

def trace(pose,end,start=0):
    n=24
    return [unpack(pose(start+(end-start)*i/n)) for i in range(n+1)]
def capture():
    out={k:trace(modules[c['family']].creer(c['saut']),c['duration']) for k,c in cards.items()}
    out['elan_aerien']=trace(elan_aerien.flip,0,-1.6)
    return out
def changed(a,b):return {k for k in a if a[k]!=b[k]}
base=capture()
assert not changed(base,capture())

def perturb(value):
    if isinstance(value,tuple) and isinstance(value[0],tuple):
        return tuple((r[0],*(x+.01 for x in r[1:])) for r in value)
    if isinstance(value,tuple):return tuple(x+.01 for x in value)
    return value*.97

# 2. Retoucher toutes les tables d'une famille ne touche que cette famille.
for family,module in modules.items():
    saved=deepcopy(module.GESTES)
    for name,value in saved.items():
        if name!='bassin_reception' and isinstance(value,tuple) and isinstance(value[0],tuple):module.GESTES[name]=perturb(value)
    ids=set(catalog['families'][family]['ids'])
    assert changed(base,capture())==ids,family
    module.GESTES.clear();module.GESTES.update(saved)

# 3. Chaque partie du geste d'un seul saut se règle dans sa fiche.
# Les retouches partent des valeurs actuelles, même si la fiche est déjà modifiée.
reglages=['main_G','main_D','corps','patin_G','vitesse']
propres_euler=['bras_vol','reception_libre','main_D','corps','vitesse']
for key,card in cards.items():
    original=card['saut']
    actuels=modules[card['family']].creer(original).gestes
    # L'Euler règle ses bras en vol et sa jambe libre avec ses propres valeurs.
    for name in propres_euler if key=='Eu' else reglages:
        essai={name:perturb(actuels[name])}
        card['saut']={**original,'gestes':{**original['gestes'],**essai}}
        pose=trace(modules[card['family']].creer(card['saut']),card['duration'])
        assert pose!=base[key],(key,name)
    assert changed(base,capture())=={key},key
    card['saut']={**original,'vol':original['vol']+.03}
    assert changed(base,capture())=={key},key
    card['saut']=original
assert not changed(base,capture())

# 4. Une fiche erronée est refusée avec un message.
gestes=modules['F'].GESTES
for faux in [{'bras':1},{'main_G':{'0.2':[1,2]}},{'main_G':{'0.3':None}},{'bassin_reception':{'0.52':[0,0,1]}},{'pointe':[1,2]}]:
    try:fusionner(gestes,faux)
    except ValueError:pass
    else:raise AssertionError(faux)
# 5. Vol physique : élan constant une fois lancé, parabole, bottines séparées, reprises inchangées.
from sauts.physique import POUSSEE,FREIN,PAS,masses,centre
from rig import V
from math import degrees
physiques=0
for key,card in cards.items():
    saut=modules[card['family']].creer(card['saut']);vol=saut.physique;physiques+=1
    def etat(x):return [(m,p) for m,p in masses(vol(x))]
    def elan(x,h=.0025):
        a,b,c=etat(x-h),etat(x),etat(x+h);g=centre(b);v=(centre(c)-centre(a))/(2*h)
        return sum(m*((p-g).x*((r-q)/(2*h)-v).y-(p-g).y*((r-q)/(2*h)-v).x) for (m,p),(_,q),(_,r) in zip(b,a,c))
    xs=[POUSSEE+.005+(saut.vol-POUSSEE-FREIN-.01)*i/20 for i in range(21)]
    L=[elan(x) for x in xs]
    assert max(L)/min(L)<1.08,(key,min(L),max(L))
    hauteurs=[centre(etat(x)).z+4.905*x*x for x in xs]
    pente=(hauteurs[-1]-hauteurs[0])/(xs[-1]-xs[0])
    assert max(abs(h-hauteurs[0]-pente*(x-xs[0])) for h,x in zip(hauteurs,xs))<.002,key
    def ligne(d,k):
        m=d['Patin'+k];a,b=m@V((0,.055,-.06)),m@V((0,-.15,-.075))
        return [a.lerp(b,i/10) for i in range(11)]
    ecart=min((a-b).length for i in range(41) for d in [vol(saut.vol*i/40)] for a in ligne(d,'.G') for b in ligne(d,'.D'))
    assert ecart>.095,(key,'bottines',ecart)
# 6. Le poids du corps ne fait ni bond en avant ni recul autour des contacts : le corps ne tremble pas.
def choc(poses):
    C=[centre(masses(d)) for d in poses]
    v=[V(((b-a).x,(b-a).y,0))/.04 for a,b in zip(C,C[4:])]
    return max((b-a).length for a,b in zip(v,v[3:]))
pire=0
for key,card in cards.items():
    saut=modules[card['family']].creer(card['saut']);A=saut.decollage;B=A+saut.vol
    for nom,l in (('appel',[saut(A+i*.01) for i in range(-34,3)]),('réception',[saut(B+i*.01) for i in range(-3,60)])):
        c=choc(l);pire=max(pire,c)
        assert c<.4,(key,nom,'secousse de %.2f m/s en 30 ms'%c)
# 7. L'appel donne exactement l'élan du vol, et la réception le reçoit. Aucune poussée invisible.
# Un saut plus haut se pousse et s'amortit plus profondément. La rotation reste humaine.
def genou(d,k):return degrees((d['Jambe'+k].translation-d['Cuisse'+k].translation).angle(d['Patin'+k].translation-d['Jambe'+k].translation))
saute=0;plis={}
for key,card in cards.items():
    saut=modules[card['family']].creer(card['saut']);A=saut.decollage;B=A+saut.vol
    z=lambda t:centre(masses(saut(t))).z
    for nom,t in (('appel',A),('réception',B)):
        v=[(z(t+i*.02+.02)-z(t+i*.02))/.02 for i in (-1,0)]
        # La pesanteur seule change déjà la vitesse de 0,2 m/s entre ces deux mesures.
        e=abs(v[1]-v[0]);saute=max(saute,e)
        assert e<.5,(key,nom,'vitesse verticale coupée de %.2f m/s'%e)
    assert (saut.tours-.2+(.5 if card['family']=='A' else 0))/saut.vol<5.8,(key,'rotation trop rapide')
    plis.setdefault(card['family'],[]).append((saut.vol,max(genou(saut(B+i*.02),'.D') for i in range(5,25)) if key!='Eu' else 0))
for famille,l in plis.items():
    l.sort();assert all(b[1]-a[1]>2 for a,b in zip(l,l[1:])),(famille,'même amorti quel que soit le saut',l)
print('OK élan continu à l\'appel et à la réception, écart de %.2f m/s au pire, amorti selon la hauteur'%saute)
print('OK aucun tremblement aux contacts, %.2f m/s en 30 ms au pire'%pire)
print('OK',physiques,'vols physiques, élan, parabole et bottines')
print('OK',len(figures),'modules de figures, liens admis',len(liens))
print('OK',len(cards),'sauts indépendants,',len(modules),'familles isolées,',len(cards)*(len(reglages)+1),'retouches')
