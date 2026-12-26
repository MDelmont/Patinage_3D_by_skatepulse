"""Réunir les fiches de figures et de sauts. Un fichier par saut dans config/sauts."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1] / 'config'
def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))

CHAMPS = {'id','label','code','tours','appel','vol','sortie','pique','still','reperes','gestes','en_vol','profils'}

def jump(family, spec, fiche):
    """Transformer la fiche d'un saut en figure. Les repères suivent l'appel et le vol."""
    inconnus = set(fiche)-CHAMPS
    assert not inconnus, (fiche['id'],'champs inconnus',inconnus)
    # L'entrée s'ajoute devant le saut. Les temps de la fiche partent toujours du décollage.
    entree = spec.get('entree')
    ajout = round(entree['duree']+entree['reprise']+entree['elan']-fiche['appel'],2) if entree else 0
    take = round(fiche['appel']+ajout,2)
    land = round(take+fiche['vol'],2)
    base = dict(debut=0,appel=take,reception=land)
    pick = fiche.get('pique')
    item = dict(id=fiche['id'], label=fiche['label'], code=fiche['code'],
                type="Saut piqué" if pick else "Saut de carre",
                fn=spec['module']+'.creer', saut=fiche,
                start=entree['depart'] if entree else spec['start'], carre=spec['start'], end=spec['end'], landing=spec['end'],
                duration=round(land+fiche['sortie'],2), flight=[[take,land]],
                still=[round(fiche['still'][0]+ajout,2),*fiche['still'][1:]],
                phases=(entree['reperes'] if entree else [])+[[round(base[repere]+t,2) if repere!='debut' else t,label]
                        for repere,t,label in fiche['reperes'] if not entree or repere!='debut'],
                family=family, turns=fiche['tours']+(.5 if spec['start'][1]=='F' else 0))
    if pick:
        item['hits'] = [[round(take-.16,2),pick]]
    if entree:item['entree'] = entree
    if spec.get('link'):
        item['directEntry'] = spec['link']['from']
    return item

def load():
    catalog = read("catalog.json")
    families = read("sauts.json")
    sauts = {}
    for family,spec in families.items():
        assert spec["default"] in spec["ids"], family
        for key in spec["ids"]:
            assert key not in sauts, key
            sauts[key] = jump(family,spec,read("sauts/"+key+".json"))
    order = [*catalog["figures"],*(key for key in sauts if key not in catalog["figures"])]
    cards = {key:sauts.get(key) or read("figures/"+key+".json") for key in order}
    assert all(item["id"]==key for key,item in cards.items())
    # Default to independent anchors for ordinary figures. Reuse an anchor
    # only if the compiler can verify the normalized poses are identical.
    profiles = {key:[key,key] for key in cards}
    for key, (src, dst) in catalog.get('profiles', {}).items():
        assert all(k in cards for k in (key,src,dst))
        profiles[key] = [src,dst]
    for card in cards.values():
        if 'step' in card or 'glide' in card or 'aerial' in card:
            profiles[card['id']]=['pas'+card['start'],'pas'+card['end']]
    # Profils proposés aux sauts pour partager les liaisons. La compilation
    # attribue un profil propre à tout saut dont la pose a changé.
    for spec in families.values():
        for key in spec["ids"]:
            partage = cards[key]['saut'].get('profils',spec['profils'])
            profiles[key] = ['pas'+spec['entree']['depart'] if 'entree' in spec else partage['entree'],partage['sortie']]
    catalog.update(figures=list(cards.values()), families=families, profiles=profiles)
    return catalog
