"""Evening rink architecture. The central 30 × 54 m ice sheet is intentionally separate."""
import bpy, math, random
from math import sin, cos, pi
from mathutils import Vector

def build_rink(collection):
    rng=random.Random(631)
    materials={}
    def surface(name,c,rough=.44,metal=.08,e=0):
        name='Gala • '+name
        if name in materials: return materials[name]
        m=bpy.data.materials.new(name)
        rgba=[int(c[i:i+2],16)/255 for i in (0,2,4)]
        rgba=[((a+.055)/1.055)**2.4 if a>.04045 else a/12.92 for a in rgba]+[1.]
        m.diffuse_color=rgba
        m.roughness=rough
        m.metallic=metal
        m.use_nodes=True
        p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        for k,v in [('Base Color',rgba),('Roughness',rough),('Metallic',metal),('Emission Color',rgba),('Emission Strength',e)]:
            p.inputs[k].default_value=v
        materials[name]=m
        return m
    dark=surface('Encre','0F203A',.51,.06,.12)
    edge=surface('Ardoise','253D58',.38,.25,.1)
    wall=surface('Bande','233D58',.48,.08,.14)
    shadow=surface('Joints','152F4A',.6,.05,.17)
    steel=surface('Acier bleui','456783',.36,.34,.19)
    ice=surface('Bleu givré','90DDFB',.28,.15,.83)
    dim=surface('Bleu de veille','508FAB',.28,.18,.45)
    gold=surface('Champagne','D9B889',.28,.43,.45)
    pale=surface('Lumière polaire','C9F0FF',.25,.04,1.55)
    warm=surface('Lumière ambrée','FFE0A4',.29,.07,1.23)
    dots=[ice,pale,warm,dim,dim,steel]
    # Perimeter nodes of four continuously joined straights and circular quadrants.
    path=[]
    for q,(x,y) in enumerate([(8,20),(-8,20),(-8,-20),(8,-20)]):
        n=7
        for j in range(n):
            t=(q+j/n)*pi/2
            normal=Vector((cos(t),sin(t),0))
            path.append((Vector((x,y,0))+7.*normal,normal))
        normals=[(0,1,0),(-1,0,0),(0,-1,0),(1,0,0)]
        normal=Vector(normals[q])
        L=16 if q%2==0 else 40
        n=10 if q%2==0 else 24
        tang=Vector((-normal.y,normal.x,0))
        for j in range(n):
            path.append((Vector((x,y,0))+7.*normal+L*j/n*tang,normal))
    N=len(path)
    up=Vector((0,0,1))
    def pos(k,d,z):
        j=math.floor(k)
        a,b=path[j%N]
        c,g=path[(j+1)%N]
        return (a+b*d).lerp(c+g*d,k-j)+up*z
    objs=[]
    def group(name):
        pts=[]; faces=[]; mats=[]; keys={}
        def add(m,*vs):
            if m not in keys: keys[m]=len(keys)
            faces.append(tuple(range(len(pts),len(pts)+len(vs))))
            pts.extend(vs)
            mats.append(keys[m])
        def strip(a,z,b,w,m):
            for i in range(N):
                add(m,pos(i,a,z),pos(i,b,w),pos(i+1,b,w),pos(i+1,a,z))
        def finish():
            data=bpy.data.meshes.new(name)
            data.from_pydata(pts,[],faces)
            for m in keys: data.materials.append(m)
            data.polygons.foreach_set('material_index',mats)
            data.update()
            ob=bpy.data.objects.new(name,data)
            collection.objects.link(ob)
            objs.append(ob)
        return add,strip,finish
    add,strip,finish=group('Piste • Bande et main courante')
    # Bevelled pressed-metal base, impact panels, recessed light rail and rounded top cap.
    rows=[(.004,-.11),(.004,.045,dark),(-.012,.059,steel),(-.012,.105,edge),
          (.003,.117,dim),(.003,.128,ice),(.013,.146,steel),(.013,.818,wall),
          (.009,.827,shadow),(.009,.834,gold),(.009,.858,wall),
          (.005,.867,dark),(.005,.890,ice),(.005,.914,dark),(-.018,.925,edge),
          (-.018,.973,edge),(-.008,.985,steel),(.003,.989,gold),(.16,.989,edge),
          (.18,.974,steel),(.18,.83,dark),(.18,0,dark)]
    for (a,z,*_), (b,w,m) in zip(rows,rows[1:]): strip(a,z,b,w,m)
    for i in range(0,N,2):
        add(shadow,pos(i-.004,.010,.146),pos(i-.004,.010,.819),pos(i+.004,.010,.819),pos(i+.004,.010,.146))
    finish()
    add,strip,finish=group('Tribune • Balustrades')
    rows=[(.16,0),(.93,.02,dark),(.93,1.086,dark),(.93,1.104,steel),(.93,1.12,edge),
          (1.84,1.12,dark),(1.84,1.335,edge),(1.84,1.346,dim),(1.84,1.366,steel),
          (2.43,1.366,dark),(2.43,1.61,dark),(2.43,1.647,edge),(2.46,1.662,steel),
          (2.85,1.662,edge),(2.85,1.89,dark),(2.85,1.9,gold),(3.5,1.9,shadow)]
    for (a,z,*_), (b,w,m) in zip(rows,rows[1:]): strip(a,z,b,w,m)
    finish()
    add,strip,finish=group('Tribune • Panneaux de scène')
    # Broad, gently shaded blue folds behind the low balustrade.
    shades=['172B45','1A314B','1C3652','1F3B59','234060','264667','2A4B6D','2D5073','31567A','355B80','386087','3C658D']
    z=[1.83,2.14,2.44,2.78,3.15,3.55,3.99,4.47,5.0,5.6,6.31,7.11,9.12]
    tone=[]
    for a,b in zip(shades,shades[1:]):
        tone += [a,''.join('%02X'%((int(a[i:i+2],16)+int(b[i:i+2],16))//2) for i in [0,2,4])]
    tone.append(shades[-1])
    levels=[surface('Azur %02d'%(j+1),c,.58,.04,.16) for j,c in enumerate(tone)]
    z=[h for a,b in zip(z,z[1:]) for h in (a,(a+b)*.5)]+[z[-1]]
    for i in range(N):
        # The value shifts by at most one shade from panel to panel.
        delta=[0,0,1,0][i%4]
        for j in range(len(z)-1):
            m=levels[min(len(levels)-1,j+delta)]
            add(m,pos(i,3.46,z[j]),pos(i,3.46,z[j+1]),pos(i+1,3.46,z[j+1]),pos(i+1,3.46,z[j]))
        add(shadow,pos(i-.004,3.43,1.88),pos(i-.004,3.43,9.1),pos(i+.004,3.43,9.1),pos(i+.004,3.43,1.88))
    strip(3.35,8.96,3.35,9.04,edge)
    strip(3.35,9.04,3.35,9.11,dim)
    strip(3.35,9.11,3.35,14.,dark)
    finish()
    add,strip,finish=group('Tribune • Nervures')
    for i in range(0,N,2):
        q=1.1
        for low,high,rad,m in [(-.22,-.052,3.41,shadow),(-.052,.049,3.04,edge),(.049,.062,3.02,steel),(.062,.16,3.22,shadow)]:
            add(m,pos(i+low,rad,1.81),pos(i+low+q,rad,9.1),pos(i+high+q,rad,9.1),pos(i+high,rad,1.81))
        add(dark,pos(i-.052,3.41,1.81),pos(i-.052+q,3.41,9.1),pos(i-.052+q,3.04,9.1),pos(i-.052,3.04,1.81))
        add(steel,pos(i+.052,3.04,1.81),pos(i+.052+q,3.04,9.1),pos(i+.052+q,3.39,9.1),pos(i+.052,3.39,1.81))
    finish()
    add,strip,finish=group('Tribune • Points de lumière')
    def glow(k,d,z,r,m):
        p=pos(k,d,z)
        along=(pos(k+.001,d,z)-p).normalized()
        pts=[p+r*(cos(j*pi/4)*up+sin(j*pi/4)*along) for j in range(8)]
        add(m,*pts)
    for i in range(N):
        if i%2==1:
            for j in range(3): glow(i+.39+.104*j,2.41,1.53,.014,dim if j!=1 else ice)
        for j in range(rng.randint(2,5)):
            k=i+rng.uniform(.06,.92)
            z=2.84+4.15*pow(rng.random(),.69)
            r=.014+.049*rng.random()**2
            m=rng.choice(dots)
            glow(k,2.87,z,r,m)
    finish()
    return objs
