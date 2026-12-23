"""Boucles serrées et volumineuses autour de la tête."""
from random import Random
from chevelure import *

def build(parent):
    c=Coiffe(parent);rng=Random(17)
    c.calotte(lambda a,v:17+5*sm(.2,.7,v))
    for j in range(210):
        q=1-2*(j+.5)/210;a=2.39996323*j
        n=V((sqrt(1-q*q)*sin(a),-sqrt(1-q*q)*cos(a),q))
        b=atan2(n.x,-n.y);z=95+100*n.z
        if z<lisiere(b)+9:continue
        d=17+7*rng.random();p=crane(b,min(192,z),d) if z<186 else V((n.x*90,5+n.y*105,186+d+8*n.z))
        r=13+6*rng.random()
        c.boule(p,(r,r*.95,r*.92),9,6,c.meche if j%4==0 else c.cheveux)
        if j%2:continue
        t1=n.orthogonal().normalized();t2=n.cross(t1)
        c.ligne(lambda t:p+n*(r*(.55+.5*t))+(t1*cos(9*t)+t2*sin(9*t))*r*(.86-.62*t),lambda t:.6+1.9*sin(pi*t),14,5,c.meche)
