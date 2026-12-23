"""Artistic ice boots in metres, with ankle origin and explicit rocker contacts."""
import bpy, math
from mathutils import Vector
from math import sin,cos,pi

from rig import ROCKER

def bind_skate(ob,rig,tag):
    """Bind the runner to the foot and the cuff to the lower leg at the ankle."""
    from mathutils import Matrix
    ankle=Vector((.085 if tag=='.G' else -.085,0.,-.862))
    ob.parent=None
    ob.matrix_parent_inverse=Matrix.Identity(4)
    ob.matrix_world=Matrix.Identity(4)
    foot=ob.vertex_groups.new(name='Patin'+tag)
    calf=ob.vertex_groups.new(name='Jambe'+tag)
    for v in ob.data.vertices:
        x,y,z=v.co
        # A long flex zone across the instep lets the eyelets and the leather
        # bend together. The heel, sole and steelwork stay completely rigid.
        front=max(0.,min(1.,-y/.055))
        low=-.044+.016*front+max(0.,-y-.080)*.56
        u=max(0.,min(1.,(z-low)/(.052-low))) if y>-.147 else 0.
        w=u+(.44-.25*front)*u*(1-u)*(2*u-1)
        if w<1.: foot.add([v.index],1.-w,'REPLACE')
        if w>0.: calf.add([v.index],w,'REPLACE')
        v.co+=ankle
    ob.data.update()
    mod=ob.modifiers.new('Cheville • flexion','ARMATURE')
    mod.object=rig
    mod.use_bone_envelopes=False
    mod.use_vertex_groups=True
    mod.use_deform_preserve_volume=False
    return ob

def build_skate(parent,side):
    verts,faces,indices,smooth=[],[],[],[]
    mats=[]
    def mat(name,h,metal=0.,rough=.45):
        name='Patin • '+name
        m=bpy.data.materials.get(name)
        if not m:
            m=bpy.data.materials.new(name)
            col=[int(h[i:i+2],16)/255 for i in [0,2,4]]
            rgba=[((c+.055)/1.055)**2.4 if c>.04045 else c/12.92 for c in col]+[1.]
            m.diffuse_color=rgba
            m.metallic=metal
            m.roughness=rough
            m.use_nodes=True
            p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            for k,v in [('Base Color',rgba),('Roughness',rough),('Metallic',metal)]:
                p.inputs[k].default_value=v
        mats.append(m)
        return len(mats)-1
    snow=mat('Cuir blanc','F7F9FF',.04,.35)
    trim=mat('Passepoil','B1BED2',.15,.42)
    tongue=mat('Languette','D6DFEC',0,.6)
    lace=mat('Lacet','FFFFFF',.02,.52)
    inner=mat('Intérieur','624839',0,.64)
    gold=mat('Or brossé','E2AA55',.67,.24)
    leather=mat('Cuir caramel','9A5636',.08,.42)
    sand=mat('Tranche','C78350',.12,.35)
    dark=mat('Gomme','3B2A31',.12,.57)
    steel=mat('Lame','98B5CB',.67,.23)
    edge=mat('Fil','344864',.52,.23)
    light=mat('Acier poli','DFF3FF',.72,.17)
    def row(pts):
        i=len(verts)
        verts.extend(tuple(p) for p in pts)
        return list(range(i,len(verts)))
    def face(r,c,s=True):
        faces.append(list(r))
        indices.append(c)
        smooth.append(s)
    def band(a,b,c,wrap=True,reverse=False,s=True):
        for i in range(len(a)-(0 if wrap else 1)):
            j=(i+1)%len(a)
            f=[a[i],a[j],b[j],b[i]]
            face(f[::-1] if reverse else f,c,s)
    def tube(path,r,c,n=6,loop=False):
        pts=[Vector(p) for p in path]
        prev=first=axis=None
        for i,p in enumerate(pts):
            v=pts[(i+1)%len(pts)] if loop or i+1<len(pts) else p
            u=pts[i-1] if i or loop else p
            tangent=(v-u).normalized()
            if axis is None: axis=Vector((0,0,1)) if abs(tangent.z)<.87 else Vector((1,0,0))
            b=tangent.cross(axis).normalized()
            axis=b.cross(tangent).normalized()
            new=row([p+r*(cos(j*2*pi/n)*axis+sin(j*2*pi/n)*b) for j in range(n)])
            if prev is None: first=new
            else: band(prev,new,c)
            prev=new
        if loop: band(prev,first,c)
        else:
            face(first[::-1],c,False)
            face(prev,c,False)
    def cyl(y,ry,rx,profile):
        prev=None
        for z,scale,c in profile:
            ring=row([(rx*scale*sin(j*pi/10),y-ry*scale*cos(j*pi/10),z) for j in range(20)])
            if prev is not None: band(prev,ring,c)
            else: face(ring[::-1],c,False)
            prev=ring
        face(prev,c,False)
    # Sole, upper and ankle collar. Each row gives front, rear, half width, toe height, heel lift, taper.
    shape=[
        (179,51,46,-95,34, .18), (182,53,48,-94,34, .18),
        (183,54,49,-91,34,.18), (183,54,49,-85,34,.18),
        (182,53,48,-83,34,.18), (180,52,47,-82,34,.18),
        (184,53,49,-78,33,.18), (185,54,50,-69,31,.18),
        (181,55,50,-60,28,.16), (169,55,49,-52,25,.15),
        (142,56,47,-45,22,.12), (121,56,45,-39,19,.085),
        (102,56,44,-30,16,.04), (88,55,43,-17,13,.02),
        (73,54,43,-1,9,0.), (62,53,43,17,5,0.),
        (54,54,44,36,0,0.), (51,55,45,57,-4,0.),
        (52,57,46,74,-7,0.), (51,56,46,84,-10,0.),
        (49,54,45,88,-11,0.), (46,50,42,90,-12,0.),
        (38,47,38,90,-12,0.), (31,42,33,87,-11,0.),
        (26,36,29,81,-10,0.), (23,32,27,73,-9,0.)
    ]
    def pt(k,t,offset=0):
        i=min(int(k),len(shape)-2)
        u=k-i
        a,b,w,z,h,taper=[(1-u)*a+u*b for a,b in zip(shape[i],shape[i+1])]
        y=(b-a)/2 - (b+a)/2*cos(t)
        x=w*(1+taper*cos(t))*sin(t)
        p=max(0,min(1,(y+109)/106))
        z+=h*p*p*(3-2*p)
        if y < -105:
            z+=min(1,(-y-105)/75)**2*4.5
            x-=side*max(0,(-y-105)/75)**2*3
        return Vector((x+offset*sin(t),y-offset*cos(t),z))
    n=36
    prev=None
    for i in range(len(shape)):
        ring=row([pt(i,j*2*pi/n) for j in range(n)])
        c={0:dark,1:dark,2:leather,3:sand,4:leather,5:gold,6:snow,21:snow,22:snow,23:trim,24:trim,25:trim}.get(i,snow)
        if prev is not None: band(prev,ring,c)
        else:
            # Keep the underside on the shaped sole, including the raised arch.
            for j in range(n//2):
                strip=[ring[j],ring[j+1],ring[-j-1],ring[-j]]
                face(list(dict.fromkeys(strip))[::-1],c,True)
        prev=ring
    for k,r,c in [(4.5,1.05,gold),(19,.85,gold),(18,.45,trim)]:
        tube([pt(k,j*2*pi/n,.02) for j in range(n)],r,c,5,True)
    # Caramel stacked heel, two mounting plates.
    cyl(18,34,32,[(-96,.88,dark),(-93,.9,dark),(-91,.91,sand),(-80,.94,leather),(-78,.95,sand),(-65,1,leather),(-57,1.01,sand)])
    cyl(21,27,24,[(-100,.88,steel),(-99,1.,light),(-96,1.,edge)])
    cyl(-119,49,32,[(-99,.94,steel),(-98,1.,light),(-93,1.,edge),(-90,.90,steel)])
    # Ribbon of stitching and two inset arcs along each quarter.
    for sign in (-1,1):
        for t0,t1,k0,k1,c,r,bow in [(.42,2.77,10.8,17.4,trim,.85,.39),(.48,2.55,11.3,17.4,gold,.52,.33),(.49,3.14,10.8,12.4,trim,.64,.65),(.55,1.72,10.9,5,trim,.54,-.2)]:
            tube([pt(k0+(k1-k0)*u,sign*(t0+(t1-t0)*u-bow*sin(u*pi)),.55) for u in [j/19 for j in range(20)]],r,c,5)
    # Padded tongue, piping, hooks and criss-crossed flat laces.
    def tongue_pt(k,v,lift=0):
        t=(.385+.087*min(1,max(0,(k-10)/3)))*v
        p=pt(k,t)
        nrm=Vector((sin(t),-cos(t),min(2.4,max(0.,(16-k)*.39)))).normalized()
        return p+(1.45+lift)*nrm
    prev=None
    for j in range(22):
        k=10.4+j*.44
        ring=row([tongue_pt(k,l/4) for l in range(-4,5)])
        if prev is not None: band(prev,ring,tongue,False)
        prev=ring
    for sign in (-1,1):
        tube([tongue_pt(10.4+j*.44,sign,0) for j in range(22)],1.2,trim)
    holes=[10.9,11.65,12.45,13.2,13.95,14.73,15.5,16.3,17.12,18.,19.]
    for j,k in enumerate(holes):
        for s in (-1,1):
            p=tongue_pt(k,s,1.)
            t=(tongue_pt(k+.1,s)-tongue_pt(k-.1,s)).normalized()
            l=(tongue_pt(k,s+.05)-tongue_pt(k,s-.05)).normalized()
            g=gold if j>=6 else trim
            tube([p+3.1*(t*sin(m*pi/4)+l*cos(m*pi/4)) for m in range(8)],1.14,g,5,True)
            if j:
                tube([tongue_pt(holes[j-1]*(1-u)+k*u,s*(2*u-1),2.65+(1.4*s)*sin(u*pi)) for u in [m/9 for m in range(10)]],1.61,lace,6)
    tube([tongue_pt(holes[0],j/5,1.6) for j in range(-5,6)],1.65,lace)
    # Smooth steel rocker with front rake. Dimensions in mm.
    def slab(profile,r,c,cc=edge):
        if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(profile,profile[1:]+profile[:1]))<0: profile=profile[::-1]
        l=row([(-r,y,z) for y,z in profile])
        h=row([(r,y,z) for y,z in profile])
        face(l[::-1],c,False)
        face(h,c,False)
        band(l,h,cc,s=False)
    base=[(y*1000,z*1000) for y,z in ROCKER]
    crown=[(-190,-115),(-194,-111),(-188,-110),(-190,-105),(-185,-105),(-186,-100),(-181,-100),(-179,-96),(-176,-101),(-173,-98),(-168,-106),(-164,-112),(-155,-118),(-143,-123),(-120,-126),(-90,-127),(45,-127),(87,-126),(112,-125)]
    slab(base+crown,2,steel,edge)
    slab(base+[(y,z+3.45) for y,z in base[::-1]],2.04,edge,light)
    slab([(y,z+3.45) for y,z in base[2:10]]+[(y,z+5.25) for y,z in base[2:10][::-1]],2.06,light,steel)
    # Uprights with polished edges.
    for y,h,lean in [(21,32,-2),(-85,32,8),(-147,25,-8)]:
        profile=[(y-16,-98),(y+16,-98),(y+11,-102),(y+9+lean*.3,-106),(y+8+lean,-98-h+7),(y+12+lean,-98-h+4),(y+19+lean,-98-h),(y-19+lean,-98-h),(y-12+lean,-98-h+4),(y-8+lean,-98-h+7),(y-9+lean*.3,-106),(y-11,-102)]
        slab(profile,2.95,steel,light)
        slab([(y-10,-99),(y-7,-99),(y-5+lean,-98-h+6),(y-9+lean,-98-h+3)],2.98,light,steel)
    name='Patin droit' if side<0 else 'Patin gauche'
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(a*.001 for a in v) for v in verts],[],faces)
    for m in mats: mesh.materials.append(m)
    for p,c,s in zip(mesh.polygons,indices,smooth):
        p.material_index=c
        p.use_smooth=s
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    (parent.users_collection[0] if parent.users_collection else bpy.context.collection).objects.link(obj)
    obj.parent=parent
    return obj
