"""Contrôle du tissu, des doigts et du cuir avec les poids du lecteur."""
from base64 import b64decode
from gzip import decompress
from struct import iter_unpack, unpack_from

def check(lib,rig,load):
    names=rig['names']
    stride=10*len(names)
    # Troisième ligne de la matrice du shader, origine de repos déduite.
    def height_matrix(row,index):
        z,x,y,q,w,sx,sy,sz=row[10*index+2:10*index+10]
        a,b,c=2*(x*q-w*y)*sx,2*(y*q+w*x)*sy,(1-2*(x*x+y*y))*sz
        dx,dy,dz=rig['rest'][index]
        return a,b,c,z-a*dx-b*dy-c*dz
    poses={}
    for key in ['figure-hydro','figure-lunge','figure-slide','glisse-slide-LFO-double',
                'glisse-lunge-LFI','glisse-slide-LFI','glisse-slide-LFI-double']:
        c=load(key)
        raw=decompress(b64decode(c['data']))
        row=unpack_from('<'+str(stride)+'f',raw,4*stride*(c['n']//2))
        poses[key]=[height_matrix(row,i) for i in range(len(names))]
    # Vérifier le point le plus bas des doigts en Charlotte sur les deux carres.
    for key in ['figure-charlotte','glisse-charlotte-LFI']:
        c=load(key)
        raw=decompress(b64decode(c['data']))
        row=unpack_from('<'+str(stride)+'f',raw,4*stride*(c['n']//2))
        poses[key]=[height_matrix(row,i) for i in range(len(names))]
    for model in lib['models']:
        mesh=load(model)
        vertices=decompress(b64decode(mesh['data']))[:mesh['lengths'][0]*4]
        parts={name:[] for name in names if name.startswith(('Main','Patin','Genou','Jambe'))}
        for v in iter_unpack('<15f',vertices):
            name=names[int(v[12])]
            if name in parts:parts[name].append(v)
        for key,mat in poses.items():
            def height(v):
                x,y,z=v[:3]
                i,j,w=v[12:]
                a,b,c,d=mat[int(i)]
                e,f,g,h=mat[int(j)]
                return w*(x*a+y*b+z*c+d)+(1-w)*(x*e+y*f+z*g+h)
            low={name:min(map(height,vs)) for name,vs in parts.items()}
            assert min(low.values())>=-.001,(model,key,low)
            assert min(low['Main.G'],low['Main.D'])>.02,(model,key,low)
            double=key.endswith('-double')
            touching={'Patin.G'}
            if 'slide' in key:touching={'Genou.D','Genou.G' if double else 'Patin.G'}
            if 'lunge' in key:touching.add('Patin.D')
            for name in ('Genou.G','Genou.D','Patin.G','Patin.D'):
                assert (low[name]<.001)==(name in touching),(model,key,name,low)
    print('OK',len(poses),'positions de glisse sur',len(lib['models']),'modeles, contacts du maillage')
