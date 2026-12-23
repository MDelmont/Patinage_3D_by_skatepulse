// Physique des cheveux : stable, longueur gardée, pas de traversée, gravité dans le bon sens, retour en arrière identique.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync(path.resolve(__dirname,'../src/web/physique.js'),'utf8');
const m=vm.runInNewContext(code+';({NOEUDS,PAS_CHEVEUX,creerGuides,creerElan,relier,tranches,dansTranches,inverser,transformer})',{});
const {NOEUDS:K,PAS_CHEVEUX:H}=m,ident=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
// Repère tourné autour de X (tête penchée) puis de Z (rotation), posé en (x,y,z).
const repere=(pen,tour,x=0,y=0,z=0)=>{const [c,s,C,S]=[Math.cos(pen),Math.sin(pen),Math.cos(tour),Math.sin(tour)];return [C,S,0,0,-S*c,C*c,s,0,S*s,-C*s,c,0,x,y,z,1]};
// Un crâne, un buste, et douze mèches de 30 cm qui tombent dans le dos.
const boule=[],buste=[];for(let i=0;i<4000;i++){const a=i*2.399,z=1-2*(i+.5)/4000,r=Math.sqrt(1-z*z);boule.push(.08*r*Math.cos(a),.08*r*Math.sin(a),.08+.08*z);buste.push(.17*Math.cos(a),.09*Math.sin(a),-.5+.4*i/4000)}
const base=[],libre=[];for(let c=0;c<12;c++)for(let j=0;j<K;j++){const s=j/(K-1);base.push((c-5.5)*.012,.085+.03*Math.min(1,3*s),.10-.30*s);libre.push(Math.min(1,Math.max(0,s*7)))}
const volumes=()=>[{type:'tranches',os:0,forme:m.tranches(boule,.0,.158)},{type:'tranches',os:1,forme:m.tranches(buste,-.49,-.11)},{type:'segment',os:1,forme:{a:[.2,0,-.12],b:[.2,0,-.4]},rayon:.05}];
const creer=()=>m.creerGuides(Float32Array.from(base),Float32Array.from(libre),new Float32Array(12*K).fill(.003),volumes(),[ident(),ident()]);
const pointes=(g,f)=>{let s=0;for(let c=0;c<g.G;c++)s+=f(3*(c*K+K-1));return s/g.G};
const longueur=(g,nom)=>{for(let i=0;i<12*K;i++){assert(Number.isFinite(g.X[3*i]),nom+' : nombre invalide');if(i%K){const l=Math.hypot(...[0,1,2].map(k=>g.X[3*i+k]-g.X[3*i-3+k]));assert(Math.abs(l/g.long[i]-1)<.001,nom+' : cheveu étiré')}}};
// À l'arrêt, la coiffure bouge peu et se fige.
let g=creer(),o=[ident(),ident()];g.placer(o);let haut=0;for(let i=0;i<360;i++){g.avancer(o);haut=Math.max(haut,pointes(g,k=>g.X[k+2]-base[k+2]))}
assert(haut<.01,'les cheveux se soulèvent tout seuls de '+haut);assert(pointes(g,k=>Math.hypot(...[0,1,2].map(q=>g.X[k+q]-base[k+q])))<.05,'la coiffure ne tient pas');
let avant=g.X.slice();g.avancer(o);assert(g.X.every((x,i)=>Math.abs(x-avant[i])<2e-4),'la coiffure tremble');
// Tête en bas : les pointes passent sous la tête.
g=creer();o=[repere(Math.PI,0),repere(Math.PI,0)];g.placer(o);for(let i=0;i<360;i++)g.avancer(o);longueur(g,'tête en bas');assert(pointes(g,k=>g.X[k+2])<-.2,'les cheveux ne pendent pas');
// Rotation d'un quadruple saut : les cheveux s'écartent, sans s'étirer.
g=creer();g.placer([ident(),ident()]);const loin=()=>pointes(g,k=>Math.hypot(g.X[k],g.X[k+1])),d0=loin();
for(let i=0,a=0;i<240;i++){a+=Math.min(1,i/40)*30*H;const r=repere(0,a,0,3*i*H,.4*Math.sin(i/40));g.avancer([r,r]);longueur(g,'saut')}
const c0=()=>{let s=0;const r=[];for(let c=0;c<12;c++){const p=3*(c*K+K-1);s+=Math.hypot(g.X[p]-g.X[3*c*K],g.X[p+1]-g.X[3*c*K+1])}return s/12};
assert(c0()>d0*.5+.05,'les cheveux ne s’écartent pas en tournant : '+c0());
// La tête se renverse et le buste se cambre : rien ne traverse.
g=creer();g.placer([ident(),ident()]);const inv=new Float64Array(16),p=[0,0,0];let dedans=0,total=0;const v=volumes();
for(let i=0;i<480;i++){const r=[repere(-.7*Math.sin(i/60),.8*Math.sin(i/37)),repere(.3*Math.sin(i/80),0)];g.avancer(r);for(const q of v.slice(0,2)){m.inverser(r[q.os],inv);for(let k=0;k<12*K;k++)if(libre[k]>=1){m.transformer(inv,g.X[3*k],g.X[3*k+1],g.X[3*k+2],p,0);total++;if(m.dansTranches(q.forme,...p)<.9)dedans++}}}
assert(dedans/total<.01,'traversée du corps : '+(100*dedans/total).toFixed(1)+' %');
// Reprendre un repère redonne exactement la suite.
const repris=g.noter(),suite=()=>{for(let i=0;i<60;i++)g.avancer([repere(.01*i,.02*i),ident()]);return Array.from(g.X)},un=suite();g.reprendre(repris);assert.deepStrictEqual(suite(),un,'le retour en arrière change le mouvement');
// Une queue avec sa touffe fait une seule mèche guide ; les cheveux courts n'en ont pas.
const axe=Array.from({length:40},(_,i)=>[0,.1,.1-.006*i]),touffe=Array.from({length:10},(_,i)=>[0,.1,-.13-.007*i]);
const ruban=[],brin=(regle,x,y,z,dz,k)=>{const v0=ruban.length/3;for(let i=0;i<k;i++)for(let c=0;c<2;c++)ruban.push(x,y,z-dz*i);return {regle,k,v:v0}};
const brins=[...Array(20)].map((_,i)=>brin('fixe',.004*Math.cos(i),.1+.004*Math.sin(i),.1,.0078,40)).concat([brin(undefined,.05,.08,.12,.002,5)]);
const b={repos:Float32Array.from(ruban),anc:new Uint16Array(ruban.length/3),brins,axes:[{regle:'fixe',axe},{regle:'fixe',axe:touffe}]},l=m.relier(b,new Float32Array([.05,.08,.12]));
assert.strictEqual(l.base.length,3*K);assert(l.base[3*K-1]<-.18,'la touffe est oubliée');assert(l.liens[0]<65535&&l.liens[l.liens.length-4]===65535);
const e=m.creerElan();for(let i=0;i<600;i++){e.avancer(repere(0,0,0,0,i<300?.1*Math.sin(i/6):0),1);const d=e.lire(ident(),1);assert(Math.hypot(...d)<=.41)}assert(Math.hypot(...e.lire(ident(),1))<.01,'les cheveux courts ne se calment pas');
console.log('OK physique des cheveux : stable, '+(100*dedans/total).toFixed(2)+' % dans le corps, retour en arrière identique');
