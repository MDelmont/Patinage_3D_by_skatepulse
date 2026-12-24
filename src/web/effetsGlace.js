// Effets sur la glace : trace, étincelles, pétales et flammes. Tout est préparé pour le parcours entier, puis
// la carte graphique ne montre que l'instant demandé : la lecture peut reculer ou sauter sans rien perdre.
const effetsGlace=(()=>{
 const groupe=new T.Group(),u={temps:{value:0},ecran:{value:1}};scene.add(groupe);let cle='',parcours=null;
 const VIE_TRACE=6,vers=`uniform float temps;`;
 const ruban=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec2 info;varying vec2 i;varying vec3 q;void main(){i=info;q=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:vers+`varying vec2 i;varying vec3 q;
  void main(){float a=temps-i.y;if(a<0.||a>${VIE_TRACE}.)discard;
   float b=floor(clamp(i.x*.5+.5,0.,.999)*6.);vec3 c=b<.5?vec3(1.,.10,.16):b<1.5?vec3(1.,.42,.04):b<2.5?vec3(1.,.86,.10):b<3.5?vec3(.12,.85,.28):b<4.5?vec3(.10,.50,1.):vec3(.60,.20,1.);
   float g=fract(sin(dot(floor(q.xy*260.),vec2(12.9898,78.233)))*43758.5453),e=step(.985,g)*pow(.5+.5*sin(temps*7.+g*900.),6.);
   float o=(1.-smoothstep(${VIE_TRACE}.*.45,${VIE_TRACE}.,a))*(1.-smoothstep(.90,1.,abs(i.x)));
   gl_FragColor=vec4(c*(1.+.6*exp(-a*3.))+e,o*.94);
   #include <colorspace_fragment>
  }`});
 // genre : 0 étincelle, 1 pétale, 2 flamme.
 const grains=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:vers+`uniform float ecran;attribute vec3 elan,teinte;attribute vec4 info;varying vec3 c;varying vec4 v;
  void main(){float a=temps-info.x,k=a/info.y,g=info.z,h=fract(info.w*7.13);vec3 p=position;float t=0.;
   if(a>=0.&&k<=1.){
    if(g<.5){p+=elan*a;p.z-=4.9*a*a;if(p.z<.004)p.z=.004+abs(p.z)*.25;t=.030*(1.-k*.6);}
    else if(g<1.5){float f=elan.x+elan.y*(1.-exp(-1.1*a)),r=.24+.42*(1.-exp(-1.6*a))+.10*h;p+=vec3(r*cos(f),r*sin(f),.12+elan.z*(1.-exp(-1.5*a))*1.35-.30*a*a*k);p.z=max(p.z,.006);t=.040+.024*h;}
    else{p+=elan*(1.-exp(-3.*a))/3.;p.z+=.04+.5*a*a*2.2;t=(.16+.20*h)*smoothstep(0.,.16,k)*(1.-.70*k);}
   }
   c=teinte;v=vec4(k,g,info.w*6.283+a*(2.+5.*h),h);vec4 q=viewMatrix*vec4(p,1.);gl_Position=t>0.?projectionMatrix*q:vec4(2.,2.,2.,1.);gl_PointSize=max(1.5,t*ecran/max(.05,-q.z));}`,
  fragmentShader:`varying vec3 c;varying vec4 v;
  void main(){vec2 q=gl_PointCoord*2.-1.;float k=v.x,l=length(q);vec3 z;float a;
   if(v.y<.5){float e=1.-smoothstep(.12,.34,l),h=exp(-l*l*5.)*(1.-smoothstep(.75,1.,l));z=(mix(c,vec3(1.,.97,.85),.55)*e+c*h*.75)*(1.-k*k);a=max(e,h*.55)*(1.-k*k);}
   else if(v.y<1.5){float s=sin(v.z),o=cos(v.z);q=mat2(o,-s,s,o)*q;q.x/=.55+.35*sin(v.z*1.7+v.w*9.);float e=length(vec2(q.x*(1.25+.5*q.y),q.y));a=(1.-smoothstep(.80,.98,e))*(1.-smoothstep(.82,1.,k));z=c*(.74+.26*q.y+.16*exp(-q.x*q.x*30.))*a;}
   // Langue de feu : large en bas, pointue en haut, claire au départ puis de la couleur choisie.
   else{float w=mix(1.05,3.2,smoothstep(.5,-1.,q.y)),e=length(vec2(q.x*w+.25*sin(q.y*4.+v.z*3.),q.y)),f=1.-smoothstep(.35,.98,e);vec3 y=c+vec3(.10,.46,.05),h=mix(mix(y,c,smoothstep(.10,.65,k+.35*e)),c*vec3(.55,.30,.40),smoothstep(.65,1.,k));a=f*(1.-smoothstep(.55,1.,k))*.92;z=h*a*1.08;a*=.88;}
   gl_FragColor=vec4(z,a);
   #include <colorspace_fragment>
  }`});
 function preparerRuban(){
  const F=run.frames,p=[],f=[];
  for(let pied=0;pied<2;pied++){
   const lame=i=>F[i]&&F[i].contacts[pied]&&(F[i].surfaces?.[pied]||'blade')==='blade'?F[i].contacts[pied]:null;let avant=null,cote=null;
   for(let i=0;i<F.length;i++){
    const c=lame(i);if(!c){avant=cote=null;continue}
    const a=lame(i-2)||lame(i-1)||c,b=lame(i+2)||lame(i+1)||c,d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>1e-4&&d<.6)cote=[(b[1]-a[1])/d*.06,-(b[0]-a[0])/d*.06];if(!cote){avant=null;continue}
    const ici=[[c[0]+cote[0],c[1]+cote[1]],[c[0]-cote[0],c[1]-cote[1]]];
    if(avant&&Math.hypot(c[0]-avant.c[0],c[1]-avant.c[1])<.27)for(const [q,s,t] of [[avant.ici[0],1,i-1],[avant.ici[1],-1,i-1],[ici[0],1,i],[ici[0],1,i],[avant.ici[1],-1,i-1],[ici[1],-1,i]]){p.push(q[0],q[1],.0075);f.push(s,t/100)}
    avant={c,ici};
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('info',new T.Float32BufferAttribute(f,2));return g;
 }
 // Instants où une lame retouche la glace après un vol.
 function receptions(F){
  const r=[];let vol=0;F.forEach((f,i)=>{const c=f.contacts[0]||f.contacts[1];if(!c)vol++;else{if(vol>=22)r.push({i,c,pied:f.contacts[0]?0:1});vol=0}});return r;
 }
 function preparerGrains(acc){
  const F=run.frames,P=[],E=[],I=[],C=[];let n=0;const h=k=>tirage(n%9973,60+k),mettre=(p,e,i,c)=>{P.push(...p);E.push(...e);I.push(...i);C.push(...c);n++};
  const teintes=v=>lineaire(couleurAccessoire(v));
  if(acc.carre){
   const c=teintes(acc.carre);
   for(let i=4;i<F.length-4;i++)for(let pied=0;pied<2;pied++){
    const q=F[i].contacts[pied],a=F[i-4].contacts[pied],b=F[i+4].contacts[pied];if(!q||!a||!b)continue;
    // Plus la courbe est serrée et rapide, plus la carre mord.
    const v1=[(q[0]-a[0])/.04,(q[1]-a[1])/.04],v2=[(b[0]-q[0])/.04,(b[1]-q[1])/.04],v=Math.hypot(v2[0]+v1[0],v2[1]+v1[1])/2,m=Math.hypot(v2[0]-v1[0],v2[1]-v1[1])/.04;if(v<.5||v>14)continue;
    let nb=Math.min(2.4,.10+.16*Math.max(0,m-1.2)+.10*v);for(;nb>0;nb--){if(tirage(i%9973,50+pied+Math.ceil(nb)*2)>=nb)continue;mettre([q[0],q[1],.008],[v1[0]*(-.12-.25*h(1))+(h(2)-.5)*1.5,v1[1]*(-.12-.25*h(1))+(h(3)-.5)*1.5,.5+1.5*h(4)],[i/100+.01*h(5),.22+.38*h(6),0,h(7)],c)}
   }
   for(const {i,c:q} of receptions(F))for(let k=0;k<70;k++){const a=6.283*h(1),s=.6+2.2*h(2);mettre([q[0],q[1],.01],[s*Math.cos(a),s*Math.sin(a),.8+2.2*h(3)],[i/100,.3+.5*h(4),0,h(5)],c)}
  }
  if(acc.pirouette){
   const c=teintes(acc.pirouette);
   // Une pirouette est centrée sur place entre ces deux instants.
   for(const s of run.parts){
    if(!s.c.center)continue;
    const de=Math.round(100*(s.start+s.c.center[1])),a=Math.min(F.length-1,Math.round(100*(s.start+s.c.center[2]))),sens=1;
    for(let i=Math.max(0,de);i<a;i++)for(let k=0;k<(i-de<30?3:1);k++){const f=F[i],v=.72+.42*h(1);mettre([f.x,f.y,0],[6.283*h(2),sens*(4+3*h(3)),.35+1.25*h(4)],[i/100,1.9+1.3*h(5),1,h(6)],c.map(x=>Math.min(1,x*v+.05*h(7))))}
   }
  }
  if(acc.reception){
   const c=teintes(acc.reception);
   for(const {i,c:q} of receptions(F))for(let k=0;k<230;k++){const a=6.283*h(1),s=.7+2.3*h(2),r=.10*h(3);mettre([q[0]+r*Math.cos(a),q[1]+r*Math.sin(a),.02],[s*Math.cos(a),s*Math.sin(a),.10+1.1*h(4)*h(4)],[i/100+.10*h(5),.45+.65*h(6),2,h(7)],c)}
  }
  const g=new T.BufferGeometry();for(const [k,l,t] of [['position',P,3],['elan',E,3],['info',I,4],['teinte',C,3]])g.setAttribute(k,new T.Float32BufferAttribute(l,t));return g;
 }
 function construire(){
  const acc=perso.accessoires||{},k=JSON.stringify([acc.trace,acc.carre,acc.pirouette,acc.reception]);if(k===cle&&parcours===run)return;cle=k;parcours=run;
  for(const o of [...groupe.children]){o.geometry.dispose();groupe.remove(o)}
  if(!run||!ids.length)return;
  if(acc.trace){const o=new T.Mesh(preparerRuban(),ruban);o.frustumCulled=false;o.renderOrder=8;groupe.add(o)}
  if(acc.carre||acc.pirouette||acc.reception){const o=new T.Points(preparerGrains(acc),grains);o.frustumCulled=false;o.renderOrder=9;groupe.add(o)}
 }
 return {
  montrer(v){groupe.visible=v},
  animer(t){construire();groupe.visible=true;if(!groupe.children.length)return;u.temps.value=t;u.ecran.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360))},
  get groupe(){return groupe}
 };
})();
