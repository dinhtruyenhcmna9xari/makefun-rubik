// cube.js - Kociemba two-phase model: facelets, cubies, coordinates, move + pruning tables.
const FL=[];
for(let f=0;f<6;f++)for(let r=0;r<3;r++)for(let c=0;c<3;c++){
 let p,n;
 if(f===0){p=[c-1,1,r-1];n=[0,1,0];}
 else if(f===1){p=[1,1-r,c-1];n=[1,0,0];}
 else if(f===2){p=[c-1,1-r,1];n=[0,0,1];}
 else if(f===3){p=[c-1,-1,1-r];n=[0,-1,0];}
 else if(f===4){p=[-1,1-r,1-c];n=[-1,0,0];}
 else{p=[1-c,1-r,-1];n=[0,0,-1];}
 FL.push([p,n]);
}
const K=(p,n)=>p.join()+"/"+n.join();
const IDX=new Map(FL.map((v,i)=>[K(v[0],v[1]),i]));
const ROT=[(x,y,z)=>[-z,y,x],(x,y,z)=>[x,z,-y],(x,y,z)=>[y,-x,z],(x,y,z)=>[z,y,-x],(x,y,z)=>[x,-z,y],(x,y,z)=>[-y,x,z]];
const LAYER=[[1,1],[0,1],[2,1],[1,-1],[0,-1],[2,-1]];
function facePerm(f){
 const R=ROT[f],ax=LAYER[f][0],v=LAYER[f][1],pm=new Array(54);
 for(let i=0;i<54;i++){
  const p=FL[i][0],n=FL[i][1];
  if(p[ax]!==v){pm[i]=i;continue;}
  pm[i]=IDX.get(K(R(p[0],p[1],p[2]),R(n[0],n[1],n[2])));
 }
 return pm;
}
function compPerm(A,B){const o=new Array(54);for(let i=0;i<54;i++)o[i]=B[A[i]];return o;}
export const FACEPERM=[];
for(let f=0;f<6;f++){const p1=facePerm(f),p2=compPerm(p1,p1),p3=compPerm(p2,p1);FACEPERM.push(p1,p2,p3);}
export function applyFace(st,pm){const o=new Array(54);for(let i=0;i<54;i++)o[pm[i]]=st[i];return o;}
export const CORNER_F=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
export const EDGE_F=[[5,10],[7,19],[3,37],[1,46],[32,16],[34,25],[30,43],[28,52],[23,12],[21,39],[50,41],[48,14]];
export const CORNER_C=[[0,1,2],[0,2,4],[0,4,5],[0,5,1],[3,2,1],[3,4,2],[3,5,4],[3,1,5]];
export const EDGE_C=[[0,1],[0,2],[0,4],[0,5],[3,1],[3,2],[3,4],[3,5],[2,1],[2,4],[5,4],[5,1]];
const CK=new Map(CORNER_C.map((c,i)=>[[...c].sort((a,b)=>a-b).join(),i]));
const EK=new Map(EDGE_C.map((c,i)=>[[...c].sort((a,b)=>a-b).join(),i]));
export function faceToCubie(st){
 const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);
 for(let i=0;i<8;i++){
  const f=[st[CORNER_F[i][0]],st[CORNER_F[i][1]],st[CORNER_F[i][2]]];
  cp[i]=CK.get([...f].sort((a,b)=>a-b).join());
  co[i]=f.indexOf(cp[i]<4?0:3);
 }
 for(let i=0;i<12;i++){
  const f=[st[EDGE_F[i][0]],st[EDGE_F[i][1]]];
  ep[i]=EK.get([...f].sort((a,b)=>a-b).join());
  eo[i]=i<8?(f[0]===0||f[0]===3?0:1):(f[0]===2||f[0]===5?0:1);
 }
 return{cp,co,ep,eo};
}
export function cubieToFace(cp,co,ep,eo){
 const st=new Array(54);
 for(let i=0;i<8;i++){const c=cp[i],o=co[i];for(let j=0;j<3;j++)st[CORNER_F[i][j]]=CORNER_C[c][(j-o+3)%3];}
 for(let i=0;i<12;i++){const e=ep[i],f=eo[i];for(let j=0;j<2;j++)st[EDGE_F[i][j]]=EDGE_C[e][(j-f+2)%2];}
 return st;
}
export const SOLVED_F=(()=>{const s=[];for(let f=0;f<6;f++)for(let k=0;k<9;k++)s.push(f);return s;})();
export function parseFacelets(str){
 const map={U:0,R:1,F:2,D:3,L:4,B:5};
 const s=[];
 for(const ch of str.trim()){if(map[ch]===undefined)throw new Error("bad facelet "+ch);s.push(map[ch]);}
 if(s.length!==54)throw new Error("need 54 facelets");
 return s;
}
export const MOVE_CP=[],MOVE_CO=[],MOVE_EP=[],MOVE_EO=[];
for(let m=0;m<18;m++){
 const a=faceToCubie(applyFace(SOLVED_F,FACEPERM[m]));
 const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);
 for(let j=0;j<8;j++){const s=a.cp[j];cp[s]=j;co[s]=a.co[j];}
 for(let j=0;j<12;j++){const s=a.ep[j];ep[s]=j;eo[s]=a.eo[j];}
 MOVE_CP.push(cp);MOVE_CO.push(co);MOVE_EP.push(ep);MOVE_EO.push(eo);
}
const FACT=[1,1,2,6,24,120,720,5040,40320];
export function permRank(a){let r=0;for(let i=0;i<a.length;i++){let s=0;for(let j=i+1;j<a.length;j++)if(a[j]<a[i])s++;r+=s*FACT[a.length-1-i];}return r;}
export function permUnrank(r,n){const a=[],p=[...Array(n).keys()];for(let i=n-1;i>=0;i--){const f=FACT[i];a.push(p.splice(Math.floor(r/f),1)[0]);r%=f;}return a;}
function C(n,k){if(k<0||k>n)return 0;let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r;}
function combRank(pos){let r=0;for(let k=0;k<4;k++)r+=C(pos[k],k+1);return r;}
function combUnrank(r){const pos=[];let x=11;for(let k=4;k>=1;k--){while(C(x,k)>r)x--;pos.unshift(x);r-=C(x,k);x--;}return pos;}
export function twistCoord(co){let t=0;for(let i=0;i<7;i++)t+=co[i]*Math.pow(3,i);return t;}
export function twistDecode(t){const co=new Array(8);let s=0;for(let i=0;i<7;i++){co[i]=t%3;t=(t/3)|0;s+=co[i];}co[7]=(3-s%3)%3;return co;}
export function flipCoord(eo){let t=0;for(let i=0;i<11;i++)t+=eo[i]*(1<<i);return t;}
export function flipDecode(t){const eo=new Array(12);let s=0;for(let i=0;i<11;i++){eo[i]=t&1;t>>=1;s+=eo[i];}eo[11]=s%2;return eo;}
export function sliceCoord(ep){const pos=[];for(let i=0;i<12;i++)if(ep[i]>=8)pos.push(i);return combRank(pos);}
export function sliceDecode(s){const pos=combUnrank(s),ep=new Array(12);let u=0,l=8;for(let i=0;i<12;i++){if(pos.includes(i))ep[i]=l++;else ep[i]=u++;}return ep;}
export function cpCoord(cp){return permRank(cp);}
export function ep8Coord(ep){return permRank(ep.slice(0,8));}
export function spCoord(ep){return permRank(ep.slice(8).map(v=>v-8));}
function buildTwistMove(){const T=new Int16Array(2187*18);for(let t=0;t<2187;t++){const co=twistDecode(t);for(let m=0;m<18;m++){const nc=new Array(8);for(let i=0;i<8;i++)nc[MOVE_CP[m][i]]=(co[i]+MOVE_CO[m][i])%3;T[t*18+m]=twistCoord(nc);}}return T;}
function buildFlipMove(){const T=new Int16Array(2048*18);for(let t=0;t<2048;t++){const eo=flipDecode(t);for(let m=0;m<18;m++){const ne=new Array(12);for(let i=0;i<12;i++)ne[MOVE_EP[m][i]]=eo[i]^MOVE_EO[m][i];T[t*18+m]=flipCoord(ne);}}return T;}
function buildSliceMove(){const T=new Int16Array(495*18);for(let s=0;s<495;s++){const ep=sliceDecode(s);for(let m=0;m<18;m++){const ne=new Array(12);for(let i=0;i<12;i++)ne[MOVE_EP[m][i]]=ep[i];T[s*18+m]=sliceCoord(ne);}}return T;}
function buildCpMove(){const T=new Int32Array(40320*18);for(let c=0;c<40320;c++){const cp=permUnrank(c,8);for(let m=0;m<18;m++){const nc=new Array(8);for(let i=0;i<8;i++)nc[MOVE_CP[m][i]]=cp[i];T[c*18+m]=permRank(nc);}}return T;}
function buildEp8Move(moves){const T=new Int32Array(40320*moves.length);for(let c=0;c<40320;c++){const ep=[...permUnrank(c,8),8,9,10,11];for(let mi=0;mi<moves.length;mi++){const m=moves[mi],ne=new Array(12);for(let i=0;i<12;i++)ne[MOVE_EP[m][i]]=ep[i];T[c*moves.length+mi]=permRank(ne.slice(0,8));}}return T;}
function buildSpMove(moves){const T=new Int16Array(24*moves.length);for(let c=0;c<24;c++){const ep=[0,1,2,3,4,5,6,7,...permUnrank(c,4).map(v=>v+8)];for(let mi=0;mi<moves.length;mi++){const m=moves[mi],ne=new Array(12);for(let i=0;i<12;i++)ne[MOVE_EP[m][i]]=ep[i];T[c*moves.length+mi]=permRank(ne.slice(8).map(v=>v-8));}}return T;}
function buildPrune(size,step,moves){
 const d=new Int8Array(size).fill(-1);d[0]=0;
 const q=[0];let h=0;
 while(h<q.length){const s=q[h++],ds=d[s]+1;for(const m of moves){const ns=step(s,m);if(d[ns]<0){d[ns]=ds;q.push(ns);}}}
 return d;
}
export const P2MOVES=[0,1,2,9,10,11,4,13,7,16];
export const ALLMOVES=[...Array(18).keys()];
export let TWIST_MOVE,FLIP_MOVE,SLICE_MOVE,CP_MOVE,EP8_MOVE,SP_MOVE;
export let FLIP_SLICE_PRUN,TWIST_SLICE_PRUN,CP_SP_PRUN,EP8_SP_PRUN;
export function buildTables(){
 TWIST_MOVE=buildTwistMove();FLIP_MOVE=buildFlipMove();SLICE_MOVE=buildSliceMove();CP_MOVE=buildCpMove();
 EP8_MOVE=buildEp8Move(P2MOVES);SP_MOVE=buildSpMove(P2MOVES);
 FLIP_SLICE_PRUN=buildPrune(2048*495,(s,m)=>FLIP_MOVE[(s/495|0)*18+m]*495+SLICE_MOVE[(s%495)*18+m],ALLMOVES);
 TWIST_SLICE_PRUN=buildPrune(2187*495,(s,m)=>TWIST_MOVE[(s/495|0)*18+m]*495+SLICE_MOVE[(s%495)*18+m],ALLMOVES);
 CP_SP_PRUN=buildPrune(40320*24,(s,m)=>CP_MOVE[(s/24|0)*18+P2MOVES[m]]*24+SP_MOVE[(s%24)*10+m],[...Array(10).keys()]);
 EP8_SP_PRUN=buildPrune(40320*24,(s,m)=>EP8_MOVE[(s/24|0)*10+m]*24+SP_MOVE[(s%24)*10+m],[...Array(10).keys()]);
}
