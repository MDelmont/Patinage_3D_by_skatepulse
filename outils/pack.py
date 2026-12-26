"""Create both a portable HTML and the folder-based development entry point."""
from pathlib import Path
import base64,json
W=Path(__file__).resolve().parents[1]
def asset(key):
    if key=='visage':return W/'vendor'/'gnm'/'visage.json'
    if key=='identites':return W/'vendor'/'gnm'/'identites.json'
    if key=='corps':return W/'vendor'/'makehuman'/'corps.json'
    if key=='visages':return W/'config'/'visages.json'
    folder={'model':'models','piece':'models','figure':'figures','bridge':'bridges'}.get(key.split('-')[0],'common')
    return W/'generated'/folder/(key+'.json')
def read(p):return (W/p).read_text(encoding="utf-8")
def generate():
    lib=json.loads(read(asset('library')))
    parts=['rig','library','rink',*dict.fromkeys(lib['transfers'].values()),*lib['models'],*lib['moves'].values(),*lib['bridges'].values(),*lib['leads'].values()]
    parts.extend(lib['changes'].values())
    parts.extend(lib['footwork'].values())
    parts.extend(lib['flights'].values())
    parts.extend(lib['styles'].values())
    parts.extend(lib['steps'].values())
    parts.extend(lib['glides'].values())
    parts+=['corps','visage','identites','visages','meches',*('meches-'+p['id'] for p in json.loads(read(asset('meches')))['pieces']),'tetes',*('piece-'+p['id'] for p in json.loads(read(asset('tetes')))['pieces'])]
    scripts=['startup','implantations','marques','finesse','formes','iris','cils','maquillages','accessoires','morphologie','corpsReel','mains','physique','tissu','tenue','ornements','tenues','generateur','visage','rides','maquillage','path','placement','spins','footwork','variations','flying','choreo','positions','steps','aerials','glides','chSequence','course','rinkEditor','stepStudy','pose','scene','jupe','corpsRendu','traces','effetsGlace','camera','tete','parure','vignettes','atelierCorps','personnage','cheveux','atelierMaquillage','atelierAccessoires','atelierTenue','hasard','avatars','library','positionEditor','combos','interface']
    bundle='\n'.join(read('src/web/'+k+'.js') for k in scripts)
    assets='const assets={};\n'+'\n'.join('assets['+json.dumps(key)+']='+read(asset(key))+';' for key in parts)
    source=read('src/web/studio.html')
    source=source.replace('/*STYLE*/',read('src/web/studio.css')+'\n'+read('src/web/rinkEditor.css'))
    def wrap(s):return '<script>\n'+s+'\n</script>\n'
    entry=source.replace('<!-- SCRIPT -->',wrap(read('vendor/three.min.js'))+wrap(assets)+wrap(bundle))
    # La tête réaliste voyage dans la page : sa licence aussi.
    avis=read('vendor/gnm/MODIFICATIONS.txt')+'\n'+read('vendor/gnm/LICENSE');assert '--' not in avis
    entry=entry.replace('</head>','<!-- '+avis+' -->\n</head>',1)
    temp=W/'index.html.tmp'
    temp.write_bytes(entry.encode())
    temp.replace(W/'index.html')
    print('Studio',len(entry),'bytes')
if __name__=='__main__':generate()
