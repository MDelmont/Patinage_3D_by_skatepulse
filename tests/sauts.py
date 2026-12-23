"""Check the packed animation, including flight, edge and connections."""
from base64 import b64decode
from gzip import decompress
from math import atan2, cos, sin, tau
from struct import unpack

def jumps_owner(jumps,side,name):
    return next(k for k,c in jumps.items() if c.get(side)==name)

def check(lib,rig,load):
    stride=10*len(rig['names'])
    def frames(file):
        n=file['n']
        numbers=unpack('<%df'%((stride+6)*n),decompress(b64decode(file['data'])))
        return numbers[:stride*n],numbers[stride*n:]
    def contact(m,i):
        return ''.join(k for k,off in [('L',2),('R',5)] if m[6*i+off]<.0007)
    def orientation(pose,i,name):
        j=stride*i+10*rig['names'].index(name)
        x,y,z,w=pose[j+3:j+7]
        return atan2(2*(w*z+x*y),1-2*(y*y+z*z)),2*(w*y-z*x)
    codes=set()
    piques={'Lz':'D','T':'G','F':'D'}
    for family,spec in lib['families'].items():
        for level,k in enumerate(spec['ids']):
            c=load(lib['moves'][k])
            level=int(lib['jumps'][k]['turns'])
            code='Eu' if family=='Eu' else str(level)+family
            assert c['code']==code and code not in codes,k
            codes.add(code)
            count=level+(.5 if family=='A' else 0)
            assert lib['jumps'][k]['family']==family and lib['jumps'][k]['turns']==count
            p,m=frames(c)
            take,land=[round(100*t) for t in c['flight'][0]]
            support=spec['start'][0]
            assert contact(m,take-25)==support,code
            assert contact(m,take) and contact(m,land)==('L' if family=='Eu' else 'R'),code
            assert all(not contact(m,i) for i in range(take+1,land)),code
            assert bool(c.get('hits'))==(family in piques),code
            if family in piques:
                assert contact(m,take-16)=='LR' and c['hits'][0][1]==piques[family],code
                assert contact(m,take)==('L' if piques[family]=='G' else 'R'),code
            else:
                assert all(contact(m,i)==support for i in range(take+1)),code
            _,tilt=orientation(p,take-20,'Patin.'+('G' if support=='L' else 'D'))
            assert (tilt>0)==(spec['start'] in ('LBO','LFO')),code
            # Include the rotation of the pelvis on the tracing at lift-off
            # and the check just after landing. Do not equate this with airtime.
            angles=[orientation(p,i,'Bassin')[0] for i in range(take-18,land+9)]
            steps=[atan2(sin(b-a),cos(b-a)) for a,b in zip(angles,angles[1:])]
            assert abs(sum(steps)/tau-count)<.08,(code,sum(steps)/tau)
            assert min(steps[18:-8])>0,code
            if 'link' in spec:
                assert c['catch']['anchor']['state']==c['start']['state']
            assert c['release']['anchor']['state']==c['end']['state']
    expected={'@RBO-T':'R','@RBO-Lo':'R','@RBO-Eu':'R','@LBI-S':'L',
              '@LBI-F':'L','@RBO-A':'step','@LBI-A':'three'}
    assert set(expected)<=set(lib['transfers'])
    jumps=lib['jumps']
    for k in lib['transfers']:
        # Une reprise propre à un saut retouché suit la règle de sa famille.
        a,b=k[1:].split('-')
        carre=a if a in ('RBO','LBI') else load(lib['moves'][jumps_owner(jumps,'arrival',a)])['landing']
        famille=b if b in lib['families'] else jumps[jumps_owner(jumps,'departure',b)]['family']
        target=expected['@'+carre+'-'+famille]
        c=load(lib['transfers'][k])
        _,m=frames(c)
        support=[contact(m,i) for i in range(c['n'])]
        if target=='step':
            assert c['kind']=='sequence' and support[0]=='R' and support[-1]=='L'
            assert 'LR' in support and '' not in support
        elif target=='three':
            assert c['kind']=='three' and set(support)=={'L'}
            assert c['start']['state']==[1,-1,-1] and c['end']['state']==[1,1,1]
        else:
            assert c['kind']=='direct' and set(support)=={target},k
    print('OK',len(codes),'sauts, rotations, vols et appuis')
