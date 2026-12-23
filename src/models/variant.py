"""Grenat. Alternate costume and portrait for the same articulated skater."""
from math import cos, sin, pi, atan2, exp, sqrt
from random import Random
import bpy
from mathutils import Vector as V
try:
    from .figure import Shell, mat
except ImportError:
    from figure import Shell, mat

NAME = "Grenat"


def _ease(a,b,x):
    t=max(0.,min(1.,(x-a)/(b-a)))
    return t*t*(3-2*t)


def _rings(body, count):
    """Keep the original skinned surfaces, extracting them before the trim."""
    data=body.data
    names={g.index:g.name for g in body.vertex_groups}
    components=[]
    # Each foundation starts and ends with a polygon spanning its full ring.
    caps=[f for f in data.polygons if len(f.vertices)==count]
    for i in range(0,len(caps),2):
        first=min(caps[i].vertices)
        end=max(caps[i+1].vertices)+1
        rows=[]
        for j in range(first,end,count):
            row=[]
            for idx in range(j,j+count):
                vertex=data.vertices[idx]
                row.append((vertex.co.copy(),{names[g.group]:g.weight for g in vertex.groups}))
            rows.append(row)
        components.append(rows)
    return components


def _replace(source, shell, skin, rig):
    name=source.name
    bpy.data.objects.remove(source,do_unlink=True)
    return shell.obj(name.split('•')[0]+'• Grenat',skin,rig)


def _mesh(shell,name,head):
    data=bpy.data.meshes.new(name)
    data.from_pydata(shell.v,[],shell.f)
    for m in shell.mats:data.materials.append(m)
    for f,k in zip(data.polygons,shell.mi):
        f.material_index=k
        f.use_smooth=len(f.vertices)==4
    data.update()
    ob=bpy.data.objects.new(name,data)
    head.users_collection[0].objects.link(ob)
    ob.parent=head


def _portrait(head,pal):
    rng=Random(81)
    hair=mat('Grenat • ébène','20141D',0,.52)
    tone=mat('Grenat • acajou','39212A',0,.50)
    detail=mat('Grenat • boucle','4C2B2C',0,.44)
    gold,light,ruby=pal['gold'],pal['light'],pal['ruby']
    replace={
        'Peau • joue':pal['skin'],'Peau • creux':mat('Grenat • contour','693229',0,.56),
        'Brun expresso':hair,'Brun acajou':tone,
        'Topaze':ruby,'Or champagne':gold,'Grenat':mat('Grenat • lèvres','6E172C',0,.37),
        'Framboise':mat('Grenat • sourire','BD4052',0,.41),
        'Noisette':mat('Grenat • iris','A6652E',.05,.34)}
    for ob in list(head.children):
        if ob.name.split('.')[0] in ('Chignon','Torsade','Strass','Ruban','Mèche','Accroche-cœur'):
            bpy.data.objects.remove(ob,do_unlink=True)
            continue
        for k,m in enumerate(ob.data.materials):
            key=m.name.split('.')[0]
            if key in replace:ob.data.materials[k]=replace[key]
        # A rounder lower face and a softer, slightly broader nose. The same
        # warp applies to every feature in the portrait's local frame.
        for v in ob.data.vertices:
            x,y,z=v.co
            lower=exp(-((z-.031)/.044)**2)
            nose=exp(-((z-.041)/.013)**2-(x/.017)**2)*_ease(-.085,-.102,y)
            v.co=(x*(1+.051*lower+.16*nose),y+.004*nose,z+.004*_ease(.025,-.025,z))
        ob.data.update()
    puff=Shell()
    def orb(center,r,m,n=10,k=6):
        def surface(u,j):
            v=(j/k-.5)*3.135
            return center+V((r[0]*cos(u)*cos(v),r[1]*sin(u)*cos(v),r[2]*sin(v))),{}
        puff.grid(n,k+1,surface,m)
    def line(points,r,m,n=6):
        puff.tube([(p,{}) for p in points],r,m,n)
    # Follow the swept hairline without changing the existing head attachment.
    cap=next(o.data for o in head.children if o.name.startswith('Chevelure'))
    for i in range(0,76,3):
        pts=[cap.vertices[76*j+i].co.copy() for j in range(21)]
        line(pts,lambda j:.00025+.0024*sin(pi*j/20),hair if i%4 else tone)
    center=V((0,.052,.214))
    orb(center,(.082,.079,.072),hair,24,13)
    # Fibonacci distribution of overlapping locks, each with a coiled crest.
    for j in range(95):
        z=1-2*(j+.5)/95
        a=2.39996323*j
        normal=V((sqrt(1-z*z)*cos(a),sqrt(1-z*z)*sin(a),z))
        if z<-.55 and normal.y<.2:continue
        pos=center+V((normal.x*.075,normal.y*.072,normal.z*.065))
        R=.017+.009*rng.random()
        color=hair if rng.random()<.54 else tone
        orb(pos,(R,R*.91,R*.97),color,8,5)
        tangent=normal.orthogonal().normalized()
        side=normal.cross(tangent)
        if j%2==0:
            coil=[]
            for i in range(14):
                t=i/13
                c=a+t*2.15*pi
                r=R*(.91-.63*t)
                coil.append(pos+normal*(R*sqrt(1-(r/R)**2))+(tangent*cos(c)+side*sin(c))*r)
            line(coil,lambda i:.0008+.0014*sin(i*pi/13),detail if j%4 else hair,5)
    # Velvet headband, gilt piping, and a fan of marquise-cut stones.
    # Position the band directly against the coiffure's ellipsoid.
    def tiara(a,r=0):
        b=.45+.075*cos(2*a)
        return V(((.091+r)*cos(b)*sin(a),.006-(.115+r)*cos(b)*cos(a),.095+.112*sin(b)))
    for dz,r,m in [(0,.0065,pal['wine']),(.005,.0019,gold),(-.005,.0019,gold)]:
        line([tiara(-pi+i*pi/44)+V((0,0,dz)) for i in range(89)],r,m,8)
    for i in range(-9,10):
        a=i*.141
        p=tiara(a,.007)
        puff.crystal(p,.0034 if i%2 else .0045,{},gold if i%2 else light)
    for k in (-1,1):
        a=k*1.12
        center=tiara(a,.007)
        normal=V((sin(a),-cos(a),.21)).normalized()
        tangent=V((cos(a),sin(a),0))
        up=normal.cross(tangent)
        for j in range(7):
            angle=2*pi*j/7
            d=up*cos(angle)+tangent*sin(angle)
            length=.017+.008*max(0,cos(angle))
            line([center+d*(i/8*length)+normal*.003 for i in range(9)],
                 lambda i:.001+.0035*sin(pi*i/8),gold if j%2 else light)
        orb(center+normal*.005,(.009,.009,.009),ruby)
    _mesh(puff,'Grenat • chignon et diadème',head)


def apply(skin,extras):
    """Redress one freshly built skater. No alterations to the rig or skates."""
    rig=next(o for o in skin.objects if o.type=='ARMATURE')
    def garment(key):
        return next(o for o in skin.objects if o.type=='MESH' and key in o.name)
    p=dict(
        skin=mat('Grenat • peau','8E4B33',0,.53),
        plum=mat('Grenat • velours','370E25',.10,.42),
        wine=mat('Grenat • soie','740D2A',.16,.33),
        fire=mat('Grenat • coquelicot','B11934',.16,.32),
        ruby=mat('Grenat • rubis','E53946',.34,.23,.09),
        gold=mat('Grenat • or','F4B358',.66,.25,.10),
        light=mat('Grenat • ivoire','FFEDCA',.28,.21,.23))
    dark,wine,fire,ruby,gold,light,flesh=(p[k] for k in ('plum','wine','fire','ruby','gold','light','skin'))
    _portrait(extras['Tête'],p)
    hands=garment('Mains')
    hands.data.materials[0]=flesh
    # A new fitted bodice with a symmetrical neckline and sunburst embroidery.
    original=garment('Justaucorps')
    rows,=_rings(original,60)
    suit=Shell()
    def surface(a,z,r=.002):
        i=next((k for k in range(len(rows)-1) if rows[k+1][0][0].z>=z),len(rows)-2)
        A=rows[i][0][0];B=rows[i+1][0][0]
        t=max(0.,min(1.,(z-A.z)/(B.z-A.z)))
        x,b,_=A.lerp(B,t)
        y=rows[i][15][0].lerp(rows[i+1][15][0],t).y-b
        v=_ease(.045,.327,z)
        return V(((x+r)*cos(a),b+(y+r)*sin(a),z)),{'Bassin':1-v,'Buste':v}
    def cloth(u,j):
        z=rows[int(j)][0][0].z
        if z>.511:return flesh
        if z>.49:return dark
        if z>.382:return fire
        if z>.208:return wine
        return dark
    suit.grid(60,len(rows),lambda a,j:rows[j][round(60*a/(2*pi))%60],cloth)
    for h,v,r,c in [(.499,0,.0036,gold),(.485,0,.002,light),(.129,0,.004,gold),(.112,0,.003,ruby)]:
        suit.tube([surface(a,h+v*cos(2*a)) for a in [j*pi/56 for j in range(113)]],r,c,7)
    for a0 in (-pi/2,pi/2):
        for j in range(-6,7):
            path=[]
            for i in range(29):
                t=i/28
                a=a0+j*.22*t**1.3
                z=.303+t*(.16-.045*abs(j)/6)-.045*sin(pi*t)*abs(j)/6
                path.append(surface(a,z,.003))
            suit.tube(path,lambda i:.0009+.0027*sin(i*pi/28),gold if j%2==0 else ruby)
            for i in (13,19,25,28):
                v,w=path[i]
                suit.crystal(v,.0039 if i<28 else .0057,w,light if j%2 else gold)
        for j in range(4):
            path=[]
            for i in range(65):
                t=(i-32)/32
                a=a0+t*pi*.5
                z=.29-.039*j+(.119-.033*j)*t*t
                path.append(surface(a,z,.003))
            suit.tube(path,.002,gold if not j%2 else fire)
            for i in range(2,64,4):
                v,w=path[i]
                suit.crystal(v,.0038,w,light if not j%2 else ruby)
        v,w=surface(a0,.302,.008)
        suit.crystal(v,.017,w,gold)
        suit.crystal(v+V((0,.006*sin(a0),0)),.014,w,ruby)
    _replace(original,suit,skin,rig)
    # Sleeveless shoulders and close-fitting gauntlets.
    original=garment('Manches')
    arms=Shell()
    for rows in _rings(original,24):
        def cloth(u,j):
            z=rows[int(j)][0][0].z
            if z>.206:return flesh
            if z>.172:return gold
            if z>.111:return wine
            if z>-.025:return dark
            if z>-.038:return gold
            return wine
        arms.grid(24,len(rows),lambda a,j:rows[j][round(24*a/(2*pi))%24],cloth,True)
        for j,row in enumerate(rows):
            if j%2:continue
            if -.069<row[0][0].z<.171:
                for i in (0,6,12,18):
                    v,w=row[i]
                    arms.crystal(v,.005,w,light if j%4 else gold)
    _replace(original,arms,skin,rig)
    original=garment('Combinaison')
    legs=Shell()
    for rows in _rings(original,40):
        side=1 if rows[0][0][0].x>0 else -1
        def cloth(u,j):
            z=rows[int(j)][0][0].z
            if z>-.102:return dark
            return wine if side*cos(u)>.918 else dark
        legs.grid(40,len(rows),lambda a,j:rows[j][round(40*a/(2*pi))%40],cloth,True)
        for h in [-2,2]:
            i=((0 if side>0 else 20)+h)%40
            leg=[(row[i][0]+V((.001*side,0,0)),row[i][1]) for row in rows if -.805<row[0][0].z<-.10]
            legs.tube(leg,.0015,gold if h>0 else ruby)
            for v,w in leg[::3]:legs.crystal(v,.0035,w,light)
    _replace(original,legs,skin,rig)
    _petals(skin,rig,p)


def _petals(skin,rig,p):
    """Split peplum. Each open panel follows only the hip and its own thigh."""
    shell=Shell()
    for side in (-1,1):
        leg='Cuisse.G' if side>0 else 'Cuisse.D'
        for panel in range(-2,3):
            def at(u,t):
                a=.49*panel+(.253+.062*t)*u
                tip=.19+.066*(1-(panel/2)**2)-.035*u*u+.011*panel
                z=.129-t*tip
                flare=.034*_ease(.136,.04,z)+.064*t+.006*t*cos(pi*u)
                x=(.134+flare)*cos(a)
                y=(.092+.048*_ease(.132,.040,z)+.037*t)*sin(a)+.01*_ease(.12,.04,z)
                v=_ease(.042,-.13,z)
                return V((x*side,y,z)),{'Bassin':1-v,leg:v}
            for j in range(14):
                for i in range(9):
                    a=shell.add(*at((i-4)/4,j/13))
                    if j and i:
                        face=(a-10,a-9,a,a-1)
                        shell.face(face[::-1] if side>0 else face,p['wine'] if panel%2 else p['fire'])
            shell.tube([at((i-8)/8,1) for i in range(17)],.0026,p['gold'],7)
            shell.tube([at(0,i/16) for i in range(17)],.0016,p['gold'])
            for j in (5,8,11,14,16):
                v,w=at(0,j/16)
                shell.crystal(v,.004+j*.00016,w,p['light'])
    shell.obj('06   /   Basque • pétales',skin,rig)
