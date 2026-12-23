from rig import *
import numpy as np
names=NAMES
def geo(items,bones=True,zone=None):
    """Sommets et triangles. zone(objet, matière) nomme chaque plage de sommets."""
    runs=[]
    points=[];triangles=[]
    for ob,fixed in items:
        if ob.type!='MESH':continue
        me=ob.data
        slots=[]
        for m in me.materials:
            bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            slots.append((*m.diffuse_color[:3],m.roughness,m.metallic,bs.inputs['Emission Strength'].default_value))
        table={}
        for p in me.polygons:
            f=[]
            for idx in p.vertices:
                key=(idx,p.material_index,-1 if p.use_smooth else p.index)
                if key not in table:
                    v=me.vertices[idx]
                    n=v.normal if p.use_smooth else p.normal
                    q=v.co
                    if fixed is not None:
                        a=b=names.index(fixed);f1=1.
                        q=ob.matrix_local@q;n=ob.matrix_local.to_3x3()@n
                    elif bones:
                        groups=sorted([(vg.weight,names.index(ob.vertex_groups[vg.group].name)) for vg in v.groups if vg.weight>.00001],reverse=True)
                        f1,a=groups[0]
                        b=groups[1][1] if len(groups)>1 else a
                    else:a=b=0;f1=1
                    table[key]=len(points)
                    if zone:
                        z=zone(ob,me.materials[p.material_index])
                        if runs and runs[-1][0]==z:runs[-1][1]+=1
                        else:runs.append([z,1])
                    points.append((*q,*n,*slots[p.material_index],a,b,f1))
                f.append(table[key])
            for i in range(2,len(f)):triangles.extend((f[0],f[i-1],f[i]))
    arrays=np.asarray(points,dtype='<f4'),np.array(triangles,dtype='<u4')
    return (arrays,runs) if zone else arrays
