"""Carré au niveau du menton, raie au milieu."""
from chevelure import *

def build(parent):
    c=Coiffe(parent)
    raie=lambda a,v:-3.4*exp(-(sin(a)*sin(pi*(.5+.5*v))*cos(v*pi/2)/.07)**2)*(cos(a)>0)
    c.calotte(lambda a,v:11+raie(a,v)+.6*cos(34*a)*(1-v))
    bas=lambda a:4+15*sm(1.9,pi,abs(a))
    def rideau(d):
        def fn(u,v):
            a=pi+(2*u-1)*2.12;b=abs(atan2(sin(a),cos(a)))
            haut=150-14*sm(1.02,1.6,b)
            z=haut+(bas(b)-haut)*v
            # Suivre le crâne en haut, tomber droit sous son point le plus large.
            p=crane(a,max(z,92),7+d*sm(0,.22,v)+3*sin(pi*v))
            m=(.9*cos(46*a)*sm(.1,.5,v)-7*sm(.74,1,v))/90
            # Un peu d'ampleur devant les boucles d'oreilles.
            large=5*sin(a)*exp(-((z-36)/38)**2)*exp(-(cos(a)/.55)**2)
            return p.x*(1+m)+large,5+(p.y-5)*(1+m),z if z<92 else p.z
        return fn
    c.grille(c.cheveux,rideau(6),96,18,False)
    c.grille(c.cheveux,rideau(1.5),96,18,False)
    for j in range(26):
        a=pi+(2*(j+.5)/26-1)*2.06
        f=rideau(7.5)
        c.ligne(lambda t:V(f((a-pi)/2.12/2+.5,.04+.95*t)),lambda t:.4+2.8*sin(pi*min(1,.08+.9*t)),16,6,c.meche if j%3==0 else c.cheveux)
