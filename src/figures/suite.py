"""Retournements réglables sur les profils de pas, indépendants de trois et tw."""
from functools import lru_cache
from rig import *
from pas import RATE, SPEED, support, body, free_leg, limb, envelope
from croises import arc, height, mix, pose_legs
from transitions import side

LENGTH={'threeEdge':4.,'twEdge':4.}

def card(source,turns):
    # La durée des arcs d'entrée et de sortie est indépendante du nombre de tours.
    duration=round(2.2+.60*turns,2)
    finish=round(duration-1,2)
    title=lambda i:'Tour '+str(i)
    phases=[[0,'Avant extérieur']]+[[round(1+(0 if i==0 else .1+i*.6),2),title(i+1)+' sur '+str(turns)] for i in range(turns)]
    phases.append([finish,'Avant extérieur'])
    marks=[[.5,'Entrée']]+[[round(1.1+.60*(i+.5),2),title(i+1)] for i in range(turns)]+[[duration-.5,'Sortie']]
    step=dict(source['step'],turns=turns,cues=marks,
              detail='Un tour · exercice' if turns==1 else 'Rotation continue en glisse',
              turn='1 tour en glisse' if turns==1 else str(turns)+' tours en glisse')
    return dict(source,duration=duration,phases=phases,code='Tw × '+str(turns),step=step)

@lru_cache(None)
def track_three(f,e):
    # La vitesse le long de la lame s'annule à la pointe du trois.
    # Sans cette inversion, le patin déraperait de côté sous le bassin.
    track=[O.copy()]
    x=y=0.
    for i in range(1601):
        u=(i+.5)/400-2
        turn=sm(-.151,.151,u)
        heading=radians(f*e*(RATE*u+180*turn))
        speed=f*SPEED*cos(pi*turn)/400
        x+=speed*sin(heading)
        y-=speed*cos(heading)
        track.append(V((x,y,0)))
    return track

def three(t,f,e):
    # Même lobe avant et après le sommet. L'inclinaison de la lame
    # s'inverse en même temps que le sens de glisse.
    u=t-2
    turn=sm(-.151,.151,u)
    direction=f*e
    track=track_three(f,e)
    index=int(400*t)
    C=track[index].lerp(track[index+1],400*t-index)
    h=RATE*direction*u
    yaw=h+direction*180*turn
    B=rot(z=yaw)
    axis=rot(z=h)
    bend=envelope(abs(u),.04,.39,.61,1.52)
    apex=1-sm(0,.255,abs(u))
    edge=e*(1-2*turn)*(9+5*bend)
    a,r=support((3.2 if f>0 else -2.05)*apex,edge,blend(-.012,-.115 if f>0 else .069,apex))
    foot=C+B@a
    hips=h+direction*180*sm(-.345,.345,u)
    chest=h+direction*(180*sm(-.63,.454,u)-13)
    # Lisser la trajectoire du bassin à travers le sommet de la trace.
    center=C
    if abs(u)<.32:
        i,j=672,928
        v=(u+.32)/.64
        a0=track[i]
        a1=track[j]
        va=(a0-track[i-1])*400
        vb=(track[j+1]-a1)*400
        center=a0.lerp(a1,sm(0,1,v))+.64*v*(1-v)*((1-v)*va-v*vb)
    root=center+axis@V((e*(.083+.033*bend)*(1-.70*apex),.044*(1-2*sm(-.4,.4,u)),0))
    root.z=blend(height(e),height(-e),sm(-.4,.4,u))-.076*bend+.037*apex
    d=body(root,hips,chest,11+4*bend-5*apex,e*(6+4*bend)*(1-2*sm(-.27,.27,u)),
           17*direction,direction*.12*(1-1.6*apex),.486-.07*apex,.027*bend)
    Q=rot(z=hips)
    reach=free_leg(root-Q@X*H,-1,Q,32+11*bend,12,10,19)
    tuck=envelope(u,-1,-.28,.26,.95)
    angle=Q@rot(18,e*4,-5)
    close=foot+Q@V((-.159,.099,.156))
    free=mix(reach,(close,angle,Q),tuck)
    return pose_legs(d,root,hips,[(foot,B@r,B),free])

def travel(t,f,e,turns):
    # À vitesse de croisière, un tour dure 0,60 s. Une rampe de
    # vitesse à chaque extrémité évite un arrêt entre deux demi-tours.
    span=.6*turns+.2
    u=t-1.
    into=min(u,span-u)
    ramp=120/(600-RATE)
    k=clamp(into/ramp)
    phase=RATE*max(0,into)+(600-RATE)*(ramp*(k**3-.5*k**4)+max(0,into-ramp))
    if u>span/2:phase=turns*360-phase
    d=f*e
    drift=min(0,u)+max(0,u-span)
    C,h=arc(drift,f,e)
    C-=Y*(SPEED*f*max(0,min(span,u)))
    angle=h+d*phase
    B=rot(z=angle)
    w=radians(phase)
    hold=sm(-.45,.12,into)
    fast=sm(0,.205,into)
    flex=envelope(into,-.87,-.47,-.34,.056)
    # L'avant et l'arrière du rocker alternent sous le centre mobile.
    edge=e*blend(9+4*flex,6*cos(w),hold)
    move=f*sin(w)*fast
    touch=blend(-.012,-.092*move,fast)
    a,r=support(2.2*move,edge,touch)
    ankle=C+B@(a+V((e*.066*(1-cos(w))*fast,-f*.056*sin(w)*fast,0)))
    root=C+B@V((e*blend(.083+.027*flex,-.024,hold),blend(.044,.018,hold),0))
    root.z=blend(height(e),.963,hold)-.068*flex
    chest=angle-13*d*(1-hold)
    lean=e*(6+3*flex)*(1-hold)
    dct=d*.12*(1-hold)
    pose=body(root,angle,chest,11+4*flex-8*hold,lean,17*d*(1-hold),dct,.486,.03*flex)
    # Les poignets se rapprochent devant la poitrine, coudes bas.
    for s in (1,-1):
        key=side(s)
        shoulder=pose['Bras'+key].translation
        wrist=pose['Main'+key].translation.lerp(root+B@V((s*.068,-.227,.408+s*.029)),hold)
        M=rot(z=chest)
        elbow=ik(shoulder,wrist,M@V((s*(.32+.25*hold),.88-.64*hold,-.54-.37*hold)),UA,FA)
        pose['Bras'+key]=tr(shoulder,down(elbow-shoulder,M@V((0,-1,.18)),'Y'))
        pose['Avant-bras'+key]=tr(elbow,down(wrist-elbow,M@V((0,-.33,1)),'Y'))
        pose['Main'+key]=tr(wrist,down((wrist-elbow).normalized()*.58+(wrist-shoulder).normalized()*.42-Z*.10,M@V((0,-.2,1)),'Y'))
    free=free_leg(root-B@X*H,-1,B,32+9*flex,12,10,19)
    ready=(ankle+B@V((-.136,.074,.205)),B@rot(28,0,-13),B@rot(z=-11))
    return pose_legs(pose,root,angle,[(ankle,B@r,B),mix(free,ready,hold)])

def pose(t,kind,entry='LFO',turns=3):
    assert entry[0]=='L'
    f=1 if entry[1]=='F' else -1
    e=1 if entry[2]=='O' else -1
    if kind=='threeEdge':return three(t,f,e)
    assert kind=='twEdge' and 1<=turns<=4
    return travel(t,f,e,turns)
