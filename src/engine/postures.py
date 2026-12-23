"""Construction de la pose debout et des prises de patin, sans données de mouvement."""
from rig import *
from assemblage import connect
from positions import between

def corps_debout(ankle,blade,bassin,buste,libre):
    """Corps redressé sur la jambe gauche, sans les bras."""
    ankle = ankle+X*.041
    x,y,bend = bassin
    span2=TH*TH+SH*SH+2*TH*SH*cos(radians(bend))
    z=ankle.z+sqrt(span2-(x+H-ankle.x)**2-(y-ankle.y)**2)
    P=V((x,y,z))
    pitch,lean,wind,look = buste
    back=rot(pitch,lean,wind)
    d={'Bassin':tr(P,rot(.64*pitch)),
       'Buste':tr(P+back@Z*.227,back),
       'Tête':tr(P+back@V((0,-.013,.558)),back@rot(-pitch-1,0,look))}
    # La jambe droite balaie l'extérieur, se croise devant le tibia gauche
    # puis remonte avant de s'ouvrir. La pointe libre reste hors de la glace.
    fx,fy,fz,tip,turn = libre
    for k,s,f,r,pole in [
        ('.G',1,ankle,blade,V((.06,-1,0))),
        ('.D',-1,V((fx,fy,fz)),rot(tip,0,turn),V((-.24,-1,0)))]:
        hip=P+X*(s*H)
        knee=ik(hip,f,pole,TH,SH)
        upper,lower=down(knee-hip,X),down(f-knee,X)
        d['Cuisse'+k]=tr(hip,upper)
        d['Jambe'+k]=tr(knee,lower)
        d['Genou'+k]=tr(knee,upper.to_quaternion().slerp(lower.to_quaternion(),.5).to_matrix())
        d['Patin'+k]=tr(f,r)
    return d

def bras_debout(d,mains,curved,paume):
    """Bras ouverts ou en couronne. curved et paume vont de 0 à 1."""
    width,forward,height,asym=mains
    back=d['Buste'].to_3x3()
    P=d['Bassin'].translation
    for s,k in [(1,'.G'),(-1,'.D')]:
        shoulder=P+back@V((s*SW,0,SZ))
        wrist=P+back@V((s*width,forward-.62*s*asym,SZ+height+s*asym))
        pole=back@V((s*(.52+.58*curved),.27,-.88+.67*curved))
        elbow=ik(shoulder,wrist,pole,UA,FA)
        upper=down(elbow-shoulder,back@V((0,-1,.16)),'Y')
        lower=down(wrist-elbow,back@V((0,-1,.32)),'Y')
        direction=(wrist-elbow).normalized()*.60+(wrist-shoulder).normalized()*.40-Z*.06
        direction=direction.lerp(back@V((-s*.89,.05,.41)),curved)
        # La paume s'oriente vers l'intérieur au-dessus du front. Garder sa
        # normale hors de l'axe des doigts évite un retournement du poignet.
        palm=back@V((-.1*s,-1,blend(-.30,.57,paume)))
        hand=down(direction,palm,'Y')
        d['Bras'+k]=tr(shoulder,upper)
        d['Avant-bras'+k]=tr(elbow,lower)
        d['Main'+k]=tr(wrist,hand)

def cuff(ankle,shin,s):
    # Point de contact sur le cuir au-dessus de la cheville. La partie
    # haute de la bottine suit le tibia dans les deux modèles.
    grip=ankle+shin@V((s*.045,0,.048 if s<0 else .024))
    hand=down(shin@(-Z),shin@X*s,'Y')
    return grip-hand@V((0,-.017,-.080)),hand

def hand_on_blade(boot,s):
    # Le talon est côté +Y du patin. La paume se pose sur le flanc de la
    # lame, le pouce vers le patin. Les deux mains se décalent le long du fer.
    grip=boot@V((s*.002,.026 if s>0 else -.031,-.135))
    axis=boot.to_3x3()
    direction=axis@V((0,-.55,-.835))
    hand=down(direction,axis@X*s,'Y')
    return grip-hand@V((0,-.017,-.080)),hand

def prise_laterale(T,i,appui,depart):
    """Bottine saisie sur le côté, puis jambe amenée devant si T le prévoit."""
    if i<=0:return depart
    def K(name):return series(i,*T[name])
    FIRST,RAISE = T['prise'],T['montee']
    # La hanche droite s'ouvre pour laisser le genou se lever devant le buste.
    # Le retour vers l'axe vertical rapproche la jambe de la tête par l'avant.
    if i<=RAISE:
        thigh,flex,spread,tip=K('jambe')
        pitch,lean,wind,roll,dx,dy=K('buste')
    else:
        # Rapprocher la jambe de la verticale depuis la dernière clé du Y.
        u=sm(RAISE,T['fin'],i)
        thigh,flex,spread,tip=(x+y*u for x,y in zip(K('jambe'),T['redresser_jambe']))
        pitch,lean,wind,roll,dx,dy=(x+y*u for x,y in zip(K('buste'),T['redresser_buste']))
    ankle,r=appui
    ankle=ankle+X*.041
    hips=rot(.36*pitch,roll)
    chest=rot(pitch,lean,wind)
    half=hips@X*H
    bend=6+14*sm(0,86,i)*(1-sm(95,RAISE,i))
    span=TH**2+SH**2+2*TH*SH*cos(radians(bend))
    root=V((dx,dy,ankle.z+sqrt(span-(dx+half.x-ankle.x)**2-(dy+half.y-ankle.y)**2)-half.z))
    hip=root+half
    knee=ik(hip,ankle,V((.04,-1,0)),TH,SH)
    a=down(knee-hip,X)
    b=down(ankle-knee,X)
    f=rot(-thigh,0,-spread)
    g=f@rot(flex)
    free=root-half
    joint=free-f@Z*TH
    boot=joint-g@Z*SH
    d={'Bassin':tr(root,hips),'Buste':tr(root+chest@Z*.227,chest),
       'Tête':tr(root+chest@V((0,-.013,.558)),chest@rot(-pitch-3,-.48*lean,-wind*.42)),
       'Cuisse.G':tr(hip,a),'Jambe.G':tr(knee,b),'Genou.G':tr(knee,between(a,b,.5)),
       'Patin.G':tr(ankle,r),'Cuisse.D':tr(free,f),'Jambe.D':tr(joint,g),
       'Genou.D':tr(joint,between(f,g,.5)),'Patin.D':tr(boot,g@rot(tip))}
    for s,k in ((1,'.G'),(-1,'.D')):
        shoulder=root+chest@V((s*SW,0,SZ))
        target,grip=cuff(boot,g,s)
        if s>0:
            reach=V(K('main_G'))
            weight=sm(RAISE+30,T['deux_mains'],i)
        else:
            reach=V(K('main_D'))
            weight=sm(61,FIRST,i)
        wrist=(shoulder+reach).lerp(target,weight)
        pole=V((s*.72,.59,-.76+.41*weight))
        elbow=ik(shoulder,wrist,pole,UA,FA)
        u=down(elbow-shoulder,V((0,-1,.19)),'Y')
        v=down(wrist-elbow,V((.4,-1,-.60)) if s>0 else V((1.4,-1,-.8)),'Y')
        palm=down((wrist-elbow).normalized()+reach.normalized(),V((0,-1,.18)),'Y')
        d['Bras'+k]=tr(shoulder,u)
        d['Avant-bras'+k]=tr(elbow,v)
        d['Main'+k]=tr(wrist,grip if s<0 else between(palm,grip,weight))
    if i<62:return connect(depart,d,sm(0,62,i),1)
    return d

def prise_dorsale(T,i,appui):
    """Lame saisie derrière le dos puis élevée au-dessus de la tête."""
    def K(name):return series(i,*T[name])
    CATCH,TWO,LIFT = T['prise'],T['deux_mains'],T['fin']
    # Extension arrière du buste et de la nuque. Avancer le bassin puis le
    # ramener au-dessus de la lame lorsque les mains élèvent le patin.
    pitch,lean,wind,neck,y,roll=K('buste')
    ankle,r=appui
    ankle=ankle+X*.041
    hips=rot(13*sm(72,LIFT,i),roll)
    chest=rot(pitch,lean,wind)
    half=hips@X*H
    root=V((.042-.008*sm(0,LIFT,i),y,0))
    hip=root+half
    bend=9-3*sm(0,LIFT,i)
    span2=TH**2+SH**2+2*TH*SH*cos(radians(bend))
    root.z=ankle.z+sqrt(span2-(hip.x-ankle.x)**2-(hip.y-ankle.y)**2)-half.z
    hip=root+half
    knee=ik(hip,ankle,V((.04,-1,0)),TH,SH)
    a=down(knee-hip,X)
    b=down(ankle-knee,X)
    # Le genou se déplie à mesure que le patin monte, sans allonger les os.
    thigh,shin,spread,tip=K('jambe')
    f=rot(thigh,0,spread)
    g=rot(shin,0,spread)
    free=root-half
    joint=free-f@Z*TH
    boot=tr(joint-g@Z*SH,g@rot(tip))
    d={'Bassin':tr(root,hips),'Buste':tr(root+chest@Z*.227,chest),
       'Tête':tr(root+chest@V((0,-.013,.558)),chest@rot(neck,0,-wind*.6)),
       'Cuisse.G':tr(hip,a),'Jambe.G':tr(knee,b),'Genou.G':tr(knee,between(a,b,.5)),
       'Patin.G':tr(ankle,r),'Cuisse.D':tr(free,f),'Jambe.D':tr(joint,g),
       'Genou.D':tr(joint,between(f,g,.5)),'Patin.D':boot}
    for s,k in ((1,'.G'),(-1,'.D')):
        shoulder=root+chest@V((s*SW,0,SZ))
        target,grip=hand_on_blade(boot,s)
        if s>0:
            reach=V(K('main_G'))
            weight=sm(76,TWO,i)
        else:
            reach=V(K('main_D'))
            weight=sm(24,CATCH,i)
        if weight>=1:assert (target-shoulder).length<UA+FA,(i,k,(target-shoulder).length)
        wrist=(shoulder+reach).lerp(target,weight)
        pole=V((s*.90,.44-.74*weight,-.63+1.23*weight))
        elbow=ik(shoulder,wrist,pole,UA,FA)
        u=down(elbow-shoulder,V((0,-1,.19)),'Y')
        v=down(wrist-elbow,V((s*.48,-.42,.97)),'Y')
        palm=down((wrist-elbow).normalized()+reach.normalized(),V((0,-1,.31)),'Y')
        d['Bras'+k]=tr(shoulder,u)
        d['Avant-bras'+k]=tr(elbow,v)
        d['Main'+k]=tr(wrist,between(palm,grip,weight))
    return d
