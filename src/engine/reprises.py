"""Short links indexed by landing edge and next take-off, independent of turns.

Les deux sauts continuent de bouger pendant la reprise : l'amorti du premier
s'achève pendant que l'appel du second commence. Aucune pose ne se fige.
"""
from rig import *
from transitions import aof, convert, rotate_pose, side, stance, vflat
from membres import SIDES, leg, slerp, transform

def interpolate(a,b,u):
    if u<=0:return a
    if u>=1:return b
    def r(key):return slerp(a[key],b[key],u)
    def p(key):return a[key].translation.lerp(b[key].translation,u)
    P,B,T=p('Bassin'),r('Bassin'),r('Buste')
    d={'Bassin':tr(P,B),'Buste':tr(P+T@Z*.227,T),
       'Tête':tr(P+T@V((0,-.013,.558)),r('Tête'))}
    for s,k in SIDES:
        key='Patin'+k
        def lift(pose):return max(0,pose[key].translation.z-floor(pose[key].to_3x3()))
        def pole(pose):
            start=pose['Cuisse'+k].translation
            n=(pose[key].translation-start).normalized()
            l=pose['Jambe'+k].translation-start
            return (l-n*l.dot(n)).normalized()
        foot,R=p(key),r(key)
        foot.z=floor(R)+blend(lift(a),lift(b),u)
        leg(d,s,k,foot,R,pole(a).lerp(pole(b),u))
        pos=P+T@V((s*SW,0,SZ))
        for name,length in (('Bras',UA),('Avant-bras',FA),('Main',0)):
            A=r(name+k)
            d[name+k]=tr(pos,A)
            pos-=A@Z*length
    return d

class Reprise:
    def __init__(self,a,b,spec,avant,apres):
        """« avant » et « apres » donnent la pose des deux sauts, t depuis le début de la reprise."""
        self.duration=spec['duration']
        self.dos=180 if a.sign==-1 else 0
        self.quantum=round(self.duration*100)
        def suivre(pose,ancre):
            pied='Patin'+side(ancre.foot)
            def locale(t):
                d=pose(t)
                return convert(d,vflat(d[pied].translation),aof(d[pied]))
            return locale
        self.a=suivre(avant,a)
        self.step=spec.get('step',False)
        self.three=spec.get('three',False)
        shift=V((.042,.287,0)) if self.step else O
        arrivee=suivre(apres,b)
        self.b=(lambda t:rotate_pose(arrivee(t),180,shift)) if self.step else arrivee
        if self.step:
            # Back outside right to forward outside left. A heel-to-heel
            # step, with two distinct, parallel tracks during the transfer.
            P=shift*.5+V((-.022,0,.891))
            self.open=transform(stance(1,'glide',-6),P,rot(z=90))
            for s,k in SIDES:
                r=rot(0,5*s,180 if s==1 else 0)
                f=(shift if s==1 else O)+Z*floor(r)
                leg(self.open,s,k,f,r,rot(z=90+53*s)@(-Y))
        elif self.three:
            assert a.foot==b.foot==1 and a.sign!=b.sign
            self.open=stance(1,'rise')
        else:
            assert a.state==b.state
        self.hdg=[0.]
        self.path=[O.copy()]
        for i in range(self.quantum):
            frac=(i+.5)/self.quantum
            w=blend(a.w,b.w,sm(0,1,frac))
            v=blend(a.speed,b.speed,sm(0,1,frac))
            angle=self.hdg[-1]
            vel=Y*v-rot(z=90)@shift*(radians(w)*sm(.36,.65,frac))
            if self.three:
                # The blade reverses its longitudinal velocity at the cusp
                # while the left skate continues to carry the full load.
                turn=sm(.34,.66,frac)
                vel=rot(z=180*turn)@vel*cos(pi*turn)
            self.path.append(self.path[-1]+rot(z=angle+.005*w)@vel*.01)
            self.hdg.append(angle+w*.01)
    def frame(self,i):
        f=i/self.quantum
        spin=0
        t=i*.01
        if self.three:
            spin=180*sm(.34,.66,f)
            if f<.5:d=interpolate(self.a(t),self.open,sm(0,.45,f))
            else:d=interpolate(self.open,self.b(t),sm(.55,1,f))
        elif not self.step:d=interpolate(self.a(t),self.b(t),sm(0,1,f))
        elif f<.5:d=interpolate(self.a(t),self.open,sm(0,.465,f))
        else:d=interpolate(self.open,self.b(t),sm(.535,1,f))
        return rotate_pose(d,self.dos+self.hdg[i]+spin,rot(z=180)@self.path[i])
    def props(self):
        if self.three:return dict(kind='three',pivot=self.duration/2,curve=self.hdg[-1])
        return dict(kind='sequence' if self.step else 'direct',
                    switch=self.duration/2 if self.step else None,curve=self.hdg[-1])
