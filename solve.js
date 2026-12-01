// solve.js - two-phase IDA* search over the coordinates in cube.js.
import {TWIST_MOVE,FLIP_MOVE,SLICE_MOVE,CP_MOVE,EP8_MOVE,SP_MOVE,FLIP_SLICE_PRUN,TWIST_SLICE_PRUN,CP_SP_PRUN,EP8_SP_PRUN,P2MOVES,MOVE_CP,MOVE_CO,MOVE_EP,MOVE_EO,faceToCubie,parseFacelets,twistCoord,flipCoord,sliceCoord,cpCoord,ep8Coord,spCoord,buildTables} from "./cube.js";
export const NAMES=["U","U2","U'","R","R2","R'","F","F2","F'","D","D2","D'","L","L2","L'","B","B2","B'"];
let BUILT=false;
export function ensureTables(){if(!BUILT){buildTables();BUILT=true;}}
let NODES=0;
function invMove(m){return ((m/3)|0)*3+(2-m%3);}
function applyMove(st,m){
 st.twist=TWIST_MOVE[st.twist*18+m];
 st.flip=FLIP_MOVE[st.flip*18+m];
 st.slice=SLICE_MOVE[st.slice*18+m];
 st.cp=CP_MOVE[st.cp*18+m];
 const ep=st.ep,eo=st.eo,nep=new Array(12),neo=new Array(12);
 for(let i=0;i<12;i++){nep[MOVE_EP[m][i]]=ep[i];neo[MOVE_EP[m][i]]=eo[i]^MOVE_EO[m][i];}
 st.ep=nep;st.eo=neo;
}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^(a>>>15),1|a);t=t+Math.imul(t^(t>>>7),61|t)^t;return((t^(t>>>14))>>>0)/4294967296;};}
function dfs1(st,depth,maxDepth,path,order,deadline){
 if((++NODES&4095)===0&&Date.now()>deadline)return -1;
 if(st.twist===0&&st.flip===0&&st.slice===0)return 1;
 const h=Math.max(FLIP_SLICE_PRUN[st.flip*495+st.slice],TWIST_SLICE_PRUN[st.twist*495+st.slice]);
 if(depth+h>maxDepth)return 0;
 const prev=path.length?((path[path.length-1]/3)|0):-1;
 for(let oi=0;oi<18;oi++){
  const m=order[oi];
  if(((m/3)|0)===prev)continue;
  applyMove(st,m);path.push(m);
  const r=dfs1(st,depth+1,maxDepth,path,order,deadline);
  if(r!==0)return r;
  path.pop();applyMove(st,invMove(m));
 }
 return 0;
}
function dfs2(cp,ep8,sp,depth,maxDepth,path,order,deadline){
 if((++NODES&4095)===0&&Date.now()>deadline)return -1;
 if(cp===0&&ep8===0&&sp===0)return 1;
 const h=Math.max(CP_SP_PRUN[cp*24+sp],EP8_SP_PRUN[ep8*24+sp]);
 if(depth+h>maxDepth)return 0;
 const prev=path.length?((P2MOVES[path[path.length-1]]/3)|0):-1;
 for(let oi=0;oi<10;oi++){
  const mi=order[oi],m=P2MOVES[mi];
  if(((m/3)|0)===prev)continue;
  path.push(mi);
  const r=dfs2(CP_MOVE[cp*18+m],EP8_MOVE[ep8*10+mi],SP_MOVE[sp*10+mi],depth+1,maxDepth,path,order,deadline);
  if(r!==0)return r;
  path.pop();
 }
 return 0;
}
export function solveCube(faceletStr,deadlineMs){
 ensureTables();
 let c;
 try{c=faceToCubie(parseFacelets(faceletStr));}catch{return null;}
 if(c.cp.every((v,i)=>v===i)&&c.co.every(v=>v===0)&&c.ep.every((v,i)=>v===i)&&c.eo.every(v=>v===0))return "";
 const st={twist:twistCoord(c.co),flip:flipCoord(c.eo),slice:sliceCoord(c.ep),cp:cpCoord(c.cp),ep:c.ep.slice(),eo:c.eo.slice()};
 const rng=mulberry32(0xC0FFEE);
 let best=null;
 for(let attempt=0;attempt<6;attempt++){
  if(Date.now()>deadlineMs)break;
  if(best&&best.length<=18)break;
  const order=[...Array(18).keys()];
  for(let i=17;i>0;i--){const j=(rng()*(i+1))|0;const t=order[i];order[i]=order[j];order[j]=t;}
  const h0=Math.max(FLIP_SLICE_PRUN[st.flip*495+st.slice],TWIST_SLICE_PRUN[st.twist*495+st.slice]);
  const maxD1=attempt<3?13:14;
  let p1=null;
  for(let d=h0;d<=maxD1;d++){
   const path=[];
   const stc={twist:st.twist,flip:st.flip,slice:st.slice,cp:st.cp,ep:st.ep.slice(),eo:st.eo.slice()};
   const r=dfs1(stc,0,d,path,order,deadlineMs);
   if(r===1){p1=path.slice();break;}
   if(r===-1)break;
  }
  if(!p1)continue;
  const st2={twist:st.twist,flip:st.flip,slice:st.slice,cp:st.cp,ep:st.ep.slice(),eo:st.eo.slice()};
  for(const m of p1)applyMove(st2,m);
  const cp2=st2.cp,ep82=ep8Coord(st2.ep),sp2=spCoord(st2.ep);
  const h2=Math.max(CP_SP_PRUN[cp2*24+sp2],EP8_SP_PRUN[ep82*24+sp2]);
  const order2=[...Array(10).keys()];
  for(let i=9;i>0;i--){const j=(rng()*(i+1))|0;const t=order2[i];order2[i]=order2[j];order2[j]=t;}
  let p2=null;
  for(let d=h2;d<=20;d++){
   const path=[];
   const r=dfs2(cp2,ep82,sp2,0,d,path,order2,deadlineMs);
   if(r===1){p2=path.map(mi=>P2MOVES[mi]);break;}
   if(r===-1)break;
  }
  if(!p2)continue;
  const total=[...p1,...p2];
  if(!best||total.length<best.length)best=total;
 }
 if(!best)return null;
 return best.map(m=>NAMES[m]).join(" ");
}
