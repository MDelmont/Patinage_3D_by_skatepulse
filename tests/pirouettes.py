"""Contrôle des poses et des contacts tels que le lecteur les reçoit."""
from base64 import b64decode
from gzip import decompress
from math import atan2, cos, dist, hypot, isclose, radians, sin, tau
from struct import unpack

def check(lib,rig,load):
    for key,code in [('upright','USp'),('camel','CSp')]:
        assert lib['profiles'][key]==lib['profiles']['sit']
        check_spin(load(lib['moves'][key]),rig,code)

def check_spin(clip,rig,code):
    fps=rig['fps']
    n=clip['n']
    size=10*len(rig['names'])
    raw=unpack('<%df'%(n*(size+6)),decompress(b64decode(clip['data'])))
    def bone(i,k):
        j=i*size+rig['names'].index(k)*10
        return raw[j:j+10]
    def contact(i):
        j=n*size+6*i
        return raw[j:j+6]

    assert clip['code']==code and not clip.get('flight')
    assert clip['start']['state']==[1,1,1] and clip['end']['state']==[-1,-1,1]
    hold=clip['hold']
    assert hold['foot']=='G' and hold['turns']==3
    a,b=(round(fps*hold[k]) for k in ('start','end'))
    assert 0<a<b<n
    assert [round(fps*t) for t,title in clip['phases'] if title.startswith('Tour ')]==[
        a+round(k*(b-a)/3) for k in range(3)]

    # Un seul transfert, sans envol ni second appui avant l'ouverture.
    supports=[]
    for i in range(n):
        contacts=contact(i)
        assert min(contacts[2],contacts[5])>=-.001
        now=''.join(k for k,j in [('G',2),('D',5)] if contacts[j]<.0007)
        if i<=b:assert now=='G',(i,now)
        if not supports or now!=supports[-1]:supports.append(now)
        # Contrôler aussi les poignets pendant la montée et la sortie.
        if i:
            for k in rig['names']:
                prior,current=bone(i-1,k),bone(i,k)
                assert dist(prior[:3],current[:3])<.1,(k,i)
                dot=sum(x*y for x,y in zip(prior[3:7],current[3:7]))
                assert abs(dot)>cos(radians(15)/2),(k,i,dot)
    assert supports==['G','GD','D'],supports

    # Compter les tours sur les orientations, sans se fier aux libellés.
    angles=[]
    for i in range(a,b+1):
        cx,cy,left,_,_,right=contact(i)
        assert left<.0007 and right>.04,(i,left,right)
        assert .035<hypot(cx,cy)<.045,(i,cx,cy)
        hip=bone(i,'Cuisse.G')
        ankle=bone(i,'Patin.G')
        assert hip[2]-ankle[2]>.84,i
        head,root=bone(i,'Tête'),bone(i,'Bassin')
        if code=='USp':
            assert head[2]-root[2]>.55,i
            assert min(bone(i,k)[2] for k in ('Main.G','Main.D'))>head[2]
        else:
            # Vérifier la hauteur du genou libre, même si le patin est haut.
            h,k,f=(bone(i,j+'.D') for j in ('Cuisse','Jambe','Patin'))
            assert k[2]-h[2]>.10 and right>1.2,i
            assert dist(h[:3],f[:3])>.85 and 0<head[2]-root[2]<.11,i
            # En vue de dessus, la jambe prolonge le tronc vers l'arrière.
            trunk=[head[j]-root[j] for j in (0,1)]
            leg=[f[j]-root[j] for j in (0,1)]
            assert sum(a*b for a,b in zip(trunk,leg))<-.95*hypot(*trunk)*hypot(*leg),i
        x,y,z,w=root[3:7]
        angles.append(atan2(2*(w*z+x*y),1-2*(y*y+z*z)))
    delta=[atan2(sin(v-u),cos(v-u)) for u,v in zip(angles,angles[1:])]
    assert all(v>0 for v in delta)
    per_turn=(b-a)//3
    for i in range(3):
        assert isclose(sum(delta[i*per_turn:(i+1)*per_turn]),tau,abs_tol=.001),i
    print('OK',code,'3 tours centres sur le pied gauche puis sortie droite')
