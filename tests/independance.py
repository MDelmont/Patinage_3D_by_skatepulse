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
# le Y et le I sont des variations de la debout. Tout autre partage passe par
# le moteur, sans tables de geste.
LIENS={('cambree','debout'),('extensions','debout'),('aeriens','elan_aerien'),('spirales','gestes_spirale')}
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
print('OK',len(figures),'modules de figures, liens admis',len(liens))
print('OK',len(cards),'sauts indépendants,',len(modules),'familles isolées,',len(cards)*(len(reglages)+1),'retouches')
