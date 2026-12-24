"""Contrôle hors ligne du catalogue, des fichiers générés et des programmes."""
from pathlib import Path
import base64,gzip,json,sys
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'outils'))
from pack import asset
import catalogue
def load(path):return json.loads(path.read_text(encoding='utf8'))
cat=catalogue.load()
cards={item['id']:item for item in cat['figures']}
ids=list(cards)
lib=load(asset('library'))
rig=load(asset('rig'))
assert len(ids)==len(set(ids)) and list(lib['moves'])==ids
profiles=lib['profiles']
assert lib['families']==cat['families'] and profiles.keys()==cat['profiles'].keys()
# Seuls les sauts peuvent quitter leur profil commun, après une retouche.
assert all(profiles[k]==cat['profiles'][k] for k in ids if 'family' not in cards[k])
spins=lib['spins']
starts={pair[0] for pair in profiles.values()}|{spins['mirror']}
ends={pair[1] for pair in profiles.values()}|{spins['mirror']}
step_ids={k for k in ids if 'step' in cards[k]}
edges={p+d+e for p in 'LR' for d in 'FB' for e in 'OI'}
def permitted(k,e):
    return k in step_ids and e in edges and (not cards[k]['step'].get('outer') or e[2]=='O')
ordinary={k+':'+e for k in step_ids for e in ('LFI','LBO','LBI') if permitted(k,e)}
twizzles={'twEdge:'+e+':'+str(n) for e in edges if e[0]=='L' for n in (1,2,4)}
assert set(lib['steps'])==ordinary|twizzles
for code in edges:
    starts.add('pas'+code)
    ends.add('pas'+code)
assert set(lib['bridges'])=={a+'_'+b for a in ends for b in starts}
positions=spins['positions']
assert set(lib['changes'])=={'%'+a+'_'+b for a in positions for b in positions if a!=b}
positions={**positions,**spins['variations']}
def known(k):
    if not isinstance(k,str):return False
    if k in ids:return True
    parts=k.split(':')
    if parts[0] in ids and 'aerial' in cards[parts[0]]:
        return len(parts)==2 and parts[1]=='R'+cards[parts[0]]['start'][1:]
    if parts[0] in ids and 'glide' in cards[parts[0]]:
        if len(parts) not in (3,4):return False
        base,edge,count=parts[:3]
        if len(parts)==4 and (base,parts[3]) not in {('bauer','arch'),('slide','double')}:return False
        if parts[1:]==[cards[base]['start'],'3']:return False
        allowed=edges if cards[base]['glide'].get('spiral') else {'LBI','RBI'} if base=='hydro' else {'LFO','LFI','RFO','RFI'}
        return edge in allowed and count in {str(i/2).removesuffix('.0') for i in range(2,11)}
    if len(parts)==2:
        return parts[1]!='LFO' and permitted(*parts)
    if len(parts)==3:
        return parts[0]=='twEdge' and parts[1] in edges and parts[2] in ('1','2','4')
    if len(parts)==4:
        code,foot,entry,chain=parts
        groups=[[item.split('-') for item in section.split(',')] for section in chain.split('/')]
        rows=[p for section in groups for p in section]
        if code=='ChSp':
            if any(len(p)!=5 or p[0] not in positions or p[1] not in map(str,range(1,spins['maxTurns']+1))
                   or p[3] not in ('base','open','wave','reach') or p[4] not in map(str,range(int(p[1])+1))
                   or (p[0] in ('ispin','biellmann') and p[3]!='base') for p in rows):return False
            if sum(p[4]!='0' for p in rows)!=1:return False
            rows=[p[:3] for p in rows]
        elif len(rows)<2 or any(len(p)!=3 or p[0] not in positions for p in rows):return False
        bases={row[0] for row in rows}
        expected='CoSp' if len(groups)==1 else ('CCoSp' if len(bases)>1 else 'C'+cards[rows[0][0]]['code'])
        if bases&set(spins['variations']) and bases<=set(spins['variations'])|{'upright'}:
            expected=('C' if len(groups)>1 else '')+('LSp' if 'layback' in bases and bases<={'layback','biellmann'} else 'USp')
        if entry=='fly':
            if '^'+rows[0][0] not in lib['flights']:return False
            expected='F'+expected
        if code=='ChSp':expected='ChSp'
        return (code==expected and all(a[0]!=b[0] for group in groups for a,b in zip(group,group[1:]))
                and all(known(':'.join((name,foot,count,speed,entry if i==0 else 'front'))) for i,(name,count,speed) in enumerate(rows)))
    if len(parts)!=5:return False
    base,foot,count,speed,entry=parts
    return (base in ids and (base in spins['holds'] or 'hold' in cards[base]) and
            foot in ('G','D') and count in map(str,range(1,spins['maxTurns']+1)) and
            speed in map(str,spins['speeds']) and (entry in ('front','back') or entry=='fly' and '^'+base in lib['flights']))
ch_bases={'arab'}|{name for name in ids if 'aerial' in cards[name] or 'glide' in cards[name]}
def valid(seq):
    def cell(k):
        if isinstance(k,dict):
            if k.get('type')=='ChSq':
                moves=k.get('moves')
                if not isinstance(moves,list) or not 2<=len(moves)<=80 or not all(map(known,moves)):return False
                bases=[v.split(':')[0] for v in moves]
                return (bases[0] in ch_bases and bases[-1] in ch_bases and len(set(bases)&ch_bases)>=2
                        and set(bases)<=ch_bases|set(step_ids))
            steps=k.get('steps')
            return (k.get('type')=='StSq' and isinstance(steps,list) and len(steps)>=2 and
                    all(known(v) and v.split(':')[0] in step_ids for v in steps))
        return known(k) or isinstance(k,list) and len(k)>=2 and all(map(known,k))
    return all(map(cell,seq))
assert cat['demo']==lib['demo'] and valid(cat['demo'])
assert 'combo' not in ids and load(asset('transfer'))['kind']=='direct'
assert ['model-'+m['id'] for m in cat['models']]==lib['models']
for f in (root/'programmes').glob('*.json'):
    p=load(f)
    if any(isinstance(c,dict) and c.get('type')=='ChSq' for c in p['figures']):assert p['version'] in (16,17),f
    if p['version']==17:
        a=p['placement']
        assert type(a['anchor']) is int and 0<=a['anchor']<len(p['figures']),f
        assert all(type(a[k]) in (int,float) and abs(a[k])<=10000 for k in ('x','y')),f
        assert type(a['angle']) in (int,float) and abs(a['angle'])<=180,f
        assert isinstance(a['bends'],list) and len(a['bends'])+1==len(p['figures']),f
        assert all(type(b) in (int,float) and abs(b)<=75 for b in a['bends']),f
    else:assert 'placement' not in p,f
    assert p['version'] in (1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17) and 0<len(p['figures'])<=80 and valid(p['figures']),f
for k in ids:
    entry=cards[k]
    data=load(asset(lib['moves'][k]))
    assert entry['id']==k and entry['phases']==data['phases'] and entry['label']==data['label'],k
    assert (root/'src/figures'/('/'.join(entry['fn'].split('.')[:-1])+'.py')).exists(),k
    times=[x[0] for x in entry['phases']]
    assert times==sorted(times) and times[0]==0 and times[-1]*100<data['n'],k
    for side in ['start','end']:
        state=entry[side]
        assert len(state)==3 and all(a in b for a,b in zip(state,['LR','FB','OI'])),state
        assert data[side]['state']==[1 if x in 'LFO' else -1 for x in state],state
html=(root/'index.html').read_text(encoding='utf8')
for key in ['rink',*set(lib['transfers'].values()),*lib['models'],*lib['moves'].values(),*lib['bridges'].values(),*lib['leads'].values(),*lib['changes'].values(),*lib['footwork'].values(),*lib['flights'].values(),*lib['styles'].values(),*lib['steps'].values(),*lib['glides'].values()]:
    a=load(asset(key))
    assert a['signature']==rig['signature'] and a['data'] in html,key
    n=sum(a['lengths']) if 'lengths' in a else a['n']*(10*len(rig['names'])+6)
    assert len(gzip.decompress(base64.b64decode(a['data'])))==4*n,key
from sauts import check
check(lib,rig,lambda key:load(asset(key)))
import surfaces
surfaces.check(lib,rig,lambda key:load(asset(key)))
import pirouettes
pirouettes.check(lib,rig,lambda key:load(asset(key)))
print('OK',len(ids),'figures,',len(lib['bridges']),'liaisons,',len(set(lib['transfers'].values())),'reprises,',len(lib['models']),'modeles')
