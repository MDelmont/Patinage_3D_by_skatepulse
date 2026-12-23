"""Create both a portable HTML and the folder-based development entry point."""
from pathlib import Path
import base64,json
W=Path(__file__).resolve().parents[1]
def asset(key):
    folder={'model':'models','figure':'figures','bridge':'bridges'}.get(key.split('-')[0],'common')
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
    scripts=['startup','path','spins','footwork','variations','flying','choreo','positions','steps','aerials','glides','chSequence','course','stepStudy','pose','scene','traces','camera','avatars','library','positionEditor','combos','interface']
    bundle='\n'.join(read('src/web/'+k+'.js') for k in scripts)
    assets='const assets={};\n'+'\n'.join('assets['+json.dumps(key)+']='+read(asset(key))+';' for key in parts)
    source=read('src/web/studio.html')
    source=source.replace('/*STYLE*/',read('src/web/studio.css'))
    def wrap(s):return '<script>\n'+s+'\n</script>\n'
    entry=source.replace('<!-- SCRIPT -->',wrap(read('vendor/three.min.js'))+wrap(assets)+wrap(bundle))
    temp=W/'index.html.tmp'
    temp.write_bytes(entry.encode())
    temp.replace(W/'index.html')
    print('Studio',len(entry),'bytes')
if __name__=='__main__':generate()
