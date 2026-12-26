"""Build the offline studio, inside Blender 5.1. No pip or web server required."""
from pathlib import Path
import sys,json,hashlib,gzip,base64,importlib,bpy
import numpy as np
sys.dont_write_bytecode=True
ROOT=Path(__file__).resolve().parents[1]
W=ROOT/'src'
sys.path[:0]=[str(ROOT/'outils'),str(W/'engine'),str(W/'figures'),str(W/'models'),str(W/'models'/'coiffures'),str(W/'models'/'visage')]
from rig import *
from transitions import Anchor, Bridge, convert, side, vflat, unpack
from geometry import geo
from figure import build
from rink import build_rink
from zones import zone
from contacts import sample
from basses import KNEE, FLANK
import coiffer, pack, catalogue, appuis_pirouettes, positions, footwork, envol, cambree, extensions, appuis_pas, appuis_glisses
from functools import partial
from reprises import Reprise
from entrees import Entree
B=ROOT/'generated'
B.mkdir(exist_ok=True)
opts=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
catalog=catalogue.load()
rig=dict(names=NAMES,rest=REST,units='m',up='Z',forward='-Y',fps=100)
rigId=hashlib.sha256(json.dumps(rig,sort_keys=True).encode()).hexdigest()
rig['signature']=rigId
def encode(data):return base64.b64encode(gzip.compress(data,compresslevel=5,mtime=0)).decode('ascii')
def save(k,v):
    f=pack.asset(k)
    f.parent.mkdir(exist_ok=True,parents=True)
    s=json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()
    if not f.exists() or s!=f.read_bytes():f.write_bytes(s)
save('rig',rig)
def resolve(text):
    mod,name=text.rsplit('.',1)
    return getattr(importlib.import_module(mod),name)
def geometry(k,parts,meta):
    if k=='rink':arrays=geo(parts,False)
    else:
        arrays,runs=geo(parts,True,zone)
        meta=dict(meta,zones=runs)
    assert all(np.isfinite(a).all() for a in arrays)
    if k!='rink':
        v=arrays[0][:,12:]
        assert v[:,:2].max()<len(NAMES) and v[:,:2].min()>=0
        assert v[:,2].max()<1.001 and v[:,2].min()>=0
    save(k,dict(signature=rigId,lengths=[int(a.size) for a in arrays],data=encode(b''.join(a.tobytes() for a in arrays)),**meta))
def collection(title):
    c=bpy.data.collections.new(title);bpy.context.scene.collection.children.link(c);return c
def meshes():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    env=collection('Glace')
    build_rink(env)
    geometry('rink',[(ob,None) for ob in env.objects],{})
    for i,model in enumerate(catalog['models']):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        skin,details=collection('Corps'),collection('Tête')
        arm,extras=build(skin,details)
        if 'adapter' in model:resolve(model['adapter'])(skin,extras)
        bpy.context.view_layer.update()
        assert [*arm.data.bones.keys(),*extras.keys()]==NAMES
        geometry('model-'+model['id'],[(ob,None) for ob in skin.objects]+[(ob,k) for k,e in extras.items() for ob in e.children],{k:model[k] for k in ('id','color','name')})
        if 'template' in opts and i==0:
            bpy.context.preferences.filepaths.save_version=0
            bpy.ops.wm.save_as_mainfile(filepath=str(W/'models'/'Gabarit.blend'),compress=True)
    pieces=json.loads(pack.read('config/tetes.json'))
    for piece in pieces['pieces']:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        details=collection('Tête')
        head=bpy.data.objects.new('Tête',None);details.objects.link(head)
        resolve(piece['fn'])(head)
        bpy.context.view_layer.update()
        geometry('piece-'+piece['id'],[(ob,'Tête') for ob in head.children],{k:piece[k] for k in ('id','name','kind')})
    save('tetes',pieces)
    coiffer.tout()
def state(k):
    assert len(k)==3 and k[0] in 'LR' and k[1] in 'FB' and k[2] in 'OI'
    return tuple(1 if c in 'LFO' else -1 for c in k)
def compile_all():
    moves={};bridges={};anchors={}
    cards={c['id']:c for c in catalog['figures']}
    spins=json.loads(pack.read('config/pirouettes.json'))
    spin_models={}
    arrivals={};departures={};transfers={};jumps={};sauts={}
    profiles=catalog['profiles']
    families=catalog['families']
    def emit(k,rows,start,end,props):
        f=np.array([unpack(d) for d in rows],dtype='<f4')
        marks=np.asarray([sample(d) for d in rows],dtype='<f4')
        assert f.shape==(len(rows),10*len(NAMES)) and np.isfinite(f).all() and np.isfinite(marks).all()
        assert np.min(marks[:,[2,5]])>=-.001,(k,np.min(marks[:,[2,5]]))
        glide=props.get('glide')
        base=glide.get('base') if isinstance(glide,dict) else None
        if base in ('slide','lunge'):
            props=dict(props,contactZ=KNEE if base=='slide' else FLANK)
        if 'kind' in props:
            assert np.max(np.min(marks[:,[2,5]],axis=1))<.0005,k
        else:
            for i,dist in enumerate(marks[:,[2,5]]):
                flying=any(a-.02<=i/100<=b+.02 for a,b in props.get('flight',[]))
                if base=='slide':
                    # Le transfert à deux genoux quitte les lames sans décoller.
                    knee=min(rows[i]['Genou'+s].translation.z for s in ('.G','.D'))
                    assert knee>=KNEE-.0007,(k,i,knee)
                    assert min(dist)<.0007 or knee<=KNEE+.0007,(k,i,dist,knee)
                else:
                    assert min(dist)<.003 or flying,(k,i,dist)
        save(k,dict(signature=rigId,n=len(rows),start=start,end=end,**props,data=encode(f.tobytes()+marks.tobytes())))
    def gap(d,e):
        err=max((d[n].translation-e[n].translation).length for n in NAMES)
        delta=max(2*acos(min(1,abs(d[n].to_quaternion().dot(e[n].to_quaternion())))) for n in NAMES)
        return err,delta
    def close(a,b):
        err,delta=gap(a.local,b.local)
        return a.state==b.state and abs(a.speed-b.speed)<.002 and err<.0001 and delta<.004
    def compare(d,e):
        err,delta=gap(d,e)
        assert err<.0001 and delta<.004,(err,delta)
    def share(table,key,anchor):
        if key in table:
            ref=table[key]
            assert ref.state==anchor.state and abs(ref.speed-anchor.speed)<.002,key
            compare(ref.local,anchor.local)
        else:table[key]=anchor
    variants={}
    def adapt(table,key,anchor,owner):
        # Un saut retouché quitte le profil commun sans bloquer les autres.
        # Deux sauts retouchés de la même façon partagent le nouveau profil.
        names=variants.setdefault((id(table),key),[key])
        table.setdefault(key,anchor)
        for name in names:
            if close(table[name],anchor):return name
        name=owner
        while name in table:name+='x'
        table[name]=anchor;names.append(name)
        print('Profil propre',owner,'à la place de',key)
        return name
    sources={};targets={}
    for entry in catalog['figures']:
        item=entry.copy();k=item.pop('id')
        assert k.isalnum() and k not in moves
        mod=item.pop('fn');fn=resolve(mod)
        carre=item.pop('carre',item['start']);entree=item.pop('entree',None)
        if 'saut' in item:fn=sauts[k]=fn(item.pop('saut'))
        if entree:fn=Entree(sauts[k],entree,carre)
        if 'args' in item:fn=partial(fn,**item.pop('args'))
        dur=item.pop('duration')
        if isinstance(dur,str):dur=resolve(mod.split('.')[0]+'.'+dur)
        if k==spins['base']:spin_fn,spin_duration=fn,dur
        if k in spins['positions']:
            spin_models[k]=(fn,item.get('hold') or spins['holds'][k])
        a,b=anchors[k]=Anchor(fn,0,state(item.pop('start'))),Anchor(fn,dur,state(item.pop('end')))
        if 'family' in item:
            jumps[k]={field:item.pop(field) for field in ('family','turns')}
        if item.get('landing'):
            cut=round(item['flight'][-1][1]+.08,2)
            anchor=Anchor(fn,cut,state(item['landing']))
            item['release']=dict(t=cut,anchor=anchor.props())
            name=adapt(arrivals,item['landing'],anchor,k)
            sources.setdefault(name,k)
            if name!=item['landing']:jumps[k]['arrival']=name
        if item.get('directEntry'):
            family=jumps[k]['family']
            spec=families[family]['link']
            cut=round(item['flight'][0][0]-spec['lead'],2)
            anchor=Anchor(fn,cut,state(carre))
            item['catch']=dict(t=cut,anchor=anchor.props())
            name=adapt(departures,family,anchor,k)
            targets.setdefault(name,(family,k))
            if name!=family:jumps[k]['departure']=name
        steps=round(100*dur)
        emit('figure-'+k,[fn(i*.01) for i in range(steps+1)],a.props(),b.props(),item)
        moves[k]='figure-'+k
        print('OK',k,dur)
    def export_link(name,a,b,link,offset=0):
        rows=[link.frame(i) for i in range(link.quantum+1)]
        def terminal(d,anc,yaw):
            support=vflat(d['Patin'+side(anc.foot)].translation)
            compare(convert(d,support,yaw+(180 if anc.sign==-1 else 0)),anc.local)
            return dict(anc.props(),origin=list(support)[:2],angle=yaw)
        emit(name,rows,terminal(rows[0],a,offset),terminal(rows[-1],b,offset+link.hdg[-1]),link.props())
    starts={};ends={}
    # Les premiers pas et leurs miroirs fixent les huit poses de référence.
    # Les nouvelles familles sont contrôlées dans appuis_pas.prepare après
    # ces références. Leur ajout ne doit pas faire varier les arrondis
    # dans les raccords déjà publiés.
    added_steps={c['id'] for c in catalog['figures'] if ('step' in c or 'glide' in c or 'aerial' in c) and c['fn']!='pas.pose'}
    for key,(a,b) in anchors.items():
        if key in added_steps:continue
        src,dst=profiles[key]
        if key in sauts:
            profiles[key]=[adapt(starts,src,a,key),adapt(ends,dst,b,key)]
            continue
        share(starts,src,a)
        share(ends,dst,b)
    leads=appuis_pirouettes.prepare(spins,anchors,profiles,starts,ends,spin_fn,spin_duration,export_link)
    steps=appuis_pas.prepare(catalog['figures'],starts,ends,share,emit,state)
    glides=appuis_glisses.prepare(catalog['figures'],starts,ends,share,emit,state)
    for card in catalog['figures']:
        if 'aerial' in card:
            key=card['id']
            a,b=anchors[key]
            share(starts,profiles[key][0],a)
            share(ends,profiles[key][1],b)
    changes=positions.build(spins,spin_models,emit)
    footwork_clips=footwork.build(spins,spin_models,emit)
    flights=envol.build(spin_models,emit)
    styles=cambree.build(emit)
    styles.update(extensions.build(emit))
    for key,a in ends.items():
        for other,b in starts.items():
            name=key+'_'+other
            link=appuis_pas.Arc(a,b) if key==other and key.startswith('pas') else Bridge(a,b)
            export_link('bridge-'+name,a,b,link)
            bridges[name]='bridge-'+name
    # Une reprise par couple de poses. Les sauts non retouchés gardent les
    # reprises communes, indexées par carre de réception et famille.
    landings={name:cards[k]['landing'] for name,k in sources.items()}
    def link(source,target,spec,name):
        a,b=arrivals[source],departures[target]
        family,k=targets[target]
        module=sys.modules[families[family]['module']]
        if not hasattr(module,'raccord'):
            duree=spec['duration'];debut=-spec['lead']-duree
            export_link(name,a,b,Reprise(a,b,spec,lambda t:sauts[sources[source]].apres(.08+t),lambda t:sauts[k].relatif(debut+t)));return
        duree=spec['duration'];n=round(100*duree)
        pose=module.raccord(sauts[sources[source]],sauts[k],spec)
        first,last=Anchor(pose,0,a.state),Anchor(pose,duree,b.state)
        compare(first.local,a.local);compare(last.local,b.local)
        emit(name,[pose(i/100) for i in range(n+1)],first.props(),last.props(),dict(kind='direct'))
    for target,(family,_) in targets.items():
        spec=families[family]['link']
        for spec in [spec]+([spec['alternative']] if 'alternative' in spec else []):
            spec={'lead':families[family]['link']['lead'],**spec}
            for source,edge in landings.items():
                if edge!=spec['from']:continue
                key='@'+source+'-'+target
                if source==edge and target==family:
                    # Noms historiques des reprises communes.
                    name='transfer' if family=='T' else 'transfer-'+family
                    if edge!=families[family]['link']['from']:name+='-'+edge
                    if family=='Eu' and spec==families['Lo']['link'] and close(departures['Lo'],departures['Eu']):
                        transfers[key]='transfer-Lo';continue
                else:name='transfer-'+source+'-'+target
                transfers[key]=name
                link(source,target,spec,name)
    save('library',dict(moves=moves,bridges=bridges,profiles=profiles,families=families,jumps=jumps,
         transfers=transfers,leads=leads,changes=changes,footwork=footwork_clips,flights=flights,styles=styles,
         steps=steps,glides=glides,spins=spins,demo=catalog['demo'],models=['model-'+k['id'] for k in catalog['models']]))
    print(len(bridges),'connections OK')
if 'motion-only' not in opts:meshes()
if 'models-only' not in opts:compile_all()
pack.generate()
