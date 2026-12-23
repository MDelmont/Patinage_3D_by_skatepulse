"""Modèle de tête pour le Lutz — tous les détails sont des maillages locaux."""
import bpy
from math import cos,sin,pi,exp,sqrt,asin,atan2
from mathutils import Vector

def build_head(parent):
    def mat(name,h,rough=.42,metal=0):
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        def lin(v): return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
        c=tuple(lin(x/255.) for x in bytes.fromhex(h))+(1.,)
        n=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
        m.diffuse_color=c
        m.roughness=rough
        m.metallic=metal
        for key,v in (('Base Color',c),('Roughness',rough),('Metallic',metal)):
            n.inputs[key].default_value=v
        return m
    skin=mat('Peau • joue','C98262',.52)
    inner=mat('Peau • creux','AC5946',.55)
    hair=mat('Brun expresso','281726',.4)
    lock=mat('Brun acajou','3F2631',.39)
    dark=mat('Ébène','180F19',.44)
    brown=mat('Noisette','784027')
    shine=mat('Reflet','FFFFFF')
    white=mat('Ivoire','FFEEE6')
    lip1=mat('Grenat','8D293E',.33)
    lip2=mat('Framboise','BD384A',.32)
    gold=mat('Or champagne','FFC86A',.23,.7)
    gem=mat('Topaze','23DACF',.21,.34)
    coll=parent.users_collection[0] if parent.users_collection else bpy.context.collection
    def grid(name,m,fn,na,nb,periodic=True,flip=False):
        stride=na+int(not periodic)
        v=[Vector(fn(i/na,j/nb))*.001 for j in range(nb+1) for i in range(stride)]
        f=[]
        for j in range(nb):
            for i in range(na):
                a=j*stride+i
                b=j*stride+(i+1)%stride
                face=(a,b,b+stride,a+stride)
                f.append(face[::-1] if flip else face)
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(v,[],f)
        mesh.update()
        mesh.materials.append(m)
        for p in mesh.polygons:p.use_smooth=True
        ob=bpy.data.objects.new(name,mesh)
        coll.objects.link(ob)
        ob.parent=parent
        return ob
    def ball(name,m,p,r,nu=12,nv=8):
        def fn(u,v):
            a=2*pi*u
            b=(v-.5)*3.14
            return (p[0]+r[0]*cos(a)*cos(b),p[1]+r[1]*sin(a)*cos(b),p[2]+r[2]*sin(b))
        grid(name,m,fn,nu,nv)
    def line(name,m,fn,r,n=13,w=6):
        def tube(u,v):
            c=Vector(fn(v))
            t=(Vector(fn(min(1,v+.001)))-Vector(fn(max(0,v-.001)))).normalized()
            a=t.cross(Vector((.012,1.,.04))).normalized()
            b=t.cross(a)
            return c+(r(v) if callable(r) else r)*(a*cos(2*pi*u)+b*sin(2*pi*u))
        grid(name,m,tube,w,n)
    # z, largeur, avancée, occiput. Interpolation cubique.
    shape=[(-25,1,-71,-69),(-23,12,-79,-54),(-15,27,-85,-19),(-3,44,-88,15),(10,56,-90,47),(24,64,-91,71),(39,70,-92,84),(51,75,-94,92),(65,78,-94,98),(80,78,-93,101),(96,78,-96,102),(115,77,-95,99),(134,74,-90,94),(151,67,-80,86),(167,57,-67,75),(181,41,-49,59),(190,24,-29,38),(194,1,1,3)]
    def section(z):
        i=0
        while i<len(shape)-2 and shape[i+1][0]<z: i+=1
        a,b,c,d=shape[max(0,i-1)],shape[i],shape[i+1],shape[min(len(shape)-1,i+2)]
        t=(z-b[0])/(c[0]-b[0])
        return tuple(b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*b[k]-a[k]-3*c[k]+d[k]))) for k in (1,2,3))
    def g(x,y):return exp(-x*x-y*y)
    def relief(x,z):
        x=abs(x)
        return (10*g(x/10,(z-62)/27)+12*g(x/11,(z-42)/9)+6*g((x-10)/6,(z-38)/6)
            -6*g((x-34)/20,(z-74)/12)+3*g((x-44)/21,(z-54)/15)
            +2.6*g((x-32)/23,(z-93)/8)+2.5*g(x/23,(z-16)/12)+2*g(x/17,(z+12)/8))
    def face(a,z):
        w,f,b=section(z)
        x=w*sin(a)
        y=(b+f)/2-(b-f)/2*cos(a)
        if cos(a)>0:
            y-=relief(x,z)
            y-=7.5*sin(a)**2*cos(a)*exp(-((z-68)/62)**2)
        return x,y,z
    def front(x,z,out=.5):
        _,y,_=face(asin(x/section(z)[0]),z)
        return x,y-out,z
    grid('Visage',skin,lambda u,v:face((u-.5)*2*pi-.62*sin((u-.5)*2*pi),-25+219*v),92,76)
    # Iris peints dans une amande légèrement bombée.
    for s in (-1,1):
        def eye(t,v,offset=0):
            x=34+19*t
            h=max(0,1-t*t)
            z=72+3.1*t + (8.5 if v>0 else 6.3)*v*h**.84
            return front(s*x,z,1.05+offset+3.4*h*(1-v*v))
        grid('Amande',white,lambda u,v:eye(2*u-1,2*v-1),20,7,False,s<0)
        def iris(u,v):
            t=(u-.51)*.85
            h=sqrt(max(0,1-((u-.5)*2)**2))
            return eye(t,(v*2-1)*min(1,h*1.25),.65)
        grid('Contour de l’iris',dark,iris,14,7,False,s<0)
        grid('Iris',brown,lambda u,v:tuple(Vector(iris(.06+.88*u,.07+.86*v))+Vector((0,-.32,0))),14,7,False,s<0)
        grid('Pupille',dark,lambda u,v:tuple(Vector(iris(.19+.62*u,.32+.65*v))+Vector((0,-.61,0))),12,5,False,s<0)
        ball('Éclat',shine,Vector(eye(-s*.14,.38,1.8)),(1.95,1.36,1.95),8,5)
        line('Regard',dark,lambda t:eye(2*t-1,1,1.2),lambda t:.3+1.6*t+.6*sin(pi*t),23)
        line('Cils',dark,lambda t:eye(2*t-1,-1,.45),lambda t:.12+.7*t,18)
        p=Vector(eye(.93,1,1.2))
        line('Pointe de cils',dark,lambda t:p+Vector((s*7*t,4*t,4*t*t-2*t)),lambda t:2.1*(1.01-t),7)
        line('Paupière',inner,lambda t:front(s*(18+35*t),79+3*t+8*sin(pi*t),1.2),lambda t:.16+.57*sin(pi*t),14)
        line('Sourcil',hair,lambda t:front(s*(15+42*t),91+6*t+4*sin(1.27*pi*t)+2*sin(pi*t*t),1.1),lambda t:.28+2.55*(1-t*t)+.46*sin(pi*t),21,8)
        line('Narine',inner,lambda t:front(s*(5+7*t),35+sin(pi*t),.78),lambda t:.32+.9*sin(pi*t),7)
        ball('Oreille',skin,(s*75,-.5,62),(11,12,22))
        ball('Oreille • intérieur',inner,(s*81,-4,64),(5.5,8,14))
        ball('Oreille • lobe',skin,(s*79,-5,48),(7,8,9))
        ball('Serti',gold,(s*84,-10,47),(5,5,5))
        ball('Puce',gem,(s*86,-13,47),(3.1,3.2,3.4))
        ball('Perle',white,(s*85,-10,39),(3,3,4))
    def lip(t,v):
        x=t*22
        h=1-t*t
        z=14+3.1*t*t+v*h*((4.2+2.5*exp(-((abs(t)-.3)/.19)**2)) if v>0 else 6.4)
        return front(x,z,.85+(3+1.6*(1-v*v))*h)
    for s,m in ((1,lip1),(-1,lip2)):
        grid('Sourire',m,lambda u,v:lip(2*u-1,s*v),24,6,False,s<0)
    line('Commissure',lip1,lambda t:lip(2*t-1,0),lambda t:.35+.4*sin(pi*t),20)
    # Chevelure prenant la forme d'une calotte peignée vers le chignon.
    def coif(a,t,d=0):
        a0=atan2(sin(a),cos(a))
        start=136+6*sin(a0)-30*sin(a0)**2-111*((1-cos(a0))/2)**2-21*exp(-((abs(a0)-1.27)/.15)**2)-9*exp(-((a0+.26)/.26)**2)
        p0=asin((start-95)/111)
        b=p0+(pi/2-p0)*t
        a=a0+.25*sin(pi*t)
        r=1+(.08*sin(pi*t)**2)
        d-= (10+5*(1-cos(a0)))*exp(-(t/.095)**2)+10*max(0,-cos(a0))*exp(-(t/.21)**2)
        return (88*r*sin(a)*cos(b)+d*sin(a)*cos(b),6-(111*r+d)*cos(a)*cos(b),(111+d)*sin(b)+95)
    grid('Chevelure',hair,lambda u,v:coif(2*pi*u,v*.999),76,23)
    grid('Racine',hair,lambda u,v:coif(2*pi*u,0,(v-1)*15),76,2)
    def nape(u,v):
        a=pi+1.79*(2*u-1)
        z=26+58*(2*u-1)**2+v*80
        x,y,_=face(a,z)
        dr=4-5*exp(-(v/.07)**2)-5*abs(2*u-1)**16
        return x+sin(a)*dr,y-cos(a)*dr,z
    grid('Nuque',hair,nape,40,16,False)
    for j in range(20):
        a=2*pi*j/20
        line('Mèche',lock if j%3==0 else hair,lambda t:coif(a,t*.93,-.7),lambda t:1+sin(pi*t)*1.6,14,5)
    for s in (-1,1):
        p=Vector(coif(s*1.28,.127,-3))
        line('Accroche-cœur',hair,lambda t:p.lerp(Vector((s*78,-22,58)),t)+Vector((s*3*sin(pi*t),-5*sin(pi*t*1.7),0)),lambda t:.1+3.8*(1-t*t),15,7)
    ball('Chignon',hair,(0,87,182),(61,56,54),28,16)
    axis=Vector((0,.73,.68)).normalized()
    side=Vector((1,0,0))
    up=axis.cross(side)
    def chig(a,b,r=0):
        return Vector((0,87,182))+axis*((55+r)*cos(b))+(side*(61+r)*cos(a)+up*(55+r)*sin(a))*sin(b)
    for j in range(11):
        line('Torsade',lock if j%3==0 else hair,lambda t:chig(j*.571+1.55*t,.18+1.93*t,-2),lambda t:1.9+3.1*sin(pi*t),14,6)
    for a,m,r in ((1.85,gold,2.4),(1.96,gem,4),(2.05,gold,1.9)):
        line('Ruban',m,lambda t:chig(2*pi*t,a,3),r,32,7)
    for j in range(13):
        ball('Strass',white if j%2==0 else gold,chig(.48*j,1.96,7),(2.6,2.6,2.6),7,5)
