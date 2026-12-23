"""Take-offs for a counterclockwise skater. Time zero is last ice contact."""
from rig import *
import jumps as j
from lutz import approach
from transitions import aof

def upper(d, back, neck):
    """Transport the arms in thoracic space, keeping the original bone lengths."""
    p = d['Bassin'].translation
    inv = d['Buste'].to_3x3().transposed()
    move = back @ inv
    for s,k in j._SIDES:
        for part in ('Bras','Avant-bras','Main'):
            m = d[part+k]
            d[part+k] = tr(p + move @ (m.translation-p), move @ m.to_3x3())
    d['Buste'] = tr(p+back@Z*.227,back)
    d['Tête'] = tr(p+back@V((0,-.013,.558)),back@neck)

def arms(d, spread, reach, height):
    back = d['Buste'].to_3x3()
    p = d['Bassin'].translation
    for s,k in j._SIDES:
        start = p + back @ V((s*SW,0,SZ))
        delta = back @ V((s*spread,reach,height+.024*s))
        wrist = start + delta.normalized()*min(.53,delta.length)
        # Keep the elbow behind the wrist in the Axel backswing. A pole
        # parallel to the hand path can flip the elbow through the arm.
        swing = sm(-.31,-.085,reach)
        pole = V((s*.48,.6,-1)).lerp(V((s*.52,1.05,-.31)),swing)
        elbow = ik(start,wrist,back@pole,UA,FA)
        d['Bras'+k] = tr(start,down(elbow-start,back@(-Y),'Y'))
        d['Avant-bras'+k] = tr(elbow,down(wrist-elbow,back@V((s*.64,-.66,.75)),'Y'))
        direction = (wrist-elbow).normalized()*.74+delta.normalized()*.26-Z*.09
        d['Main'+k] = tr(wrist,down(direction,back@V((0,-.27,1)),'Y'))

def free(d,s,k,foot,r,clearance=.022):
    hip = d['Bassin'].translation + d['Bassin'].to_3x3() @ X*(H*s)
    if (foot-hip).length>.858:
        foot = hip+(foot-hip).normalized()*.858
    foot.z = max(foot.z,floor(r)+clearance)
    j._leg(d,s,k,foot,r)

def flip(t):
    # The left blade follows the opposite curvature from the Lutz. Retain the
    # right pick in world space even as the pelvis travels over it.
    base,az = j._arc(t)
    old,outer = approach(t)
    d = j.triple(t+2)
    ref = rot(z=az-outer)
    inside = 1-sm(-.16,-.05,t)
    p = base+ref@(d['Bassin'].translation-old) - rot(z=az)@X*(.093*inside)
    hip = rot(z=aof(d['Bassin'])+(az-outer)*inside)
    d = j._transform_pose(d,p,hip)
    R = d['Buste'].to_3x3()
    upper(d,R@rot(y=-14*inside),R.transposed()@d['Tête'].to_3x3())
    r = rot(0,-8-3*sm(-1,-.28,t),az)
    f = base+rot(z=az)@V((-.025,.01+.13*sm(-.16,-.04,t),floor(r)))
    u = sm(-.16,-.055,t)
    target = d['Patin.G']
    R = j._slerp(r,target,u)
    foot = f.lerp(target.translation,u)
    foot.z = floor(R)+max(0,target.translation.z-floor(target.to_3x3()))*u
    j._leg(d,1,'.G',foot,R)
    u = sm(-.255,-.16,t)
    target = d['Patin.D']
    R = rot(z=(outer-az)*u)@target.to_3x3()
    fixed = V((-.123,.042,0))-R@j._TIP
    f = target.translation.lerp(fixed,u)
    if t<-.16:
        free(d,-1,'.D',f,R,.016*(1-u))
    else:
        j._leg(d,-1,'.D',fixed,R)
    return d

def edge(t,kind):
    """A forward outside drive, an inside sweep, or an outside crossed entry."""
    def K(*keys):return series(t,*keys)
    base,az = j._arc(t)
    axel = kind=='A'
    loop = kind in ('Lo','Eu')
    if axel:az-=180
    frame = rot(z=az)
    s = -1 if loop else 1
    k = '.D' if loop else '.G'
    ankle = 9 if axel else -10
    # Shift body weight toward the tracing, bend, then rise onto the rocker.
    h,drop,pitch,roll = K(
        (-1.78,.958,.025,7,0),(-1.22,.917,.054,12,0),(-.83,.949,.040,8,0),
        (-.52,.888,.072,14,0),(-.28,.812,.103,17,0),(-.19,.805,.099,16,1),
        (-.12,.844,.074,12,3),(-.07,.914,.044,8,7),
        (-.035,.975,.024,5,16),(0,1.052,.008,3,36),(.06,1.20,0,1,44))
    if axel:
        yaw,wind,gaze = K((-1.78,-4,-12,13),(-1,-7,-19,20),(-.54,-8,-21,23),
             (-.27,-12,-12,18),(-.12,-6,-2,7),(-.06,5,9,2),(0,28,21,0),(.09,108,13,0))
        x,y,z,fp,ry = K((-1.78,-.18,.34,-.726,44,-18),(-1.22,-.207,.53,-.625,57,-22),
             (-.80,-.148,.31,-.716,37,-17),(-.49,-.19,.55,-.603,55,-18),
             (-.28,-.183,.645,-.518,66,-16),(-.17,-.18,.47,-.529,58,-15),
             (-.10,-.18,.185,-.592,44,-14),(-.05,-.16,-.08,-.596,33,-7),
             (0,-.122,-.322,-.493,27,-4),(.05,-.136,-.37,-.424,23,-2))
    elif loop:
        yaw,wind,gaze = K((-1.58,-5,-26,-28),(-1,-11,-30,-24),(-.55,-16,-31,-12),
             (-.25,-14,-22,4),(-.13,-1,8,10),(-.07,18,23,7),(0,69,32,1),(.1,150,17,0))
        # The free left leg is carried across in front throughout the preload.
        x,y,z,fp,ry = K((-1.58,.077,-.19,-.746,22,10),(-1,.015,-.271,-.715,24,12),
             (-.53,-.049,-.325,-.646,14,13),(-.26,-.094,-.328,-.567,10,9),
             (-.16,-.096,-.32,-.581,13,11),(-.08,-.067,-.276,-.65,24,14),
             (0,-.054,-.212,-.746,32,14),(.08,-.078,-.163,-.792,37,12))
    else:
        yaw,wind,gaze = K((-1.65,-4,-14,-33),(-1,-10,-20,-24),(-.55,-13,-23,-10),
             (-.31,-8,-15,3),(-.15,5,9,13),(-.08,24,25,7),(0,73,28,1),(.1,153,16,0))
        # Right leg fans out to the side before the knee drives through.
        x,y,z,fp,ry = K((-1.65,-.192,.325,-.727,41,-17),(-1.07,-.154,.46,-.684,52,-17),
             (-.63,-.212,.623,-.539,65,-21),(-.39,-.31,.57,-.507,68,-24),
             (-.26,-.419,.382,-.54,57,-27),(-.16,-.44,.115,-.583,38,-27),
             (-.09,-.344,-.176,-.586,27,-19),(-.04,-.233,-.296,-.572,25,-12),
             (0,-.17,-.312,-.581,26,-9),(.08,-.125,-.193,-.712,34,-4))
    hip = rot(z=az+yaw)
    back = rot(pitch,ankle*.74*(1-sm(-.22,0,t)),az+yaw+wind)
    bank = ankle*(1+.18*sm(-.95,-.35,t))*(1-sm(-.11,0,t))
    r = rot(roll,bank,az+yaw*sm(-.16,.016,t)*.86)
    f = base + frame@V((sin(radians(bank))*.145,0,floor(r)))
    # Place the supporting hip above the blade at full extension.
    press = sm(-.32,0,t)
    offset = (.025 if axel else -.032)
    if loop:offset=.016
    p = (base + frame@V((offset,drop,h))).lerp(f-Z*floor(r)-hip@X*(s*H)+Z*h,press)
    if not axel:
        # Close the back edge to the left. As the heel rises, compensate
        # for the sideways sweep of the toe underneath the supporting hip.
        close = X*(.141*sm(-.148,0,t))
        p -= close
        f -= close + Y*(.069*sm(-.043,0,t))
    d = j._transform_pose(j._complete(j.original(t)),p,hip)
    upper(d,back,rot(-pitch*.7,0,gaze))
    if axel:
        arms(d,*K((-1.78,.438,-.228,-.149),(-1.16,.414,-.129,-.229),
             (-.62,.354,.077,-.322),(-.29,.245,.31,-.315),(-.16,.181,.22,-.415),
             (-.085,.134,-.126,-.427),(-.035,.059,-.352,-.297),(0,.01,-.417,-.099),(.055,-.122,-.33,0)))
    j._leg(d,s,k,f,r)
    free(d,-s,'.G' if loop else '.D',p+hip@V((x,y,z)),hip@rot(fp,0,ry))
    return d

def entry(t,kind):
    if kind=='Lz':return j.triple(2+t)
    if kind=='T':return j._toe_entry(t)
    if kind=='F':return flip(t)
    return edge(t,kind)
