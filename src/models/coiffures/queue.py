"""Queue de cheval haute, attachée par un lien."""
from chevelure import *

ATTACHE=(0,99,146)
def build(parent):
    c=Coiffe(parent)
    c.calotte(lambda a,v:3.6)
    c.peignes(ATTACHE)
    c.boule((0,101,147),(17,13,17))
    c.ligne(lambda t:V((15*cos(2*pi*t),110+3*sin(2*pi*t),150+15*sin(2*pi*t))),5,24,8,c.parure,'Ruban')
    courbe=[V(p) for p in ((0,104,149),(0,136,158),(0,158,128),(0,160,66),(0,150,-4),(0,146,-74))]
    def axe(t):
        k=min(4,int(t*5));u=t*5-k
        a,b,p,q=courbe[max(0,k-1)],courbe[k],courbe[k+1],courbe[min(5,k+2)]
        return .5*(2*b+(p-a)*u+(2*a-5*b+4*p-q)*u*u+(3*b-a-3*p+q)*u**3)
    c.ligne(axe,lambda t:2+25*sin(pi*min(1,.14+.86*t))**.7,34,20)
    for j in range(15):
        a=2*pi*j/15
        def meche(t):
            k=(1+23*sin(pi*min(1,.14+.86*t))**.7)
            return axe(t)+V((k*cos(a+.7*t),.8*k*sin(a+.7*t),.3*k*sin(a)))
        c.ligne(meche,lambda t:.4+3.4*sin(pi*min(1,.1+.9*t)),26,6,c.meche if j%3==0 else c.cheveux)
