'use strict';
async function start(){
const $=id=>document.getElementById(id);
const stage=$('stage'),canvas=$('canvas'),strip=$('strip');
const T=THREE,M=T.Matrix4,V=T.Vector3,Q=T.Quaternion;
const info=assets.rig,library=assets.library;
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(0x16334b);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.023,145);
camera.up.set(0,0,1);
async function decode(file,n){
 if(file.signature!==info.signature)throw Error('Squelette incompatible');
 const str=atob(file.data),bytes=new Uint8Array(str.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i);
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 const arr=new Uint8Array(n*4);let off=0;
 while(true){
  const {done,value}=await reader.read();if(done)break;
  if(off+value.byteLength>arr.length){await reader.cancel();throw Error('Dimensions non valides')}
  arr.set(value,off);off+=value.length;
 }
 if(off!==arr.length)throw Error('Fichier incomplet');
 return arr.buffer;
}
async function unpack(file){
 const [len,index]=file.lengths;
 if(!Number.isInteger(len)||!Number.isInteger(index)||len<45||len%15||index<3||index%3||index>3000000||len>6000000)throw Error('Géométrie invalide');
 const buf=await decode(file,len+index);
 const coords=new Float32Array(buf,0,len),tri=new Uint32Array(buf,4*len,index);
 if(!coords.every(Number.isFinite)||!tri.every(i=>i<len/15))throw Error('Géométrie invalide');
 for(let i=12;i<len;i+=15)for(let k=i;k<=i+1;k++)if(!Number.isInteger(coords[k])||coords[k]<0||coords[k]>=info.names.length||coords[i+2]<0||coords[i+2]>1.001)throw Error('Poids invalides');
 const g=geometrie(coords,tri);
 // Plages de sommets nommées : peau, iris, cheveux… Voir src/models/zones.py.
 g.userData.zones=file.zones||[['',len/15]];
 if(g.userData.zones.reduce((n,z)=>n+z[1],0)!==len/15)throw Error('Zones invalides');
 return g;
}
function geometrie(coords,tri){
 const array=new T.InterleavedBuffer(coords,15),g=new T.BufferGeometry();
 ['position','normal','tint','finish','joints'].forEach((a,i)=>g.setAttribute(a,new T.InterleavedBufferAttribute(array,3,i*3)));
 g.setIndex(new T.BufferAttribute(tri,1));return g;
}
let chosen=library.models[0];
try{const id=localStorage.getItem('patinage.studio.skin');if(library.models.includes(id))chosen=id}catch{}
const skater=await unpack(assets[chosen]),rink=await unpack(assets.rink);
const bones=info.names.map(()=>new M()),inv=info.rest.map(p=>new M().makeTranslation(-p[0],-p[1],-p[2]));
const root=new V(),L=new V(),R=new V(),q=new Q(),q2=new Q(),p=new V(),p2=new V(),s=new V(),s2=new V();
const boneIndex=k=>info.names.indexOf(k);
const leftSkate=boneIndex('Patin.G'),rightSkate=boneIndex('Patin.D');
const dataClips=Object.entries({...library.moves,...library.bridges,...library.transfers,...library.leads,...library.changes,...library.footwork,...library.flights,...library.styles,...library.steps,...library.glides});
const samples=dataClips.reduce((a,[_,name])=>a+assets[name].n,0);
const clip=new Float32Array(samples*info.names.length*10),marks=new Float32Array(samples*6);
info.clips={};let cursor=0;
// Décompresser par groupes : le navigateur en traite plusieurs à la fois.
const GROUPE=48;let bruts=[];
for(const [rang,[id,name]] of dataClips.entries()){
 if(rang%GROUPE===0)bruts=await Promise.all(dataClips.slice(rang,rang+GROUPE).map(([,k])=>decode(assets[k],assets[k].n*(info.names.length*10+6))));
 const c=assets[name],len=c.n*info.names.length*10,raw=bruts[rang%GROUPE];
 clip.set(new Float32Array(raw,0,len),cursor*info.names.length*10);
 marks.set(new Float32Array(raw,len*4,c.n*6),cursor*6);
 info.clips[id]={...c,...library.jumps[id],offset:cursor*info.names.length*10,sample:cursor};
 cursor+=c.n;
}
const items=Object.fromEntries(Object.keys(library.moves).map(k=>{
 const f=info.clips[k];return [k,[f.label,f.type,f.phases]];
}));
const idsOfModels=library.models.slice();
