"""Mèches de la tête réaliste : coiffures, barbes et sourcils listés dans config/meches.json.

blender -b --factory-startup --python-exit-code 1 -P outils/coiffer.py -- [id …]

Sans id, tout est refait. outils/build.py appelle aussi ce fichier.
"""
import importlib,json,sys,time,zlib
from pathlib import Path
import bpy
import numpy as np
W=Path(__file__).resolve().parents[1]
sys.dont_write_bytecode=True
for d in (W/'outils',W/'src'/'models'):
    if str(d) not in sys.path:sys.path.insert(0,str(d))
import pack

def tout(choix=()):
    from meches.atelier import Tete,LIGNE,ECHELLE,YEUX,HAUT
    liste=json.loads(pack.read('config/meches.json'));sig=json.loads(pack.read(pack.asset('rig')))['signature'];tete=Tete()
    for q in liste['pieces']:
        if choix and q['id'] not in choix:continue
        bpy.ops.wm.read_factory_settings(use_empty=True);t=time.time();module,fn=q['fn'].split('.')
        # Hasard propre à chaque pièce : en changer une ne change pas les autres.
        d=getattr(importlib.import_module('meches.'+module),fn)(tete,np.random.default_rng(zlib.crc32(q['id'].encode()))).donnees(tete)
        f=pack.asset('meches-'+q['id']);f.write_text(json.dumps({'signature':sig,**{k:q[k] for k in('id','kind','name')},**d},ensure_ascii=False,separators=(',',':')),encoding='utf8')
        print('Mèches',q['id'],[(l['lot'],l['n'],l['k']) for l in d['lots']],f.stat().st_size//1024,'Ko',round(time.time()-t,1),'s')
    pack.asset('meches').write_text(json.dumps({**liste,'ligne':[[int(a),round(float(1000*(ECHELLE*(h/1000-YEUX)+HAUT)),2)] for a,h in LIGNE]},ensure_ascii=False,separators=(',',':')),encoding='utf8')
if __name__=='__main__':tout(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
