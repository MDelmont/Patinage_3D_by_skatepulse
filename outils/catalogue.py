"""Expand jump families without duplicating clips or losing existing IDs."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1] / 'config'
def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))

def jump(family, spec, i, key):
    name = spec["name"]
    word = ["Simple", "Double", "Triple", "Quadruple"][i]
    if family in ("T", "Lo", "F"):
        name = name.lower()
    label = "Euler" if family == "Eu" else word + " " + name
    start = spec["start"]
    end = "LBI" if family == "Eu" else "RBO"
    edge = {"LFO":"Avant extérieur", "RBO":"Arrière extérieur",
            "LBI":"Arrière intérieur", "LBO":"Arrière extérieur"}
    take = spec["entry"]
    air = spec["air"][i]
    land = round(take + air, 2)
    pick = spec.get("pick")
    caption = ["Un tour", "Deux tours", "Trois tours", "Quatre tours"][i]
    if family == "A":
        caption += " et demi"
    phases = [[0, edge[start]], [round(take-.68, 2), "Préparation"]]
    if pick:
        phases.append([round(take-.16,2), "Piqué droit" if pick=="D" else "Piqué gauche"])
    else:
        phases.append([round(take-.23,2), {"S":"Balayage droit","A":"Genou droit en avant",
                                         "Lo":"Appel droit","Eu":"Appel droit"}[family]])
    phases.extend([[round(take+.01,2), caption],
                   [land, "Réception à gauche" if end=="LBI" else "Réception à droite"],
                   [round(land+.45,2), edge[end]]])
    item = dict(id=key, label=label, code=key, type="Saut piqué" if pick else "Saut de carre",
                fn="rotations.pose", args=dict(kind=family,count=i+1,take=take,flight=air),
                start=start, end=end, landing=end, duration=round(land+2,2),
                flight=[[take,land]], still=spec["still"], phases=phases)
    if pick:
        item["hits"] = [[round(take-.16,2),pick]]
    return item

def load():
    catalog = read("catalog.json")
    cards = {key:read("figures/"+key+".json") for key in catalog["figures"]}
    assert all(item["id"]==key for key,item in cards.items())
    families = read("sauts.json")
    # Default to independent anchors for ordinary figures. Reuse an anchor
    # only if the compiler can verify the normalized poses are identical.
    profiles = {key:[key,key] for key in cards}
    for key, (src, dst) in catalog.get('profiles', {}).items():
        assert all(k in cards for k in (key,src,dst))
        profiles[key] = [src,dst]
    for card in cards.values():
        if 'step' in card or 'glide' in card or 'aerial' in card:
            profiles[card['id']]=['pas'+card['start'],'pas'+card['end']]
    for family,spec in families.items():
        assert spec["default"] in spec["ids"] and len(spec["air"])==len(spec["ids"])
        for i,key in enumerate(spec["ids"]):
            if key not in cards:
                cards[key] = jump(family,spec,i,key)
                entry = {"Lz":"triple","T":"toe","Eu":"1Lo"}.get(family,spec["ids"][0])
                profiles[key] = [entry, "Eu" if family=="Eu" else "triple"]
            card = cards[key]
            assert card["start"]==spec["start"] and "family" not in card
            card.update(family=family, turns=i+1+(.5 if family=="A" else 0))
            if spec.get("link"):
                card["directEntry"] = spec["link"]["from"]
    catalog.update(figures=list(cards.values()), families=families, profiles=profiles)
    return catalog
