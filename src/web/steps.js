// Un pas est décrit par sa famille et sa carre d'entrée. Les huit
// profils sont partagés par tous les mouvements, y compris les miroirs.
const stepKey=(base,edge,turns=3)=>turns!==3?base+':'+edge+':'+turns:edge==='LFO'?base:base+':'+edge;
const isStSq=cell=>cell?.type==='StSq'&&Array.isArray(cell.steps);
const isChSq=cell=>cell?.type==='ChSq'&&Array.isArray(cell.moves);
const cellMoves=cell=>isStSq(cell)?cell.steps:isChSq(cell)?cell.moves:cell;
const makeStSq=steps=>({type:'StSq',steps:steps.slice()});
const isStepGroup=group=>Array.isArray(group)&&group.length>=2&&group.every(k=>stepKeys.has(k));
const stepData=key=>typeof key==='string'&&Object.hasOwn(info.clips,key)?info.clips[key].step:null;
const stepKeys=new Set();
const routePreset=["threeEdge","changeedge:LBI","bracket:LBO","mohawk:LFI","loop:RBI","counter:RBI","twEdge:RFI","rocker:RFI","choctaw:RBI"];
const stepChain=['rocker','counter:LBO','loop'];
const crossChain=['cross','roll','toesteps:RFO'];
function leadingFoot(step,time){
 const first=step.entry[0]==='L'?0:1;
 return first^(step.changes.filter(at=>time>=at).length%2);
}
const edgePair=step=>step.entry+' → '+step.exit;
const sideName=code=>code[0]==='L'?'Gauche':'Droit';
const edgeName=code=>(code[1]==='F'?'avant':'arrière')+' '+(code[2]==='O'?'extérieur':'intérieur');
const edgeTitle=code=>sideName(code)+' · '+edgeName(code);
function initSteps(){
 const flip=code=>(code[0]==='L'?'R':'L')+code.slice(1);
 const register=(key,c)=>{
   const step=c.step;
   if(step.plants)c.hits=step.plants.map((t,i)=>[step.changes[i],leadingFoot(step,t)?'D':'G']);
   stepKeys.add(key);info.clips[key]=c;
   library.profiles[key]=['pas'+step.entry,'pas'+step.exit];
   items[key]=[c.label,c.type,c.phases];
 };
 for(const key of [...Object.keys(library.moves),...Object.keys(library.steps)]){
   const c=info.clips[key];
   if(!c.step)continue;
   register(key,c);
   const step={...c.step,entry:flip(c.step.entry),exit:flip(c.step.exit)};
   const data=new Float32Array(stride*c.n),contacts=new Float32Array(6*c.n);
   for(let i=0;i<c.n;i++)projectSpin(c,i,0,true,data,contacts,i);
   register(stepKey(step.base,step.entry,step.turns),{...c,step,offset:0,sample:0,
     start:reflectAnchor(c.start),end:reflectAnchor(c.end),poseData:data,bladeData:contacts});
 }
}
initSteps();

// Changer une entrée conserve les raccords déjà compatibles en aval,
// et laisse intacts les pas que l'utilisateur avait détachés de la suite.
function setStepEntry(list,i,code){
 const next=list.slice();
 for(let j=i;j<list.length;j++){
   const here=edgeData(list[j]);
   if(!here||j>i&&edgeData(list[j-1]).exit!==here.entry)break;
   const key=compatibleKey(here,code);
   if(!stepKeys.has(key)&&!glideOptions(key)&&!aerialData(key))break;
   next[j]=key;
   code=edgeData(next[j]).exit;
 }
 return next;
}
function appendStep(list,id){
 const step=edgeData(id),previous=edgeData(list.at(-1));
 if(!step||!previous)return id;
 const code=step.outer?previous.exit.slice(0,2)+'O':previous.exit;
 return compatibleKey(step,code)||compatibleKey(step,code[0]+'F'+code[2])||compatibleKey(step,code[0]+step.entry.slice(1))||id;
}
function studyInfo(key){
 if(key==='three')return {base:key,entry:'LFO',exit:'LBI',turn:'Dans la courbe',detail:'Même lobe, carre inversée',
   cues:[[.88,'Entrée'],[2,'Pivot'],[3.18,'Sortie']]};
 if(key==='tw')return {base:key,entry:'LFO',exit:'LFO',turn:'Trois tours en glisse',detail:'Rotation et déplacement',
   cues:[[.55,'Entrée'],[1.13,'Tour 1'],[1.86,'Tour 2'],[2.62,'Tour 3'],[3.52,'Sortie']]};
 return edgeData(key);
}
