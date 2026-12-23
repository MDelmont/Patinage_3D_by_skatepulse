"""Glisses basses. Appuis exprimés en mètres dans le repère du cercle."""
from rig import *
from pas import RATE, body, support, free_leg
from croises import height, mix, pose_legs
from glisses import DURATION, RADIUS

# Le flanc de la chaussure et le tissu au genou ont leur propre épaisseur.
FLANK=.0518
KNEE=.0478

def pose(t,kind,entry=None,double=False):
    hydro=kind=='hydro'
    slide=kind=='slide'
    assert hydro or slide or kind=='lunge'
    entry=entry or ('LBI' if hydro else 'LFO')
    assert entry in (('LBI',) if hydro else ('LFO','LFI'))
    assert not double or slide
    e=1 if entry[2]=='O' else -1
    direction=-e if hydro else e
    t=min(DURATION,max(0,t))
    u=min(t,DURATION-t)
    low=sm(.18,1.18 if double else 1.56 if slide else 1.94,u)
    line=sm(.31,2,u)
    second=sm(1.18,1.99,u) if double else 0
    start=V((.083*e,.044,height(e)))
    free=free_leg(start-X*H,-1,rot(),32,12,10,19)
    a,r=support(0,e*(9+(19 if hydro else -6 if slide else 1)*low),-.012)
    hips=0
    if hydro:
        # L'épaule intérieure va vers le centre (-X). Le pied libre
        # contourne le mollet par l'arrière avant de gagner l'extérieur.
        hips=-33*low
        root=start.lerp(V((-.164,.27,.456)),low)
        hip=root-rot(z=hips)@X*H
        axis=rot(z=-69)
        end=hip+axis@(rot(72)@(-Z*TH)+rot(81)@(-Z*SH))
        high=(V((-.21,.73,.32)),rot(83,0,-12),rot(z=-12))
        leg=mix(mix(free,high,sm(.16,1.04,u)),(end,axis@rot(101),axis),sm(.79,1.92,u))
        chest,pitch,gaze,up=-72,78,25,.07
    elif slide:
        # Le premier genou arrive avant le second. Une lame porte
        # toujours le corps jusqu'à ce que le genou soit en contact.
        root=start.lerp(V((.028*e,.132,KNEE+sqrt(TH**2-.068**2))),low)
        a.y-=.233*low
        back=rot(126)
        foot=V((0,-.068+sqrt(SH**2-(.169-KNEE)**2),.169))
        b=root-X*H+foot
        b.z=.169
        leg=mix(free,(b,back,rot()),low)
        if double:
            rear=V((root.x+H,root.y+foot.y,.169))
            a,r,_=mix((a,r,rot()),(rear,back,rot()),second)
        chest,pitch,gaze,up=(-33,-14,26,.368) if double else (29,4,-21,.152)
    else:
        root=start.lerp(V((.008*e,.282,.515)),low)
        # Jambe arrière allongée, bout du patin ouvert vers l'extérieur.
        # L'intérieur de la bottine glisse à plat, lame dégagée.
        goal=V((.008*e-H-.128,.282+sqrt(.861**2-.128**2-(.515-FLANK)**2),FLANK))
        leg=mix(free,(goal,rot(0,90,-84),rot(z=-76)),low)
        chest,pitch,gaze,up=-26,-4,20,.17
    shoulders=blend(-13*direction,chest,line)
    lean=blend(6*e,-14 if hydro else 0,low)
    bend=blend(11,pitch,line)+9*(low-line)
    d=body(root,hips,shoulders,bend,lean,blend(17*direction,gaze,line),
           blend(.12*direction,-.054 if hydro else .136,line),.486-.134*second,up*line)
    if hydro:
        # Regard redressé sans casser la nuque. Main intérieure près
        # de la glace, avant-bras décollé et bras opposé en balancier.
        M=rot(bend,lean,shoulders)
        d['Tête']=tr(d['Tête'].translation,M@rot(-bend-1+42*line,-lean*.42,blend(17*direction,gaze,line)))
        for k,reach in [('.D',(-.311,.093,-.353)),('.G',(.431,-.256,.112))]:
            start=d['Bras'+k].translation
            wrist=d['Main'+k].translation.lerp(start+V(reach),line)
            elbow=ik(start,wrist,rot(z=shoulders)@V((-.32 if k=='.D' else .32,.88,-.54)),UA,FA)
            for key,p,q,basis in [('Bras',start,elbow,V((0,-1,.18))),('Avant-bras',elbow,wrist,V((0,-.33,1)))]:
                d[key+k]=tr(p,down(q-p,rot(z=shoulders)@basis,'Y'))
            finger=(wrist-elbow).normalized()*.58+(wrist-start).normalized()*.42-Z*.10
            d['Main'+k]=tr(wrist,down(finger,rot(z=shoulders)@V((0,-.2,1)),'Y'))
    pose_legs(d,root,hips,[(a,r,rot()),leg])
    B=rot(z=direction*RATE*t)
    whole=tr(B@(-X*(RADIUS*e)),B)
    return {k:whole@v for k,v in d.items()}
