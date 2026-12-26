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
    codes=set();entrees=set()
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
                debut=round(100*(spec['entree']['duree']+spec['entree']['reprise'])) if 'entree' in spec else 0
                assert all(contact(m,i)==support for i in range(debut,take+1)),code
            _,tilt=orientation(p,take-20,'Patin.'+('G' if support=='L' else 'D'))
            assert (tilt>0)==(spec['start'] in ('LBO','LFO')),code
            # Include the rotation of the pelvis on the tracing at lift-off
            # and the check just after landing. Do not equate this with airtime.
            angles=[orientation(p,i,'Bassin')[0] for i in range(take-18,land+9)]
            steps=[atan2(sin(b-a),cos(b-a)) for a,b in zip(angles,angles[1:])]
            assert abs(sum(steps)/tau-count)<.08,(code,sum(steps)/tau)
            assert min(steps[18:-8])>0,code
            if 'link' in spec:
                assert c['catch']['anchor']['state']==[1 if x in 'LFO' else -1 for x in spec['start']]
            # L'entrée : le bon pied, une lame toujours sur la glace, aucun à-coup avant l'appel.
            entree=spec.get('entree')
            if entree:
                assert c['start']['state']==[1 if x in 'LFO' else -1 for x in entree['depart']],code
                assert contact(m,0)==entree['depart'][0] and all(contact(m,i) for i in range(take+1)),(code,'entrée en l\'air')
                fin=round(100*(entree['duree']+entree['reprise']))
                assert contact(m,fin)==support,code
                assert 'catch' not in c or c['catch']['t']>=fin/100,(code,'une combinaison ne doit pas couper l\'entrée')
                for nom,limite in (('Bassin',4),('Tête',4),('Patin.G',12),('Patin.D',12)):
                    j=10*rig['names'].index(nom)
                    q=[p[stride*i+j:stride*i+j+3] for i in range(fin+1)]
                    pire=max(1000*sum((x-2*y+z)**2 for x,y,z in zip(*t))**.5 for t in zip(q,q[1:],q[2:]))
                    assert pire<limite,(code,'à-coup dans l\'entrée',nom,round(pire,1))
                entrees.add((entree['pas'],entree['depart']))
            assert c['release']['anchor']['state']==c['end']['state']
    assert len(entrees)==6,('deux familles ont la même entrée',entrees)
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
    # Dans une combinaison, le corps ne s'arrête pas au passage d'un saut à la
    # reprise puis au saut suivant : la vitesse verticale reste continue.
    poses={k:frames(load(lib['moves'][k]))[0] for k in jumps}
    cartes={k:load(lib['moves'][k]) for k in jumps}
    reprises={k:frames(load(v))[0] for k,v in lib['transfers'].items()}
    # Le poids du corps avance aussi sans bond ni recul, de la réception à l'appel suivant.
    noms=rig['names'];poids=[('Bassin','Bassin',0,.142),('Buste','Tête',.36,.324),('Tête','Tête',0,.08)]
    for s in ('.G','.D'):
        poids+=[(a+s,b+s,.45,m) for m,a,b in ((.1,'Cuisse','Jambe'),(.045,'Jambe','Patin'),(.027,'Bras','Avant-bras'),(.016,'Avant-bras','Main'))]
        poids+=[('Patin'+s,'Patin'+s,0,.034),('Main'+s,'Main'+s,0,.007)]
    poids=[(10*noms.index(a),10*noms.index(b),f,m/.98) for a,b,f,m in poids]
    def allures(p,debut,fin):
        C=[[sum(m*(p[stride*i+a+e]*(1-f)+p[stride*i+b+e]*f) for a,b,f,m in poids) for e in (0,1)] for i in range(debut,fin+1)]
        return [100*((v[0]-u[0])**2+(v[1]-u[1])**2)**.5 for u,v in zip(C,C[1:])]
    paires=0;pire=0;secousse=0
    for a,ca in cartes.items():
        for b,cb in cartes.items():
            nom='@'+(jumps[a].get('arrival') or ca['landing'])+'-'+(jumps[b].get('departure') or jumps[b]['family'])
            r=reprises.get(nom)
            if r is None:continue
            paires+=1
            i,j=round(100*ca['release']['t']),round(100*cb['catch']['t'])
            fin=len(r)//stride-1
            def vz(p,i):return 100*(p[stride*(i+1)+2]-p[stride*i+2])
            # Même instant des deux côtés : le freinage normal d'une réception haute ne compte pas.
            ecart=max(abs(vz(r,0)-vz(poses[a],i)),abs(vz(poses[b],j-1)-vz(r,fin-1)))
            pire=max(pire,ecart)
            if load(lib['transfers'][nom])['kind']=='direct':
                pas=allures(poses[a],i-8,i)+allures(r,0,fin)+allures(poses[b],j,round(100*cb['flight'][0][0]))
                pas=[sum(pas[n:n+4])/4 for n in range(len(pas)-3)]
                k=max(abs(v-u) for u,v in zip(pas,pas[3:]));secousse=max(secousse,k)
                assert k<.35,('Tremblement dans la combinaison',ca['code'],cb['code'],round(k,2))
            assert ecart<.15,('Arrêt brusque dans la combinaison',ca['code'],cb['code'],round(ecart,2))
    print('OK',paires,'combinaisons sans arrêt, écart de vitesse au pire %.2f m/s, secousse %.2f'%(pire,secousse))
    print('OK',len(codes),'sauts, rotations, vols et appuis')
