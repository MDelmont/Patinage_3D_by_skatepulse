"""Lowest points on the two rockers in world space. Include both edges.
Return optional toe contacts as well as running contacts during weight transfer.
"""
from rig import V, ROCKER
points=[V((x,y,z)) for y,z in ROCKER for x in (-.002,.002)]
def blade(m):
    allp=[m@p for p in points]
    low=min(q.z for q in allp)
    # Blend adjacent points within 0.4 mm of the lowest point on the curved blade.
    near=[(q,max(0.,1.-(q.z-low)/.0004)**2) for q in allp if q.z-low<.0004]
    total=sum(w for _,w in near)
    return (sum(q.x*w for q,w in near)/total,sum(q.y*w for q,w in near)/total,low)
def sample(d):
    return (*blade(d['Patin.G']),*blade(d['Patin.D']))
