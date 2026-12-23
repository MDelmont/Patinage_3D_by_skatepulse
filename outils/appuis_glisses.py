"""Des poses de référence par type de glisse, sans dupliquer les liaisons."""
from functools import partial
from appuis_pirouettes import reflect
from appuis_pas import flipped
from transitions import Anchor
import glisses, basses, spirales

def prepare(cards,starts,ends,share,emit,state):
    variants={}
    for card in cards:
        if 'glide' not in card:continue
        kind=card['id']
        dur=card['duration']
        module=spirales if card['glide'].get('spiral') else basses if card['glide'].get('low') else glisses
        edges=spirales.EDGES if module is spirales else ('LBI',) if kind=='hydro' else ('LFO','LFI')
        assert card['start']==card['end']==edges[0] and dur==module.DURATION
        assert card['glide']['rate']==module.RATE
        styles={'bauer':['arch'],'slide':['double']}
        for edge in edges:
            for style in ['',*styles.get(kind,[])]:
                fn=partial(module.pose,kind=kind,entry=edge,**({style:True} if style else {}))
                for pose,code in [(fn,edge),(reflect(fn),flipped(edge))]:
                    share(starts,'pas'+code,Anchor(pose,0,state(code)))
                    share(ends,'pas'+code,Anchor(pose,dur,state(code)))
                if edge==edges[0] and not style:continue
                meta={k:v for k,v in card.items() if k not in ('id','args','duration','fn','start','end')}
                if style=='arch':
                    meta['label']='Ina Bauer cambrée'
                    meta['code']='Bauer cambrée'
                    meta['phases']=[r[:] for r in card['phases']]
                    meta['phases'][3][1]='Cambrure'
                if style=='double':
                    meta.update(label='Glissade sur deux genoux',code='2 genoux')
                    meta['phases']=[[0,'Entrée'],[.46,'Flexion'],[1.18,'Premier genou'],
                                    [2,'Bras en V'],[5.01,'Reprise de la lame'],
                                    [5.82,'Poussée'],[6.51,'Sortie']]
                name='glisse-'+kind+'-'+edge+('-'+style if style else '')
                emit(name,[fn(i*.01) for i in range(round(100*dur)+1)],
                     Anchor(fn,0,state(edge)).props(),Anchor(fn,dur,state(edge)).props(),meta)
                variants['#'+name]=name
    return variants
