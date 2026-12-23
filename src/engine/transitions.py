from rig import *
names=NAMES
def side(s):return '.G' if s==1 else '.D'
def vflat(v):return V((v.x,v.y,0))
def convert(d,p,yaw):
    R=tr(O,rot(z=-yaw))@M.Translation(-p)
    return {k:R@d[k] for k in names}
def rotate_pose(d,angle,offset):
    R=tr(offset,rot(z=angle))
    return {k:R@d[k] for k in names}
def aof(R):return degrees(atan2(R[1][0],R[0][0]))
def wrap(a):return (a+180)%360-180
class Anchor:
    def __init__(self,pose,t,state):
        self.foot=s=state[0]
        self.sign=state[1]
        self.edge=state[2]
        self.state=state
        key='Patin'+side(s)
        d=pose(t)
        dt=.005 if t==0 else -.005
        other=pose(t+dt)
        self.at=vflat(d[key].translation)
        self.heading=aof(d[key])
        self.travel=self.heading+(180 if self.sign==-1 else 0)
        self.speed=(vflat(other[key].translation)-self.at).length/abs(dt)
        self.w=wrap(aof(other[key])-self.heading)/dt
        self.local=convert(d,self.at,self.heading)
        self.orig=d
    def props(self):
        return dict(state=self.state,origin=list(self.at)[:2],angle=self.travel,speed=self.speed,curve=self.w)
def unpack(d):
    out=[]
    for k in names:
        p,q,s=d[k].decompose()
        out.extend((*p,q.x,q.y,q.z,q.w,*s))
    return out
# Fold each stance down to a common support position before the edge change.
def stance(foot,kind='glide',turn=0):
    D={}
    def K(z):return rot(z=z)
    shins={'glide':(.925, .045, 4, .18,.097), 'reach':(.865,.082, 1, .10,.038),
        'step':(.861,.067, 0, .0,0), 'rise':(.970,.024,0,.053,.125),
        'settle':(.888,.058,4,.259,.10)}
    h,shift,edge,trail,lift=shins[kind]
    P=V((-.015*foot,shift,h))
    if kind=='step':P.x=-.093*foot
    pitch=6 if kind=='rise' else (14 if kind in ('reach','step','settle') else 10)
    back=rot(pitch,edge*foot,turn)
    D['Bassin']=tr(P,rot(.4*pitch))
    D['Buste']=tr(P+back@Z*.227,back)
    D['Tête']=tr(P+back@V((0,-.013,.558)),back@rot(-pitch-1,0,turn*.65))
    for s in [1,-1]:
        k=side(s)
        active=s==foot
        F=rot(3.2 if kind=='rise' else 0,edge*s) if active else rot(min(19,1.3*lift*100),0,s*(6 if kind!='step' else 0))
        ankle=V((0,0,floor(F))) if active else V((s*.186,trail,lift+floor(F)))
        D['Patin'+k]=tr(ankle,F)
        hip=P+X*(s*H)
        knee=ik(hip,ankle,V((.07*s,-1,0)),TH,SH)
        for tag,u,v in [('Cuisse',hip,knee),('Jambe',knee,ankle)]:
            D[tag+k]=tr(u,down(v-u,X))
        D['Genou'+k]=tr(knee,down(ankle-hip,X))
        arm=K(turn)
        A=P+back@V((s*SW,0,SZ))
        if kind=='rise':w=V((s*.129,-.36,-.16+.065*s))
        elif kind=='step':w=V((s*.397,-.16-.1*s*foot,-.21+.047*s))
        else:w=V((s*.454,-.135-.097*s*foot,-.095+.075*s))
        W=A+arm@w
        J=ik(A,W,arm@V((s*.32,.56,-1)),UA,FA)
        D['Bras'+k]=tr(A,down(J-A,arm@V((0,-1,.18)),'Y'))
        D['Avant-bras'+k]=tr(J,down(W-J,arm@V((0,-.33,1)),'Y'))
        D['Main'+k]=tr(W,down((W-J).normalized()*.58+(W-A).normalized()*.42-Z*.10,arm@V((0,-.2,1)),'Y'))
    return D
def mix(A,B,u):
    # Interpolate arm rotations with FK, solve knee bends with IK, always project
    # a loaded blade onto the ice using its curved sole, not an ankle-height proxy.
    if u<.000001:return A
    if u>.999999:return B
    D={}
    def rr(k):return A[k].to_quaternion().slerp(B[k].to_quaternion(),u).to_matrix()
    def pp(k):return A[k].translation.lerp(B[k].translation,u)
    P=pp('Bassin');torso=rr('Buste')
    D['Bassin']=tr(P,rr('Bassin'));D['Buste']=tr(P+torso@Z*.227,torso)
    D['Tête']=tr(P+torso@V((0,-.013,.558)),rr('Tête'))
    for s in [1,-1]:
        k=side(s);pat='Patin'+k
        ha,hb=[max(0,d[pat].translation.z-floor(d[pat].to_3x3())) for d in (A,B)]
        R=rr(pat);F=pp(pat);F.z=floor(R)+blend(ha,hb,u)
        hip=P+X*(s*H)
        def pole(d):
            a=d['Cuisse'+k].translation
            n=(d[pat].translation-a).normalized()
            b=d['Jambe'+k].translation-a
            return (b-n*b.dot(n)).normalized()
        J=ik(hip,F,pole(A).lerp(pole(B),u),TH,SH)
        D[pat]=tr(F,R)
        for tag,a,b,l in [('Cuisse',hip,J,TH),('Jambe',J,F,SH)]:
            dv=b-a
            v=rr(tag+k)@X
            D[tag+k]=tr(a,down(dv,v)@M.Diagonal(V((1,1,dv.length/l))))
        D['Genou'+k]=tr(J,D['Cuisse'+k].to_quaternion().slerp(D['Jambe'+k].to_quaternion(),.5).to_matrix())
        A1=P+torso@V((s*SW,0,SZ))
        for tag,l in [('Bras',UA),('Avant-bras',FA),('Main',0)]:
            R=rr(tag+k);D[tag+k]=tr(A1,R)
            A1-=R@Z*l
    return D
class Bridge:
    def __init__(self,a,b):
        self.a=a;self.b=b
        s=a.foot;q=b.foot
        switch=s!=q;turn=a.sign!=b.sign
        self.label='turnstep' if switch and turn else 'step' if switch else 'turn' if turn else 'edge' if a.edge!=b.edge else 'glide'
        self.change=None;self.pivot=None
        self.shift=V((0,0,0));self.spin=q*a.sign
        # Both ankles are in contact at the transfer. Dwell for 80 ms.
        keys=[(0,a.local)]
        start=0
        if switch:
            self.shift=V((-s*.186,0,0));self.change=.74
            keys.extend([(.44,stance(s,'reach',-8*s)),(.70,stance(s,'step',-9*s)),(.78,stance(s,'step',-9*s))])
            start=.78
        if turn:
            self.pivot=start+.84
            keys.extend([(start+.47,stance(q,'settle',self.spin*23)),(self.pivot,stance(q,'rise',0)),(start+1.23,stance(q,'settle',-self.spin*22))])
            self.duration=start+1.80
        elif switch:
            keys.append((start+.39,stance(q,'settle',9*q)))
            self.duration=1.69
        else:
            keys.append((.59,stance(q,'settle',q*12)))
            self.duration=1.19
        keys.append((self.duration,b.local))
        self.keys=[(t,rotate_pose(d,0,self.shift) if switch and t>.78 else d) for t,d in keys]
        self.speed0=a.speed;self.speed1=b.speed
        self.quantum=round(self.duration*100)
        self.path=[O.copy()]
        # A clothoid-like exit and entry remove a sudden change in curvature.
        self.hdg=[0.]
        for k in range(self.quantum):
            t=(k+.5)*.01
            v=blend(a.speed,b.speed,sm(0,self.duration,t))
            curve=a.w*(1-sm(0,.45,t))+b.w*sm(self.duration-.45,self.duration,t)
            # The second blade has a different arc radius. Offset the linear
            # speed so the leading edge matches the next clip at the join.
            if switch and t>self.change:v+=self.shift.x*a.sign*radians(curve)
            h=self.hdg[-1]
            yaw=180*self.spin*self.pivotAngle(t)
            self.path.append(self.path[-1]+rot(z=h+.005*curve+yaw)@(-Y)*(.01*v*cos(radians(yaw))))
            self.hdg.append(h+.01*curve)
    def pivotAngle(self,t):
        return sm(self.pivot-.16,self.pivot+.16,t) if self.pivot else 0
    def frame(self,i):
        t=i/100
        for (u,A),(v,B) in zip(self.keys,self.keys[1:]):
            if t<=v+.00001:break
        d=mix(A,B,sm(u,v,t))
        # The transfer and turn are separate so a lifted foot never bears weight.
        initial=(0 if self.a.sign==1 else 180)
        pivot=self.shift
        w=self.pivotAngle(t)
        angle=self.hdg[i]+initial
        pos=self.path[i]+rot(z=angle)@pivot
        return rotate_pose(d,angle+180*w*self.spin,pos-rot(z=angle+180*w*self.spin)@pivot)
    def props(self):
        return dict(kind=self.label,switch=self.change,pivot=self.pivot,curve=self.hdg[-1])
