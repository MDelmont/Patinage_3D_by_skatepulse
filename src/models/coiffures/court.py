"""Cheveux courts, volume sur le dessus et côtés dégradés."""
from chevelure import *

def build(parent):
    c=Coiffe(parent)
    def volume(a,v):
        dessus=sm(.34,.78,v)
        return 3+12*dessus+5*dessus*max(0,cos(a))+.9*cos(17*a+5*v)*dessus
    c.calotte(volume)
    # Mèches larges couchées sur le dessus, chacune recouvrant la suivante.
    for rang in range(3):
        for j in range(15):
            x=(j-7)*7.6+3.8*(rang%2);y0=-84+rang*46+.013*x*x
            def fn(t):
                y=y0+62*t;px=x*(1-.10*t)+6*sin(2.2*t+rang)
                k=(px/94)**2+((y-5)/116)**2
                z=95+116*sqrt(max(.05,1-k))
                return V((px,y,z-5*(1-sm(0,.25,t))-6*sm(.7,1,t)+(3-rang)*1.2*sin(pi*t)))
            c.ligne(fn,lambda t:.6+6.2*sin(pi*min(1,.18+.82*t)),12,8,c.meche if (j+rang)%4==1 else c.cheveux)
