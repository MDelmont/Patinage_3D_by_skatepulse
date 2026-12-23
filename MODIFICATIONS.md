# Modifications

## 23 décembre 2026 · Sauts, pirouettes et spirales indépendants

Chaque saut, chaque position de pirouette et chaque spirale peut maintenant être modifié séparément. Les animations n'ont pas changé.

### Où modifier quoi

| Pour modifier | Ouvrir |
|---|---|
| Un seul saut | Sa fiche dans [config/sauts](config/sauts/) |
| Une famille de sauts | Son fichier dans [src/figures/sauts](src/figures/sauts/) |
| La pirouette assise | [assise.py](src/figures/assise.py) |
| La pirouette debout | [debout.py](src/figures/debout.py) |
| La pirouette allongée | [camel.py](src/figures/camel.py) |
| La cambrée ou la Biellmann tournée | [cambree.py](src/figures/cambree.py) |
| Le Y ou le I tourné | [extensions.py](src/figures/extensions.py) |
| La prise d'une spirale en Y ou Biellmann | [gestes_spirale.py](src/figures/gestes_spirale.py) |
| L'entrée et la sortie de toutes les pirouettes | [socle_pirouette.py](src/engine/socle_pirouette.py) |

### Liens conservés volontairement

- Modifier l'assise change aussi les passages vers elle et son entrée sautée.
- La cambrée, la Biellmann, le Y et le I tournés partent de la debout.
- Le I prolonge le Y. Modifier le Y change donc aussi le I.
- Les pas gardent leurs outils communs, dans [carres.py](src/engine/carres.py).

### Après une modification

1. Reconstruire le studio avec la commande du [README](README.md#reconstruire-depuis-le-dossier-du-projet).
2. Lancer `node tests/tout.cjs`. Les 10 groupes doivent réussir.
3. Recharger `index.html`.

### Contrôles effectués

- 25 sauts et 340 liaisons reconstruits.
- Animations comparées à celles d'avant la modification. Seul le fichier de la reprise vers le boucle piqué, dans les combinaisons, diffère par sa position de départ sur la glace. Une fois recalé, l'écart est inférieur à un micromètre.
- 10 groupes de tests réussis sur 10.
- Les animations n'ont pas toutes été revues à l'écran.

### Versions Git

| Commit | Contenu |
|---|---|
| `4bbf5b3` | Version d'origine, avant les modifications |
| `43f9728` | Sauts indépendants |
| `2c1dc4f` | Pirouettes et spirales séparées, outils regroupés |
