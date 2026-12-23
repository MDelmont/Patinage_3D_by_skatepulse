"""Tresse à trois brins dans le dos."""
from chevelure import *

ATTACHE=(0,104,86)
def build(parent):
    c=Coiffe(parent)
    c.calotte(lambda a,v:4)
    c.peignes(ATTACHE,n=46)
    c.boule((0,103,84),(20,13,18))
    def axe(t):return V((0,114+22*sin(pi*min(1,t*1.1)*.6),84-196*t))
    for k in range(3):
        def brin(t):
            a=2*pi*(t*4.5+k/3);r=1-.45*t
            return axe(t)+V((14*r*sin(a),7.5*r*sin(2*a),0))
        c.ligne(brin,lambda t:(10.5-4.6*t)*sm(0,.05,t+.02),84,9,c.meche if k==1 else c.cheveux)
    c.ligne(lambda t:axe(.985)+V((8*cos(2*pi*t),8*sin(2*pi*t),0)),3.4,16,7,c.parure,'Ruban')
    for j in range(7):
        a=2*pi*j/7
        c.ligne(lambda t:axe(.99)+V((cos(a)*(3+7*sin(pi*t*.8)),sin(a)*(3+6*sin(pi*t*.8)),-30*t)),lambda t:.4+4*(1-t),7,6)
