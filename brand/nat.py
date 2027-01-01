import bpy, math, sys
from mathutils import Vector, Matrix, Euler
V=Vector
from math import sin, cos, pi, radians as rad
# Usage: python3 brand/nat.py POSE SIZE SAMPLES OUT.png  (needs: pip install bpy). Poses: hello sketch tear check compare lost done.
# Give OUT.glb instead to export a light model with moving parts, for the contact page.
pose=sys.argv[1]; size=int(sys.argv[2]); samples=int(sys.argv[3]); out=sys.argv[4]; GLB=out.endswith(".glb"); lod=lambda n,m: m if GLB else n
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=S.collection
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def mat(n,h,rough=.42,coat=0,emit=0,bump=0,metal=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=lin(h); b.inputs["Roughness"].default_value=rough; b.inputs["Coat Weight"].default_value=coat; b.inputs["Coat Roughness"].default_value=.12; b.inputs["Metallic"].default_value=metal
    if emit: b.inputs["Emission Color"].default_value=lin(h); b.inputs["Emission Strength"].default_value=emit
    if bump:
        t=m.node_tree; nz=t.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value=90; bp=t.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; bp.inputs["Distance"].default_value=.01
        t.links.new(nz.outputs[0],bp.inputs["Height"]); t.links.new(bp.outputs[0],b.inputs["Normal"])
    return m
Y=mat("yellow","#ffc81f",.36,.25,bump=.04); CR=mat("cream","#efe8d6",.45,.1,bump=.05); K=mat("rubber","#1d2423",.5,bump=.08); R=mat("red","#cf2a10",.36,.25); G=mat("green","#12695a",.38,.2)
SC=mat("screen","#06100d",.09,1); EY=mat("eye","#f4ffd6",.4,emit=2.6); W=mat("paper","#fbfbf4",.75); GR=mat("grid","#5fa392",.6); WOOD=mat("wood","#e2b57c",.6); LEAD=mat("lead","#8f1504",.4); PU=mat("purple","#7c3aed",.6); INK=mat("ink","#16211e",.5); STEEL=mat("steel","#9aa5a0",.3,metal=1)
def obj(n,v,f,m,par=None,M=None,smooth=True):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(x) for x in v],[],f); me.update(); me.materials.append(m)
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(n,me); C.objects.link(o)
    if par: o.parent=par
    if M is not None: o.matrix_local=M
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    return o
def empty(M,par=None):
    o=bpy.data.objects.new("e",None); C.objects.link(o); o.parent=par; o.matrix_local=M; return o
T=lambda x,y,z: Matrix.Translation((x,y,z))
def E(x=0,y=0,z=0): return Euler((rad(x),rad(y),rad(z))).to_matrix().to_4x4()
def ringxz(w,h,r,n=None):
    n=n or (lod(14,8) if min(w,h)-2*r<.03 and min(w,h)>.09 else 2 if GLB and w*h<.2 else lod(14,7))
    r=max(1e-4,min(r,w/2-1e-4,h/2-1e-4)); p=[]
    for cx,cz,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): t=rad(a+90*i/n); p.append((cx+r*cos(t),cz+r*sin(t)))
    return p
def loft(rings,m,par=None,M=None,n="loft"):
    v=[];f=[];N=len(rings[0])
    for r in rings: v+=r
    for i in range(len(rings)-1):
        for j in range(N): a=i*N+j;b=i*N+(j+1)%N; f.append((a,b,b+N,a+N))
    for i,s in((0,1),(len(rings)-1,-1)):
        c=Vector((0,0,0)); 
        for q in rings[i]: c+=Vector(q)
        c/=N; v.append(tuple(c)); k=len(v)-1
        for j in range(N): f.append((i*N+j,i*N+(j+1)%N,k))
    return obj(n,v,f,m,par,M)
def slab(w,h,d,R_,r,m,par=None,M=None,dome=0,back=None,hole=None):
    """rounded-rectangle block, width x, height z, depth y; front is -y"""
    back=dome if back is None else back
    def side(sg,dm):
        o=[]
        e=2 if GLB and w*h<.2 else lod(8,5)
        for i in range(e+1):
            a=pi/2*i/e; ins=r*(1-cos(a)); y=d/2-r+r*sin(a); o.append([(x,sg*y,z) for x,z in ringxz(w-2*ins,h-2*ins,R_-ins)])
        base=ringxz(w-2*r,h-2*r,R_-r)
        for s in ((.94,.85,.7,.5,.3,.12) if dm else ()): o.append([(x*s,sg*(d/2+dm*(1-s*s)),z*s) for x,z in base])
        return o
    a=side(-1,dome); b=side(1,back); return loft(a[::-1]+b,m,par,M)
def lathe(p,m,par=None,M=None,sy=1,n=None):
    n=n or lod(72,28)
    return loft([[(r*cos(2*pi*j/n),sy*r*sin(2*pi*j/n),z) for j in range(n)] for r,z in p],m,par,M)
def barrel(r0,r1,L,m,par=None,M=None,b=.05,sy=1):
    p=[(r0-b+b*sin(a),b-b*cos(a)) for a in [pi/2*i/6 for i in range(7)]]+[(r1-b+b*cos(a),L-b+b*sin(a)) for a in [pi/2*i/6 for i in range(7)]]
    return lathe([(1e-3,0)]+p+[(1e-3,L)],m,par,M,sy)
def ell(rx,ry,rz,m,par=None,M=None,e=1):
    P_=lambda c,p: math.copysign(abs(c)**p,c); rg=[]
    E_=lod(32,16); F_=lod(64,28)
    for i in range(1,E_):
        a=-pi/2+pi*i/E_; rg.append([(rx*P_(cos(a),e)*P_(cos(2*pi*j/F_),e),ry*P_(cos(a),e)*P_(sin(2*pi*j/F_),e),rz*P_(sin(a),e)) for j in range(F_)])
    return loft(rg,m,par,M)
def caps(a,b,r0,r1,m,par=None):
    a=Vector(a);b=Vector(b);d=b-a;L=d.length;Q=d.to_track_quat('Z','Y').to_matrix().to_4x4()
    p=[(r0*sin(t),-r0*cos(t)) for t in [.06+(pi/2-.06)*i/9 for i in range(10)]]+[(r1*cos(t),L+r1*sin(t)) for t in [(pi/2-.06)*i/9 for i in range(10)]]
    return lathe(p,m,par,Matrix.Translation(a)@Q,1,lod(40,14))
def along(a,b,roll=0):
    a=Vector(a);b=Vector(b); return Matrix.Translation(a)@(b-a).to_track_quat('Z','Y').to_matrix().to_4x4()@E(0,0,roll)
def fuse(os,m,vox=None,it=10):
    vox=vox or lod(.016,.026)
    bpy.ops.object.select_all(action='DESELECT')
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active=os[0]; bpy.ops.object.join(); o=os[0]
    r=o.modifiers.new("r","REMESH"); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    s=o.modifiers.new("s","SMOOTH"); s.iterations=lod(it,4); s.factor=.5
    if GLB: d=o.modifiers.new("d","DECIMATE"); d.ratio=.3
    return o
def pencil(par,M,L=1.0,r=.075,m=R,tip=True):
    P=empty(M,par); hexr=[[ (r*cos(pi/3*j),r*sin(pi/3*j),z) for j in range(6)] for z in (0,L)]
    o=loft(hexr,m,P); o.data.shade_flat(); b=o.modifiers.new("b","BEVEL"); b.width=.01; b.segments=3
    lathe([(1e-3,L-.005),(r*.98,L-.005),(r*.36,L+.2),(1e-3,L+.2)],WOOD,P); lathe([(r*.37,L+.198),(r*.06,L+.295),(1e-3,L+.3)],LEAD,P)
    barrel(r*1.02,r*1.02,.1,STEEL,P,T(0,0,-.09),.01); barrel(r*.95,r*.95,.13,CR,P,T(0,0,-.2),.04); return P
def sheet(par,M,w,h,curl=.25,marks=None,lines=True):
    P=empty(M,par);n=lod(40,16);v=[];f=[]
    def pt(x,z): return (x,-curl*((x/w*2)**2)*.35+curl*.5*max(0,(-z/h*2-.1))**2-.0,z)
    for i in range(n+1):
        for j in range(n+1):
            x=(j/n-.5)*w; z=(i/n-.5)*h
            if i==n: z+=.018*sin(j*2.1)+.014*sin(j*5.3)
            v.append(pt(x,z))
    for i in range(n):
        for j in range(n): a=i*(n+1)+j; f.append((a,a+1,a+n+2,a+n+1))
    o=obj("sheet",v,f,W,P); s=o.modifiers.new("s","SOLIDIFY"); s.thickness=.012
    def patch(x0,x1,z0,z1,m):
        k=16; vv=[];ff=[]
        for i in range(k+1):
            for j in range(k+1): q=pt(x0+(x1-x0)*j/k,z0+(z1-z0)*i/k); vv.append((q[0],q[1]-.02,q[2]))
        for i in range(k):
            for j in range(k): c=i*(k+1)+j; ff.append((c,c+1,c+k+2,c+k+1))
        oo=obj("p",vv,ff,m,P); oo.modifiers.new("s","SOLIDIFY").thickness=.006
    if GLB:
        o.name="paper"; uv=o.data.uv_layers.new(name="UVMap")
        for l in o.data.loops: x,_,z=o.data.vertices[l.vertex_index].co; uv.data[l.index].uv=(x/w+.5,z/h+.5)
        o.modifiers.remove(s); lines=False
    if lines:
        patch(-w*.38,w*.18,h*.26,h*.37,INK); patch(-w*.38,-w*.02,h*.12,h*.21,INK)
        patch(-w*.38,w*.38,-h*.2,h*.04,{"usual":PU,"alt":R}.get(marks,G)); patch(w*.02,w*.38,-h*.36,-h*.27,GR); patch(-w*.38,-w*.08,-h*.36,-h*.27,Y)
    if marks=="usual" and pose=="check":
        rr=[pt(w*(.0+.47*cos(t)),h*(-.075+.19*sin(t))) for t in [2.2+6.6*i/40 for i in range(41)]]
        for u,z in zip(rr,rr[1:]): caps((u[0],u[1]-.035,u[2]),(z[0],z[1]-.035,z[2]),.014,.014,R,P)
    return P,pt
root=empty(E(0,0,{"hello":17,"sketch":14,"tear":10,"check":-14,"lost":0,"done":18,"compare":0}.get(pose,16)))
# torso
B=empty(T(0,0,0),root)
lathe([(1e-3,1.03),(.3,1.03),(.42,1.05),(.55,1.12),(.63,1.24),(.665,1.38),(.655,1.385),(.645,1.4),(.655,1.415),(.668,1.42),(.672,1.55),(.655,1.75),(.6,1.98),(.52,2.16),(.4,2.27),(.24,2.31),(1e-3,2.31)],CR,B,None,.86)
barrel(.27,.25,.3,K,B,T(0,0,2.2),.05)
for i in range(3): lathe([(.2,2.31+.055*i),(.285,2.33+.055*i),(.2,2.355+.055*i)],K,B)
# badge: mat, grid, sheet with a peeling corner
bd=empty(T(0,-.565,1.72)@E(-7,0,0),B)
slab(.74,.7,.1,.15,.03,K,bd,T(0,.012,0)); slab(.68,.64,.1,.13,.025,G,bd,T(0,-.008,0))
for i in (-2,-1,0,1,2):
    slab(.008,.6,.004,.002,.001,GR,bd,T(i*.115,-.0595,0)); slab(.64,.008,.004,.002,.001,GR,bd,T(0,-.0595,i*.115))
def flat(pts,y,m): return obj("flat",[(x,y,z) for x,z in pts]+[(x,y+.012,z) for x,z in pts],[tuple(range(len(pts))),tuple(range(2*len(pts)-1,len(pts)-1,-1))]+[(i,(i+1)%len(pts),len(pts)+(i+1)%len(pts),len(pts)+i) for i in range(len(pts))],m,bd,E(0,5,0),False)
flat([(-.19,-.23),(.2,-.23),(.2,.23),(-.19,.23)],-.07,Y)
flat([(-.19,-.23),(.03,-.23),(.2,-.06),(.2,.23),(-.19,.23)],-.084,W)
fo=obj("fold",[(.03,-.09,-.23),(.2,-.09,-.06),(.045,-.135,-.075)],[(0,1,2)],Y,bd,E(0,5,0),False); 
flat([(-.2,.19),(.21,.19),(.21,.245),(-.2,.245)],-.094,R)
for sx in(-1,1): barrel(.05,.05,.05,K,B,T(sx*.4,-.43,1.24)@E(90,0,sx*38),.015)
# legs and odd shoes
def shoe(x,m,yaw):
    k_=empty(T(x,0,0)@E(0,0,yaw),root)
    caps((0,.02,.6),(0,.02,1.15),.2,.22,K,k_); 
    for z in(.86,.94,1.02): lathe([(.19,z-.02),(.235,z),(.19,z+.02)],K,k_,T(0,.02,0))
    barrel(.29,.265,.3,CR,k_,T(0,.03,.5),.06)
    sole=lambda w,l,rz,z,mm,b: slab(w,l,rz,.3,b,mm,k_,T(0,-.13,z)@E(90,0,0))
    sole(.66,.98,.17,.085,K,.045); sole(.63,.95,.07,.185,CR,.03)
    u=ell(.29,.44,.3,m,k_,T(0,-.13,.3),.78); ell(.2,.24,.24,m,k_,T(0,.06,.46),.8)
    tc=ell(.3,.23,.215,CR,k_,T(0,-.38,.3),.8)
    for i in(-1,0,1): slab(.06,.09,.05,.015,.012,INK,k_,T(i*.13,-.6,.07))
shoe(-.36,R,-9); shoe(.36,G,11)
# head
hr={"hello":(-3,-9,-6),"sketch":(9,7,10),"tear":(-5,-6,-8),"check":(6,8,6),"lost":(4,13,-10),"done":(-4,9,-4),"compare":(5,-6,-16)}[pose]
HEAD=H=empty(T(0,0,2.5)@E(*hr)@T(0,-.03,.86),root)
w,h,d=2.2,1.72,1.42
shell=slab(w,h,d,.5,.27,Y,H,None,.03)
cut=slab(1.74,1.2,.5,.34,.04,Y,H,T(0,-d/2-.06,.06)); bo=shell.modifiers.new("b","BOOLEAN"); bo.object=cut; bo.operation='DIFFERENCE'; bo.solver='EXACT'; cut.hide_render=True; cut.hide_viewport=True
bv=shell.modifiers.new("bv","BEVEL"); bv.width=.022; bv.segments=4; bv.limit_method='ANGLE'; bv.angle_limit=rad(50)
slab(1.75,1.21,.2,.34,.05,K,H,T(0,-d/2+.24,.06)); slab(1.66,1.12,.16,.3,.05,SC,H,T(0,-d/2+.15,.06),.045,0)
# ruler ticks under the screen
for i in range(29):
    x=-.77+i*.055; L=.115 if i%10==0 else .08 if i%5==0 else .05
    slab(.012,L,.02,.004,.002,INK,H,T(x,-d/2-.012+.0,-.553-L/2))
# seam round the shell
for sx in(-1,1):
    for z in(.26,.16,.06): slab(.2,.05,.03,.024,.012,INK,H,T(sx*(w/2+.004),.42,z)@E(0,0,sx*90))
    e=empty(T(sx*w/2,-.02,-.02)@E(0,sx*90,0),H)
    barrel(.36,.34,.1,K,e,T(0,0,-.02),.03); barrel(.33,.29,.15,CR,e,T(0,0,.05),.05); barrel(.2,.18,.06,R if sx<0 else G,e,T(0,0,.18),.02); lathe([(.1,.235),(.115,.25),(.13,.235)],EY,e)
    for zz in(1,-1): barrel(.052,.05,.03,K,H,T(sx*.85,-d/2+.075,zz*.655)@E(90,0,0)@E(-zz*24,sx*24,0),.01)
# pencil stub antenna
a=empty(T(.42,.05,h/2-.03)@E(0,9,0),H); barrel(.2,.17,.12,K,a,None,.04); barrel(.13,.12,.16,K,a,T(0,0,.08),.03)
pencil(a,T(0,0,.2)@E(0,0,12),.26,.092)
# eyes: never a matching pair
def eye(kind,x,z,s=1,name="eye"):
    yy=0; H=empty(T(x,-d/2+.02,z),HEAD); H.name=name; x=z=0
    if kind=="o": slab(.36*s,.36*s,.03,.179*s,.012,EY,H,T(x,yy,z))
    elif kind=="i": slab(.24*s,.5*s,.03,.119*s,.012,EY,H,T(x,yy,z))
    elif kind=="-": slab(.4*s,.11*s,.03,.054*s,.012,EY,H,T(x,yy,z))
    elif kind=="sq": slab(.33*s,.33*s,.03,.07*s,.012,EY,H,T(x,yy,z))
    elif kind=="^":
        n=15;pt=[(x+.2*cos(pi-pi*i/n),z-.08+.2*sin(pi*i/n)) for i in range(n+1)]
        for i in range(n): caps((pt[i][0],yy+.01,pt[i][1]),(pt[i+1][0],yy+.01,pt[i+1][1]),.045,.045,EY,H)
ey={"hello":("i","o"),"sketch":("o","i"),"tear":("o","sq"),"check":("-","o"),"lost":("sq","-"),"done":("^","o"),"compare":("i","o")}[pose]
dx=.0; eye(ey[0],-.38+dx,.1,1,"eyeL"); eye(ey[1],.38+dx,.1,1,"eyeR"); H.name="head"
if GLB: eye("^",-.38,.1,1,"happyL"); eye("^",.38,.1,1,"happyR")
# arms
def hand(M,g,side,root):
    k_=empty(M@Matrix.Scale(1.28,4),root); o=[]; s=side
    add=lambda a,b,r0,r1: o.append(caps(a,b,r0,r1,K,k_))
    o.append(ell(.17,.115,.19,K,k_,T(0,0,.13),.9))
    if g=="open":
        add((-.1*s,0,.22),(-.18*s,-.02,.46),.075,.068); add((0,0,.26),(0,-.02,.53),.078,.07); add((.1*s,0,.22),(.17*s,-.02,.45),.075,.066); add((.12*s,-.02,.08),(.31*s,-.05,.23),.074,.066)
    elif g=="rest":
        for x in(-.1,0,.1): add((x*s,-.01,.22),(x*s,-.05,.38),.076,.072); add((x*s,-.05,.38),(x*s,-.13,.43),.072,.064)
        add((.12*s,-.03,.08),(.2*s,-.12,.24),.07,.062)
    elif g in("grip","thumb"):
        for x in(-.115,-.0,.115): add((x*s,-.0,.22),(x*s,-.11,.31),.08,.077); add((x*s,-.11,.31),(x*s,-.2,.2),.077,.072); add((x*s,-.2,.2),(x*s,-.15,.1),.07,.065)
        if g=="thumb": add((.12*s,-.03,.12),(.27*s,-.05,.17),.085,.08); add((.27*s,-.05,.17),(.47*s,-.03,.15),.08,.072)
        else: add((.12*s,-.04,.08),(.17*s,-.2,.16),.074,.07); add((.17*s,-.2,.16),(.04*s,-.27,.2),.07,.062)
    f=fuse(o,K); barrel(.15,.15,.08,K,k_,T(0,0,-.04),.03); return k_
limbs={}
def limb(side):
    """an arm turns around its shoulder, taking whatever it holds along"""
    if side not in limbs:
        o=empty(T(side*.6,0,2.03),root); o.name="armR" if side>0 else "armL"; limbs[side]=empty(T(-side*.6,0,-2.03),o)
    return limbs[side]
def hm(wr,f,roll):
    z=f.normalized(); c=(root.matrix_local.inverted().to_3x3()@V((0,-1,.1))); y=-(c-z*c.dot(z)).normalized(); x=y.cross(z)
    return Matrix.Translation(wr)@Matrix((x,y,z)).transposed().to_4x4()@E(0,0,roll)
def arm(side,el,wr,g,roll=0,cuff=G):
    sh=Vector((side*.6,0,2.03)); root=limb(side); el=Vector(el); wr=Vector(wr)
    ell(.215,.215,.215,cuff,root,Matrix.Translation(sh)); caps(sh,el,.13,.12,K,root)
    dd=(el-sh); barrel(.165,.175,dd.length*.5,CR,root,along(sh+dd*.3,el),.05)
    ell(.15,.15,.15,K,root,Matrix.Translation(el)); f=wr-el; barrel(.175,.225,f.length*.72,CR,root,along(el+f*.2,wr),.06)
    barrel(.232,.235,.1,Y,root,along(el+f*.74,wr),.03)
    caps(el,wr,.11,.12,K,root); return hand(hm(wr,f,roll),g,side if g=="thumb" else -side,root)
if pose=="hello":
    arm(-1,(-.98,-.02,1.62),(-1.1,-.2,1.2),"rest",20,R); arm(1,(1.06,-.1,1.86),(1.36,-.42,2.36),"open",0,G)
elif pose=="sketch":
    P,_=sheet(limb(-1),T(-.62,-.98,1.62)@E(-24,0,-14),.95,1.15,.16)
    arm(-1,(-.98,-.15,1.55),(-1.02,-.62,1.5),"grip",70,R); q=arm(1,(1.02,-.2,1.6),(.6,-.85,1.72),"grip",-30); pencil(limb(1),along((.72,-1.02,2.2),(-.12,-1.22,1.58)),.78,.07)
elif pose=="tear":
    P,_=sheet(root,T(1.28,-.62,2.62)@E(-8,16,-12),1.0,1.25,.3,"usual"); arm(1,(1.1,-.12,1.75),(1.16,-.45,2.02),"grip",0); arm(-1,(-1.02,.02,1.72),(-.86,-.32,1.36),"grip",100,R)
elif pose=="check":
    P,_=sheet(root,T(.82,-.92,1.62)@E(-18,0,12),1.0,1.2,.16,"usual")
    arm(1,(1.02,-.15,1.55),(1.2,-.62,1.42),"grip",-70); arm(-1,(-1.0,-.3,1.68),(-.5,-.92,1.86),"grip",30,R); pencil(root,along((-.86,-1.05,2.3),(.3,-1.2,1.72)),.86,.07)
elif pose=="compare":
    sheet(root,T(-1.16,-.72,1.98)@E(-12,-9,16),1.0,1.25,.22,"alt"); sheet(root,T(1.16,-.72,2.02)@E(-12,9,-16),1.0,1.25,.22)
    arm(-1,(-1.06,-.15,1.5),(-1.16,-.5,1.34),"grip",20,R); arm(1,(1.06,-.15,1.5),(1.16,-.5,1.38),"grip",-20)
elif pose=="lost":
    arm(-1,(-1.02,-.12,1.6),(-1.4,-.42,1.86),"open",180,R); arm(1,(1.02,-.12,1.6),(1.4,-.42,1.86),"open",180)
elif pose=="done":
    arm(-1,(-1.02,-.0,1.66),(-.8,-.3,1.3),"grip",95,R); arm(1,(1.22,-.32,1.5),(.8,-.86,1.5),"thumb",0)
# light, camera
def area(p,t,s,e,c=(1,1,1)):
    l=bpy.data.lights.new("a","AREA"); l.size=s; l.energy=e; l.color=c; o=bpy.data.objects.new("a",l); C.objects.link(o); o.location=p; o.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler()
area((-4.5,-5.5,6.5),(0,0,2.4),3.2,520,(1,.97,.92)); area((5.5,-4,3),(0,0,2),4,150,(.9,1,.96)); area((2.5,5,6),(0,0,2.8),2.6,520); area((-5,3,3.5),(0,0,2.2),2,190,(.85,1,.93))
Wd=bpy.data.worlds.new("w"); S.world=Wd; Wd.use_nodes=True; Wd.node_tree.nodes["Background"].inputs[0].default_value=(.8,.9,.86,1); Wd.node_tree.nodes["Background"].inputs[1].default_value=.42
cam=bpy.data.cameras.new("c"); cam.lens=85; co=bpy.data.objects.new("c",cam); C.objects.link(co); co.location=(0,-14.6,3.3); tgt=V((.08,0,2.38)); co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler(); S.camera=co
cam.sensor_width=36; cam.lens=36*14.6/ (5.5)
if GLB:
    root.name="nat"
    for o in list(C.objects):
        if o.type in ("LIGHT","CAMERA") or o==cut: bpy.data.objects.remove(o) if o!=cut else None
    cut.hide_viewport=False; dg=bpy.context.evaluated_depsgraph_get()
    for o in [o for o in C.objects if o.type=="MESH" and o!=cut and o.modifiers]:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me; me.shade_smooth()
        if len(me.polygons) and o.name.startswith("flat"): me.shade_flat()
    bpy.data.objects.remove(cut); bpy.context.view_layer.update()
    # one mesh per moving part
    parts=("nat","head","eyeL","eyeR","happyL","happyR","armL","armR"); groups={}
    def owner(o):
        while o.name not in parts: o=o.parent
        return o
    for o in [o for o in C.objects if o.type=="MESH"]:
        g=owner(o); W_=o.matrix_world.copy(); o.parent=g; o.matrix_parent_inverse=Matrix(); o.matrix_basis=g.matrix_world.inverted()@W_
        if o.name!="paper": groups.setdefault(g.name,[]).append(o)
    for name,os_ in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        for o in os_: o.select_set(True)
        bpy.context.view_layer.objects.active=os_[0]; bpy.ops.object.join(); os_[0].name=name+"Mesh"
    for o in [o for o in C.objects if o.type=="EMPTY" and o.name not in parts]: bpy.data.objects.remove(o)
    print("tris",sum(len(p.vertices)-2 for o in C.objects if o.type=="MESH" for p in o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=out,export_format="GLB",export_yup=True,export_materials="EXPORT",export_animations=False); sys.exit()
S.render.engine='CYCLES'; S.cycles.samples=samples; S.cycles.use_denoising=True; S.cycles.device='CPU'; S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=size
S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=.1
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=out
bpy.ops.render.render(write_still=True)
