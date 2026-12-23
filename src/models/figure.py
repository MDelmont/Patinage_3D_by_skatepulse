import bpy,bmesh,random
from rig import *
from head import build_head
from skates import build_skate
def col(h):
    return tuple(((v/255+.055)/1.055)**2.4 if v>10 else v/3294.6 for v in bytes.fromhex(h))+(1.,)
def mat(name,h,metal=0.,rough=.46,em=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    c=col(h);m.diffuse_color=c;m.metallic=metal;m.roughness=rough
    sh=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for k,v in [('Base Color',c),('Metallic',metal),('Roughness',rough),('Emission Color',c),('Emission Strength',em)]:sh.inputs[k].default_value=v
    return m
def empty(name,c):
    o=bpy.data.objects.new(name,None);c.objects.link(o);o.empty_display_size=.035;o.empty_display_type='PLAIN_AXES'
    return o
class Shell:
    def __init__(self):
        self.v=[];self.w=[];self.f=[];self.mi=[];self.mats=[]
    def add(self,p,w):
        self.v.append(tuple(p));self.w.append({w:1} if type(w)==str else w)
        return len(self.v)-1
    def face(self,idx,m):
        if m not in self.mats:self.mats.append(m)
        self.mi.append(self.mats.index(m));self.f.append(idx)
    def grid(self,n,r,func,m,reverse=False,caps=True):
        start=len(self.v)
        for j in range(r):
            for i in range(n):
                u=2*pi*i/n;self.add(*func(u,j))
                if j:
                    v=start+n*j+i;w=start+n*j+(i+1)%n
                    q=(v-n,w-n,w,v)
                    self.face(q[::-1] if reverse else q,m(u+pi/n,j-.5) if callable(m) else m)
        if caps:
            for j in [0,r-1]:
                a=start+j*n;f=tuple(range(a,a+n))
                self.face(f[::-1] if ((j==0)!=reverse) else f,m(0,j) if callable(m) else m)
    def tube(self,points,r,m,n=6):
        T=[]
        for j,(p,weights) in enumerate(points):
            d=(points[min(j+1,len(points)-1)][0]-points[max(j-1,0)][0]).normalized()
            a=(d.orthogonal() if j==0 else T[-1][0]).normalized()
            b=d.cross(a).normalized();a=b.cross(d).normalized()
            T.append((a,b))
        def f(u,j):
            a,b=T[j];p,w=points[j]
            return p+(a*cos(u)+b*sin(u))*(r(j) if callable(r) else r),w
        self.grid(n,len(points),f,m)
    def crystal(self,p,r,w,m):
        a,b,c,d,e,f=[self.add(p+q*r,w) for q in (X,Y,-X,-Y,Z*1.35,-Z*1.35)]
        for i,j in ((a,b),(b,c),(c,d),(d,a)):
            self.face((i,j,e),m);self.face((i,f,j),m)
    def obj(self,name,c,rig):
        me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f)
        for m in self.mats:me.materials.append(m)
        for f,i in zip(me.polygons,self.mi):
            f.material_index=i;f.use_smooth=len(f.vertices)==4
        me.update()
        ob=bpy.data.objects.new(name,me);c.objects.link(ob)
        slots={}
        for i,w in enumerate(self.w):
            for k,v in w.items():
                if v<=.00001:continue
                if k not in slots:slots[k]=ob.vertex_groups.new(name=k)
                slots[k].add([i],v,'REPLACE')
        mod=ob.modifiers.new('Articulations','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=False
        return ob
def spline(prof,steps=3):
    R=[]
    for j in range(len(prof)-1):
        a,b,c,d=[V(prof[min(len(prof)-1,max(0,i))]) for i in range(j-1,j+3)]
        for k in range(steps):
            t=k/steps
            R.append(tuple(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)))
    return R+[prof[-1]]
def build(c,details):
    rng=random.Random(28)
    rig=armature(c)
    skin=mat('Peau • ambre','C98262',0,.49);hose=mat('Collant • satin cannelle','BE7858',.02,.52)
    navy=mat('Velours • minuit','102951',.19,.33)
    deep=mat('Satin • lapis','123568',.21,.32);sea=mat('Satin • lagon','036B8B',.24,.31)
    jade=mat('Satin • paon','069EA7',.23,.32);mint=mat('Cristal • eau','64E3D9',.35,.20,.17)
    pearl=mat('Cristal • nacre','EBFCFD',.29,.21,.24);gold=mat('Galon • champagne','F7C372',.63,.24,.05)
    # Tapered thighs, knees and calves
    legs=Shell()
    for s,k in [(1,'.G'),(-1,'.D')]:
        prof=spline([(-.084,.019,.028,.007),(-.052,.065,.067,.006),(.016,.081,.096,.008),(.09,.082,.09,-.004),(.171,.078,.081,-.008),(.26,.066,.071,-.011),(.336,.055,.061,-.008),(.397,.049,.054,-.003),(.434,.049,.055,-.002),(.469,.046,.048,.002),(.524,.049,.053,.01),(.608,.055,.059,.016),(.667,.05,.052,.016),(.743,.037,.039,.01),(.805,.034,.036,.004),(.858,.034,.033,0),(.88,.02,.02,0)])
        def leg(u,i,dr=0):
            d,rx,ry,cy=prof[i]
            w=sm(TH-.062,TH,d);v=sm(TH,TH+.062,d);h=1-sm(-.08,-.002,d)
            return V((s*H+(rx+dr)*cos(u),cy+(ry+dr)*sin(u),-d)),{'Cuisse'+k:1-w-h,'Genou'+k:w-v,'Jambe'+k:v,'Bassin':h}
        def fabric(u,i):
            d=prof[round(i)][0]
            if d<.04: return navy
            if (s*cos(u))>.968:return sea
            if d>.762:return sea
            return navy
        legs.grid(40,len(prof),leg,fabric,True)
        ip=[i for i,a in enumerate(prof) if .054<=a[0]<=.811]
        for j in [-1,1]:
            arc=[leg((pi if s<0 else 0)+j*.176,i,.0017) for i in ip]
            legs.tube(arc,.0016 if j<0 else .0021,mint if j<0 else gold,6)
        for i in ip:
            if i%2:continue
            u=(0 if s>0 else pi)+.05*sin(pi*i/4)
            p,w=leg(u,i,.0022)
            legs.crystal(p,.0032,w,pearl if i%4 else gold)
        for n in [41,42]:
            if n<len(prof):
                legs.tube([leg(a*2*pi/36,n,.001) for a in range(37)],.0018,gold if n==41 else mint)
    legs.obj('02   /   Combinaison • jambes et galons',c,rig)
    body=Shell()
    prof=spline([(-.081,.089,.056,.017),(-.052,.144,.084,.013),(.002,.167,.113,.009),(.049,.162,.109,.007),(.106,.142,.094,.003),(.174,.113,.083,0),(.208,.112,.084,.001),(.262,.123,.093,0),(.304,.139,.108,-.009),(.35,.152,.117,-.014),(.382,.158,.113,-.012),(.415,.164,.099,-.005),(.442,.19,.088,.001),(.465,.181,.079,.003),(.485,.132,.068,.007),(.498,.08,.056,.005),(.511,.052,.049,.002),(.54,.048,.047,-.006),(.574,.045,.045,-.014),(.602,.048,.043,-.014)])
    def wb(z):
        f=sm(.045,.327,z)
        return {'Bassin':1-f,'Buste':f}
    def bod(u,i):
        z,x,y,b=prof[i]
        return V((x*cos(u),y*sin(u)+b,z)),wb(z)
    def cloth(u,j):
        z=prof[round(j)][0];h=z-.09*cos(u+.51)-.018*sin(2*u)
        if z>.511:return skin
        if z>.497:return navy
        if h>.396:return sea
        if h>.315:return deep
        return navy
    body.grid(60,len(prof),bod,cloth)
    def surface(u,z,dr=.002):
        i=next((i for i in range(len(prof)-1) if prof[i+1][0]>=z),len(prof)-2)
        p,w=bod(u,i);q,w=bod(u,i+1)
        return p.lerp(q,clamp((z-p.z)/(q.z-p.z)))+V((dr*cos(u),dr*sin(u),0)),wb(z)
    for idx in range(5):
        h=[.118,.127,.319,.393,.493][idx]
        def height(u):
            return h+([.024,.024,.094,.09,.005][idx])*cos(u+.51)+(.018 if idx in [2,3] else .002)*sin(2*u)
        pts=[surface(u,height(u)) for u in [j*pi/56 for j in range(113)]]
        body.tube(pts,[.004,.0015,.002,.0016,.003][idx],gold if idx!=3 else mint)
        if idx in [2,3]:
            for j in range(0,112,2):
                u=j*pi/56
                p,w=surface(u,height(u)-.009,.003)
                body.crystal(p,.0035 if j%4 else .005,w,pearl if j%4 else gold)
    for i in range(360):
        u=rng.random()*2*pi; z=rng.gauss(.315,.045)+.09*cos(u+.51)+.018*sin(2*u)
        if .158<z<.48:
            p,w=surface(u,z,.0025);body.crystal(p,rng.uniform(.0015,.0044),w,rng.choice([gold,mint,pearl]))
    for a in range(5):
        path=[]
        for j in range(50):
            t=j/49
            path.append(surface(-.45-t*1.91+.145*a*sin(pi*t),.423-t*(.258-.025*a)+.027*sin(pi*t),.003))
        body.tube(path,.0018,gold if a%2==0 else mint)
    body.obj('03   /   Justaucorps • broderies',c,rig)
    sleeves=Shell();hands=Shell()
    for s,k in [(1,'.G'),(-1,'.D')]:
        prof=spline([(-.045,.012,.014,0),(-.037,.035,.038,0),(-.017,.053,.055,0),(.016,.057,.058,0),(.087,.052,.051,.003),(.165,.0445,.045,.002),(.223,.037,.038,.001),(.265,.034,.035,0),(.287,.035,.036,0),(.31,.035,.036,0),(.36,.039,.039,0),(.408,.035,.036,0),(.466,.026,.029,0),(.515,.023,.024,0),(.542,.024,.023,0)])
        def arm(u,i,dr=0):
            d,rx,ry,cy=prof[i]
            f=sm(UA-.044,UA+.044,d)
            return V((s*SW+(rx+dr)*cos(u),cy+(ry+dr)*sin(u),SZ-d)),{'Bras'+k:1-f,'Avant-bras'+k:f}
        def sleeve(u,j):
            d=prof[round(j)][0]
            if d>.516:return navy
            if d>.503:return gold
            if d>.478:return jade
            if d>.425:return sea
            if d>.35:return deep
            if d<.028+.022*cos(u+.12):return deep if s<0 else jade
            return navy
        sleeves.grid(24,len(prof),arm,sleeve,True)
        for j in range(2):
            pts=[]
            for l in range(3,len(prof)):
                u=l*.108*s+2.67*j
                p,w=arm(u,l,.001);pts.append((p,w))
                if (l%2)==1:sleeves.crystal(p,.0037,w,pearl)
            sleeves.tube(pts,.00145,gold if j else jade)
        base=V((s*SW,0,SZ-UA-FA))
        hand='Main'+k
        prof=spline([(-.014,.016,.018,0),(.006,.022,.021,0),(.043,.032,.019,.001),(.069,.033,.016,0),(.082,.03,.013,0),(.088,.022,.009,-.002)],2)
        def palm(u,i):
            d,x,y,b=prof[i]
            return base+V((x*cos(u),y*sin(u)+b,-d)),hand
        hands.grid(18,len(prof),palm,skin,True)
        for f in range(4):
            px=(f-1.5)*.015;L=[.067,.079,.073,.055][f]
            off=[0,-.004,-.011,-.014][f]
            pts=[]
            for i in range(10):
                u=i/9
                pts.append((base+V((s*px*(1+.31*u),-.003+.003*sin(u*pi)+off*u*u,-.072-u*L)),hand))
            hands.tube(pts,lambda i:.0086*(1-.26*i/9)*[1,1,1,1,1,1,1,1,.92,.44][i],skin,9)
        hands.tube([(base+V((-s*x,y,-z)),hand) for x,y,z in [(0,0,.03),(.021,-.007,.048),(.032,-.01,.058),(.039,-.012,.07),(.045,-.015,.084),(.049,-.016,.093),(.049,-.016,.097)]],lambda i:[.014,.014,.013,.011,.01,.009,.005][i],skin,10)
    sleeves.obj('04   /   Manches • strass',c,rig)
    hands.obj('05   /   Mains',c,rig)
    from skates import bind_skate
    extras={}
    for s,k in [(1,'.G'),(-1,'.D')]:
        e=empty('Pose'+k,c)
        ob=build_skate(e,s)
        bind_skate(ob,rig,k)
        bpy.data.objects.remove(e,do_unlink=True)
    e=empty('Tête',details);build_head(e);extras['Tête']=e
    return rig,extras
