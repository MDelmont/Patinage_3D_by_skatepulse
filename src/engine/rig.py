from mathutils import Vector as V, Matrix as M,Quaternion
from math import *
ROCKER=[(.112,-.141),(.085,-.143),(.05,-.1446),(.02,-.145),(-.035,-.145),(-.085,-.1445),(-.115,-.143),(-.138,-.140),(-.153,-.136),(-.166,-.130),(-.177,-.124),(-.185,-.121),(-.195,-.117)]


from bisect import bisect_right
def rot(x=0,y=0,z=0):
    return M.Rotation(radians(z),3,'Z') @ M.Rotation(radians(y),3,'Y') @ M.Rotation(radians(x),3,'X')
O=V((0,0,0)); X=V((1,0,0)); Y=V((0,1,0)); Z=V((0,0,1))
def clamp(x): return max(0.,min(1.,x))
def sm(a,b,t):
    f=clamp((t-a)/(b-a))
    return f*f*(3-2*f)
def blend(A,B,f): return A+(B-A)*f
def series(t,*keys):
    if t<=keys[0][0]:return keys[0][1:]
    if t>=keys[-1][0]:return keys[-1][1:]
    n=bisect_right([x[0] for x in keys],t)-1
    a,b=keys[n],keys[n+1]; h=b[0]-a[0];u=(t-a[0])/h
    def slope(i,k):
        if i<=0 or i>=len(keys)-1:return 0
        A,B,C=keys[i-1:i+2]
        x=(B[k]-A[k])/(B[0]-A[0]);y=(C[k]-B[k])/(C[0]-B[0])
        return 2*x*y/(x+y) if x*y>0 else 0
    return [blend(a[k],b[k],u*u*(3-2*u))+h*u*(1-u)*((1-u)*slope(n,k)-u*slope(n+1,k)) for k in range(1,len(a))]
def tr(p,R):
    A=R.to_4x4()
    A.translation=p
    return A
def floor(R):return max(-(R@V((x,y,z))).z for y,z in ROCKER for x in [-.002,.002])
def ik(a,b,normal,l1,l2):
    D=b-a; d=min(l1+l2-.0001,D.length); D.normalize()
    U=(normal-D*D.dot(normal)).normalized()
    m=.5*(d+(l1*l1-l2*l2)/d)
    return a+D*m+U*sqrt(max(0,l1*l1-m*m))
def down(d,basis,axis='X'):
    z=-d.normalized()
    if axis=='X':
        y=z.cross(basis).normalized();x=y.cross(z)
    else:
        x=basis.cross(z).normalized();y=z.cross(x)
    return M([x,y,z]).transposed()
H=.085; TH=.438; SH=.424; UA=.288;FA=.25; SW=.175; SZ=.447


def bones():
    B={'Bassin':O,'Buste':Z*.227}
    for s,k in [(1,'.G'),(-1,'.D')]:
        B['Cuisse'+k]=X*(s*H);B['Jambe'+k]=X*(s*H)-Z*TH
        B['Bras'+k]=X*(s*SW)+Z*SZ;B['Avant-bras'+k]=X*(s*SW)+Z*(SZ-UA);B['Main'+k]=X*(s*SW)+Z*(SZ-UA-FA)
        B['Genou'+k]=X*(s*H)-Z*TH
        B['Patin'+k]=X*(s*H)-Z*(TH+SH)
    return B

NAMES=[*bones(),"Tête"]
REST=[list(v) for v in bones().values()]+[list(O)]

def armature(c):
    import bpy
    rig=bpy.data.objects.new('01   /   Patineuse • articulations',bpy.data.armatures.new('Squelette'))
    c.objects.link(rig);rig.data.display_type='STICK';rig.show_in_front=False
    bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    for name,p in bones().items():
        eb=rig.data.edit_bones.new(name);eb.head=p;eb.tail=p+Y*.078
    bpy.ops.object.mode_set(mode='OBJECT');rig.select_set(False)
    return rig
