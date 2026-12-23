"""Nom de zone de chaque matière. Le lecteur s'en sert pour les couleurs et les pièces.

Les zones 'cheveux', 'cheveux2' et 'parure' disparaissent quand une autre
coiffure est choisie. Une zone vide garde toujours sa couleur d'origine.
"""
OBJETS={'Sourcil':'sourcils','Regard':'cils','Cils':'cils','Pointe de cils':'cils','Iris':'iris',
        'Sourire':'levres','Commissure':'levres','Serti':'bijoux','Puce':'bijoux','Perle':'bijoux',
        'Barbe':'barbe','Lunettes':'lunettes'}
MATIERES={'Peau • ambre':'peau','Peau • joue':'peau','Grenat • peau':'peau',
          'Peau • creux':'peau2','Grenat • contour':'peau2',
          'Brun expresso':'cheveux','Grenat • ébène':'cheveux','Brun acajou':'cheveux2',
          'Grenat • acajou':'cheveux2','Grenat • boucle':'cheveux2'}
COIFFES=('Ruban','Strass','Grenat • chignon et diadème')

def base(name):
    """Retirer le suffixe .001 que Blender ajoute aux doublons."""
    head,_,tail=name.rpartition('.')
    return head if head and tail.isdigit() else name

def zone(ob,material):
    name=base(ob.name);tissu=base(material.name)
    if name in OBJETS:return OBJETS[name]
    if tissu in MATIERES:return MATIERES[tissu]
    return 'parure' if name in COIFFES else ''
