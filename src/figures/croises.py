"""Croisés, cross rolls et pas sur les pointes, dans le repère du patin gauche.

On place les lames avant de résoudre les genoux. Une pose de bord est
identique à celle du module pas pour permettre le raccord sur la carre.
"""
from rig import *
from pas import RATE, SPEED, support, body, free_leg, limb, envelope

LENGTH={'cross':3.84,'roll':3.60,'toesteps':4.10}

def arc(t,f,e):
    radius=e*SPEED/radians(RATE)
    h=f*e*RATE*t
    a=radians(h)
    return V((radius*(1-cos(a)),-radius*sin(a),0)),h

def timed(u,slow,duration):
    # Intégrale d'une vitesse qui retrouve SPEED aux extrémités.
    x=clamp(abs(u)/duration)
    return u-(1-slow/SPEED)*copysign(duration*(x-x**3+.5*x**4),u)

def blade(p,h,roll=0,pitch=0,rise=0):
    a,r=support(pitch,roll,-.195 if pitch>=40 else -.012)
    B=rot(z=h)
    return p+B@a+Z*rise,B@r,B

def mix(A,B,v,lift=0):
    a,r,k=A
    b,q,j=B
    if v>=1 and not lift:return B
    if v<=0 and not lift:return A
    R=r.to_quaternion().slerp(q.to_quaternion(),v).to_matrix()
    ankle=a.lerp(b,v)
    ankle.z=floor(R)+blend(a.z-floor(r),b.z-floor(q),v)+lift
    return ankle,R,k.to_quaternion().slerp(j.to_quaternion(),v).to_matrix()

def height(e):
    a,_=support(0,9*e,-.012)
    delta=V((e*.083+H,.044,0))-a
    return a.z+sqrt(TH*TH+SH*SH+2*TH*SH*cos(radians(36))-delta.x**2-delta.y**2)

def pose_legs(d,root,hips,feet):
    axis=rot(z=hips)@X
    for s,(end,R,Q) in zip((1,-1),feet):
        hip=root+axis*(s*H)
        knee=ik(hip,end,Q@(-Y),TH,SH)
        limb(d,s,hip,knee,end,R,Q@X)
    return d

def trailing(root,h,s):
    B=rot(z=h)
    return free_leg(root+B@X*(s*H),s,B,32,12,10,19)

def crossover(t,f):
    # Deux poussées dans le même lobe. Le patin qui croise passe
    # devant, même en marche arrière. Sa prise de carre est alors
    # anticipée pour que la poussée en C commence sur la glace.
    C,h=arc(t,f,1)
    B=rot(z=h)
    low=envelope(t,.36,1.53,2.52,3.54)
    press=envelope(t,1.6,2.03,2.13,2.54)
    load=envelope(t,1.34,2.08,2.32,2.96)
    yaw=h+low*7+press*8
    root=C+B@V((.083+.038*low+.042*load,.044-.111*load,0))
    root.z=height(1)-.116*low+.026*press
    gaze=f*(17+(21 if f==1 else 48)*low)
    d=body(root,yaw,h-13*f+low*(25 if f==1 else -37),11+6*low,
           6+5*low,gaze,f*(.12-.22*low),.486+.018*low,.038*press)
    def offset(u,s):
        if s==1:
            return series(u,(1.28,0,0),(1.72,-.039,.028),(2.09,-.217,.16),
                          (2.28,-.097,.236),(2.46,.061,.215),(2.66,.079,.023),(3.16,0,0))
        return series(u,(.65,-.239,.109),(1.14,-.313,-.092),(1.57,-.155,-.36),
                      (1.84,.041,-.378),(2.07,.103,-.261),(2.36,.018,-.227),
                      (2.66,-.146,-.025),(3.04,-.218,.08))
    def foot(s):
        x,y=offset(t,s)
        a,b=offset(t-.005,s)
        c,g=offset(t+.005,s)
        # L'orientation de chaque lame suit sa propre tangente.
        dx=(c-a)*100-f*radians(RATE)*y
        dy=(g-b)*100+f*radians(RATE)*x-f*SPEED
        heading=h+degrees(atan2(f*dx,-f*dy))
        if s==1:
            lift=envelope(t,2.015,2.29,2.36,2.625)
            ankle,r,q=blade(C+B@V((x,y,0)),heading,(9+6*low)*(1-lift),6*lift,.118*lift)
            return ankle,r,q@rot(z=(32 if f<0 else 0)*envelope(t,2.1,2.41,2.62,2.94))
        lift=1-envelope(t,.84 if f<0 else 1.39,1.052 if f<0 else 1.895,2.695,3.02)
        rest=1-envelope(t,.35,.92,3.01,3.51)
        target=blade(C+B@V((x,y,0)),heading,(9+4*low)*(1-lift),12*lift,.135*lift)
        return mix(target,trailing(root,h,-1),rest)
    return pose_legs(d,root,yaw,[foot(1),foot(-1)])

def cross_roll(t,f):
    # Les deux lobes ont des courbures opposées. La seconde lame est
    # presque perpendiculaire à la première au moment de la pose.
    u=t-LENGTH['roll']/2
    v=timed(u,1.63,.93)
    angle=f*69
    P,h=arc(v,f,1)
    delta,g=arc(v,f,-1)
    Q=V((.281,-f*.317,0))+rot(z=angle)@delta
    g+=angle
    A,B=rot(z=h),rot(z=g)
    low=1-sm(.03,1.26,abs(u))
    weight=sm(-.43,.43,u)
    side=1-2*weight
    hips=blend(h,g,sm(-.275,.62,u))
    front=blend(h,g,sm(-.85,.85,u))-13*f*side
    off=.083+.043*low
    root=(P+A@V((off,.044,0))).lerp(Q+B@V((-off,.044,0)),weight)
    root.z=height(1)-.097*low
    d=body(root,hips,front,11+4*low,side*(6+4*low),17*f*side,
           f*.12*side,.486+.017*low,.072*low)
    def foot(s):
        out=u*s
        pivot,axis,other,base=(P,h,Q,g) if s==1 else (Q,g,P,h)
        target=blade(pivot,axis,s*(9+6*low))
        if out<=.016:return target
        # Passage devant en avant, derrière en arrière. Écarter la
        # pointe libre avant de retrouver l'extension de glisse.
        swing=sm(.016,.44,out)
        reach=sm(.54,1.34,out)
        air=other+rot(z=base)@V((s*.286,s*.16*f,0))
        ankle=mix(target,blade(air,base+s*6,0,15,.132),swing,.035*sin(pi*swing))
        end,r,q=mix(ankle,trailing(root,base,s),reach)
        lead=23*envelope(out,.02,.236,.315,.55) if s==1 and f==1 else 0
        return end,r,q@rot(z=lead)
    # Pendant le transfert, le genou suit progressivement la pointe
    # de la seconde lame. Éviter de rapprocher les cuisses trop tôt.
    feet=[foot(1),foot(-1)]
    for i,(ankle,r,q) in enumerate(feet):
        bias=(9 if i==0 else -34)*f*envelope(u,-.41,-.135,.045,.30)
        feet[i]=ankle,r,q@rot(z=bias)
    return pose_legs(d,root,hips,feet)

def toe_steps(t,f,e):
    # Cinq appuis fixes et alternés. Quatre centièmes de seconde
    # de double contact séparent deux phases de simple appui.
    u=t-1.40
    hop=.26
    span=hop*5
    dist=1.04
    out=u-span
    apart=max(-u,out,0)
    glide=sm(0,.82,apart)
    time=timed(min(u,0)+max(out,0),dist,1.12)
    C,h=arc(time,f,e)
    C-=Y*(f*dist*max(0,min(span,u)))
    B=rot(z=h)
    center=1-glide
    rhythm=sin(pi*u/hop)**2*envelope(u,-.19,0,span,span+.19)
    lean=cos(pi*u/hop)*envelope(u,-.30,0,span,span+.30)
    hips=h-5*lean
    root=C+B@V((blend(-.105,.083*e,glide)+.024*lean, .044+.009*center,0))
    root.z=blend(height(e),.977+.033*rhythm,center)
    direct=f*e*glide
    d=body(root,hips,h-13*direct+7*lean,11-5*center,6*e*glide,
           direct*17,.12*direct+.081*lean,.486-.064*center,.123*center)
    def toe(i):
        s=-1 if i%2==0 else 1
        p=V((-.105+s*.105,-f*dist*(i+.5)*hop,0))
        return blade(p,7*s,0,46)
    def foot(s):
        if s==1:
            edge=blade(C,h,e*(9-6*center))
            if u<.02 or out>-.02:return edge
            if u<hop-.02:
                a=sm(.02,hop-.02,u)
                return mix(edge,toe(1),a,.094*sin(pi*a))
            if out>-hop+.02:
                a=sm(-hop+.02,-.02,out)
                return mix(toe(3),edge,a,.094*sin(pi*a))
        else:
            if u<-.02 or out>.02:
                pickup=sm(.02,.42,apart)
                reach=sm(.47,1.18,apart)
                float_foot=blade(C+B@V((-.26,.065,0)),h-7,0,19,.113)
                q=mix(toe(0 if u<0 else 4),float_foot,pickup)
                return mix(q,trailing(root,h,-1),reach)
        # Entre deux poses du même pied, la pointe ne traîne pas.
        for i in range(0 if s<0 else 1,5,2):
            end=(i+1)*hop+.02
            if u<=end:return toe(i)
            if u<(i+2)*hop-.02:
                a=sm(end,(i+2)*hop-.02,u)
                return mix(toe(i),toe(i+2),a,.106*sin(pi*a))
        raise ValueError((s,t))
    return pose_legs(d,root,hips,[foot(1),foot(-1)])

def pose(t,kind,entry='LFO'):
    assert entry[0]=='L' and (kind=='toesteps' or entry[2]=='O')
    t=min(LENGTH[kind],max(0,t))
    f=1 if entry[1]=='F' else -1
    if kind=='cross':return crossover(t,f)
    if kind=='roll':return cross_roll(t,f)
    return toe_steps(t,f,1 if entry[2]=='O' else -1)
