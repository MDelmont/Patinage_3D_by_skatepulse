"""Les familles utilisent les huit mêmes profils au bord d'une courbe."""
from functools import partial
from rig import *
from transitions import Anchor, rotate_pose
from appuis_pirouettes import reflect
import pas, croises, suite

def flipped(code):
    return ('L' if code[0]=='R' else 'R')+code[1:]

def opposite(code,letters):
    return letters[1-letters.index(code)]

def leave(kind,entry):
    if kind in ('loop','cross','toesteps','twEdge'):return entry
    if kind=='roll':return flipped(entry)
    foot,facing,edge=entry
    if kind in ('choctaw','mohawk','chasse'):foot=flipped(foot)
    if kind in ('bracket','choctaw','changeedge','chasse','threeEdge'):edge=opposite(edge,'OI')
    if kind not in ('changeedge','chasse'):facing=opposite(facing,'FB')
    return foot+facing+edge

def edge_name(code):
    return ('Avant' if code[1]=='F' else 'Arrière')+(' extérieur' if code[2]=='O' else ' intérieur')

def prepare(figures,starts,ends,share,emit,state):
    variants={}
    extra=[suite.card(src,count) for src in figures if src['id']=='twEdge' for count in (1,2,4)]
    # Calculer d'abord les poses des familles de référence, quel que soit
    # l'ordre d'affichage choisi dans le catalogue.
    ordered=sorted(figures,key=lambda c:c['fn']!='pas.pose')
    for source in [*ordered,*extra]:
        if 'step' not in source:continue
        kind=source['id']
        module={'pas.pose':pas,'croises.pose':croises,'suite.pose':suite}[source['fn']]
        count=source['step'].get('turns',3)
        suffix='' if count==3 else ':'+str(count)
        assert source['args']['kind']==kind
        if not suffix:assert module.LENGTH[kind]==source['duration']
        assert leave(kind,source['start'])==source['end']
        for entry in ['LFO','LFI','LBO','LBI']:
            if source['step'].get('outer') and entry[2]=='I':continue
            exit=leave(kind,entry)
            fn=partial(module.pose,kind=kind,entry=entry)
            if kind=='twEdge':fn=partial(fn,turns=count)
            duration=source['duration']
            for new,a,b in [(fn,entry,exit),(reflect(fn),flipped(entry),flipped(exit))]:
                begin=Anchor(new,0,state(a))
                end=Anchor(new,duration,state(b))
                share(starts,'pas'+a,begin)
                share(ends,'pas'+b,end)
            if entry=='LFO' and not suffix:continue
            props={k:v for k,v in source.items() if k not in ('id','fn','args','duration','start','end')}
            props['step']=dict(props['step'],entry=entry,exit=exit)
            props['phases']=[v[:] for v in props['phases']]
            props['phases'][0][1]=edge_name(entry)
            props['phases'][-1][1]=edge_name(exit)
            if entry[1]=='B':
                if kind in ('cross','roll'):
                    props['label']=props['label'].replace('avant','arrière')
                    if kind=='cross':
                        props['phases'][1][1]='Poussée en C'
                        props['step']['detail']='Le patin croise en glissant devant'
                    else:
                        props['phases'][2][1]='Croisement derrière'
                        props['step']['detail']='Croiser derrière et changer de lobe'
            name='pas-'+kind+'-'+entry+suffix.replace(':','-')
            emit(name,[fn(i*.01) for i in range(round(100*duration)+1)],
                 Anchor(fn,0,state(entry)).props(),Anchor(fn,duration,state(exit)).props(),props)
            variants[kind+':'+entry+suffix]=name
    # Une entrée et une sortie sur la même carre partagent exactement la
    # même pose de référence, y compris si la sortie vient d'un choctaw.
    for name in starts:
        if name.startswith('pas'):share(ends,name,starts[name])
    return variants

class Arc:
    """Court prolongement circulaire sans reprise de pied entre deux pas."""
    def __init__(self,a,b):
        self.a=a
        self.quantum=18
        self.hdg=[(a.w+b.w)*.005*i for i in range(self.quantum+1)]
        self.pos=[O.copy()]
        for x,y in zip(self.hdg,self.hdg[1:]):
            self.pos.append(self.pos[-1]+rot(z=(x+y)/2)@(-Y)*(.005*(a.speed+b.speed)))
    def frame(self,i):
        return rotate_pose(self.a.local,self.hdg[i]+(180 if self.a.sign<0 else 0),self.pos[i])
    def props(self):
        return dict(kind='onedge',curve=self.hdg[-1])
