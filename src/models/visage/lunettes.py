"""Montures de lunettes. Sans verres, le lecteur n'affiche pas la transparence."""
from math import *
from chevelure import Coiffe,V

def _monture(parent,contour,r):
    c=Coiffe(parent);m=c.parure
    def plan(x,z):return V((x,-110+.0052*x*x,z))
    for s in (-1,1):
        def cercle(t):
            x,z=contour(2*pi*t);return plan(s*(35+x),70+z)
        c.ligne(cercle,r,44,8,m,'Lunettes')
        bord=max(contour(2*pi*k/64)[0] for k in range(64))+35
        def branche(t):
            a=plan(s*bord,76);b=V((s*88,2,74));fin=V((s*84,22,56))
            return a.lerp(b,t/.8) if t<.8 else b.lerp(fin,(t-.8)/.2)
        c.ligne(branche,r*.9,20,7,m,'Lunettes')
    c.ligne(lambda t:plan(-10+20*t,76+3*sin(pi*t)),r,10,7,m,'Lunettes')

def rondes(parent):_monture(parent,lambda a:(24*cos(a),22*sin(a)),1.5)
def carrees(parent):
    def forme(a):
        k=(abs(cos(a))**5+abs(sin(a))**5)**(-1/5)
        return 25*k*cos(a),17*k*sin(a)
    _monture(parent,forme,2.1)
