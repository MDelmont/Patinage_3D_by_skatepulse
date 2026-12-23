// Une seule paire de paramètres pour le modèle et son reflet. La courbure
// est appliquée aux doigts dans le repère de repos, avant la pose du poignet.
const gripAmount=new T.Vector2();
function holdBlade(c,t){
 gripAmount.set(0,0);
 const grip=c.glide?.grip;
 if(grip){
   const u=Math.min(t,(c.n-1)/100-t);
   const closed=at=>at?(grip.cuff?.52:1)*fade(at-.105,at+.04,u):0;
   const near=closed(grip.catchAt),far=closed(grip.twoAt);
   if(c.start.state[0]===1)gripAmount.set(far,near);
   else gripAmount.set(near,far);
 }
 for(const h of c.holds||[]){
   if(!h.catchAt&&!h.twoAt)continue;
   const close=(start,end=h.end+h.start-start)=>start==null?0:
     (h.cuff?.52:1)*fade(start-.105,start+.04,t)*(1-fade(end-.04,end+.105,t));
   const a=close(h.catchAt,h.releaseAt),b=close(h.twoAt);
   gripAmount.x=Math.max(gripAmount.x,h.foot==='G'?b:a);
   gripAmount.y=Math.max(gripAmount.y,h.foot==='G'?a:b);
 }
}
const head= `
varying vec3 c, n, pos, params;
`;
const vert=head+`
 attribute vec3 tint,finish,joints;
 uniform mat4 rig[${info.names.length}];
 uniform vec2 grip;
 void main(){
   mat4 m=mat4(1.);
   vec3 vtx=position,nrm=normal;
   #ifdef SKATE
   m=rig[int(joints.x)]*joints.z+rig[int(joints.y)]*(1.-joints.z);
   int hand=int(joints.x);
   float curl=hand==${boneIndex("Main.G")}?grip.x:hand==${boneIndex("Main.D")}?grip.y:0.;
   if(curl>.001){
     float palm=${info.rest[boneIndex("Main.G")][2].toFixed(6)}-.079;
     float u=palm-position.z;
     if(u>0.){
       float r=.032/curl,a=u/r,c1=cos(a),s1=sin(a);
       vtx.y=(r+position.y)*c1-r;
       vtx.z=palm-(r+position.y)*s1;
       nrm.yz=mat2(c1,-s1,s1,c1)*normal.yz;
     }
   }
   #endif
   pos=(m*vec4(vtx,1.)).xyz;n=mat3(m)*nrm;
   c=tint;params=finish;
   #ifdef MIRROR
   pos.z=-pos.z;
   #endif
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`;
const frag=head+`
 vec3 film(vec3 x){return min(vec3(1.),(x*(1.9*x+.14))/(x*(1.91*x+.59)+.22));}
 void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-pos);
 if(dot(V,N)<0.)N=-N;
 vec3 K=normalize(vec3(.48,-.62,.76)),F=normalize(vec3(-.84,-.43,.46)),B=normalize(vec3(-.51,.66,.31));
 #ifdef SKATE
 float rough=params.x, metal=params.y;
 float nk=max(0.,dot(N,K)),nf=max(0.,dot(N,F)),nb=max(0.,dot(N,B));
 float rim=pow(1.-clamp(dot(V,N),0.,1.),3.);
 float sharp=3.0/(rough*rough+.005);
 float spec=pow(max(dot(N,normalize(K+V)),0.),sharp)+.5*pow(max(dot(N,normalize(F+V)),0.),sharp)+1.4*pow(max(dot(N,normalize(B+V)),0.),sharp);
 vec3 light=vec3(.44,.49,.59)+vec3(1.05,.94,.82)*nk+vec3(.29,.42,.55)*nf+vec3(.44,.65,.85)*nb;
 vec3 rad=c*(light*(1.-.33*metal)+params.z)+mix(vec3(.038),c,metal)*spec*(1.55+.03*sharp);
 rad+=rim*vec3(.07,.14,.22)*(.36+nb*2.7)+rim*metal*c;
 float bounce=.74+.26*smoothstep(.00,.09,pos.z);
 vec3 color=film(rad*bounce);
 #ifdef MIRROR
 color=mix(vec3(.27,.46,.58),color,.6);
 #endif
 #else
 vec3 color=c*(.48+params.z+max(0.,N.z)*.65+max(0.,dot(N,K))*.21)+vec3(.001,.003,.008);
 #endif
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`;
function mesh(geometry,material,order){
 const o=new T.Mesh(geometry,material);o.frustumCulled=false;o.renderOrder=order;scene.add(o);return o;
}
function shade(defines){return new T.ShaderMaterial({defines,uniforms:{rig:{value:bones},grip:{value:gripAmount}},vertexShader:vert,fragmentShader:frag,side:T.DoubleSide})}
mesh(rink,shade({}),0);
const mirror=mesh(skater,shade({SKATE:1,MIRROR:1}),1);
const actor=mesh(skater,shade({SKATE:1}),2);
const ice=new T.ShaderMaterial({
 uniforms:{P:{value:root},L:{value:L},R:{value:R}},transparent:true,
 vertexShader:`varying vec3 pp;void main(){pp=position;gl_Position=projectionMatrix*viewMatrix*vec4(pp,1.);}`,
 fragmentShader:`
 uniform vec3 P,L,R;
 varying vec3 pp;
 float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(rnd(i),rnd(i+vec2(1,0)),u.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),u.x),u.y);}
 float shade(vec3 origin,vec2 size){vec2 d=(origin.xy-pp.xy)/size;return exp(-dot(d,d)-5.*abs(origin.z));}
 void main(){
 vec2 uv=pp.xy;
 float dist=length(uv-P.xy);
 float n=.20*noise(uv*.5)+.28*noise(uv*1.9)+.25*noise(uv*6.)+.14*noise(uv*15.)+.13*noise(uv*89.);
 float glow=.6*exp(-.027*dist*dist)+.35*exp(-.00038*dot(uv,uv));
 vec3 base=mix(vec3(.065,.183,.275),vec3(.65,.813,.878),glow+.21*(n-.5));
 float shadow=shade(L,vec2(.082,.216))*.58+shade(R,vec2(.082,.216))*.58+shade(L,vec2(.24,.37))*.16+shade(R,vec2(.24,.37))*.16;
 vec2 d=(uv-P.xy+vec2(.14,-.095))/vec2(.54,.91);shadow+=.21*exp(-dot(d,d))*exp(-1.9*max(0.,P.z-.97));
 base*=1.-min(shadow,.72)*vec3(.84,.72,.62);
 gl_FragColor=vec4(base,.837+.107*smoothstep(.1,2.4,dist)+.056*(n-.5));
 #include <colorspace_fragment>
 }`
});
const floorIce=mesh(new T.PlaneGeometry(61,74),ice,3);
let seed=651;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
let scratches=[];
for(let i=0;i<387;i++){
 let cx=rand()*21-10.5,cy=rand()*34-17,r=2+10*rand(),st=rand()*6.28,span=.34+rand()*1.94;
 const pt=t=>[cx+r*Math.cos(t),cy+r*Math.sin(t),.001];
 for(let k=0;k<32;k++)scratches.push(...pt(st+k*span/32),...pt(st+(k+1)*span/32));
}
const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(scratches,3));
const scratch=new T.LineSegments(lg,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.095,depthWrite:false}));scene.add(scratch);scratch.renderOrder=4;
