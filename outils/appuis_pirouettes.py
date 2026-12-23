"""Ancrages communs aux pirouettes. La tenue reste paramétrable dans le lecteur."""
from rig import M, NAMES, V, rot
from transitions import Anchor, Bridge, rotate_pose, side

def reflect(fn):
    # Le repère du modèle au repos est symétrique par rapport au plan YZ.
    # Inverser les côtés et les deux bases conserve des rotations propres.
    mirror=M.Diagonal(V((-1,1,1,1)))
    swap={k:k[:-1]+('G' if k.endswith('.D') else 'D') if k.endswith(('.G','.D')) else k for k in NAMES}
    def pose(t):
        source=fn(t)
        return {k:mirror@source[other]@mirror for k,other in swap.items()}
    return pose

class Approach(Bridge):
    """Aligner la fin du demi-tour sur le départ avant de la pirouette."""
    def __init__(self,a,b):
        super().__init__(a,b)
        assert self.label=='turn' and a.foot==b.foot and b.sign==1
        end=super().frame(self.quantum)['Patin'+side(b.foot)].translation
        self.angle=b.travel-self.hdg[-1]
        self.shift_world=b.at-rot(z=self.angle)@V((end.x,end.y,0))
    def frame(self,i):
        return rotate_pose(super().frame(i),self.angle,self.shift_world)
    def props(self):
        return dict(super().props(),phases=[[0,'Approche arrière'],[self.pivot-.16,'Demi-tour'],
                                             [self.pivot+.16,'Courbe avant']])

def prepare(spec,anchors,profiles,starts,ends,base_fn,duration,export):
    mirrored=reflect(base_fn)
    base,right=spec['base'],spec['mirror']
    starts[right]=Anchor(mirrored,0,(-1,1,1))
    ends[right]=Anchor(mirrored,duration,(1,-1,1))
    leads={}
    for foot,target in [('G',base),('D',right)]:
        source=spec['fromBack'][foot]
        a,b=anchors[source][0],starts[target]
        link=Approach(a,b)
        name='lead-'+foot
        export(name,a,b,link,link.angle)
        leads['~'+foot]=name
        spec.setdefault('entryProfiles',{})[foot]=profiles[source][0]
    return leads
