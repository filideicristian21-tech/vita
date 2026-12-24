// Scheletro e matematica delle persone (i corpi sono in avatar.js)
// ---- matematica
const M4={id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},tr:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
 rx(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},ry(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},rz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
 ax(v,a){const l=Math.hypot(...v)||1,x=v[0]/l,y=v[1]/l,z=v[2]/l,c=Math.cos(a),s=Math.sin(a),t=1-c;return new Float32Array([t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1])},pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]};
const PARENT=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,15,0,17,18,19,7,11,8,12];
// ossa in ordine padre-figlio
const BORDER=[0,1,2,3,4,5,6,7,8,21,23,9,10,11,12,22,24,13,14,15,16,17,18,19,20];
/* posa: {b:{osso:[x,y,z]} rotazioni in radianti (x avanti/indietro, y laterale, z torsione), arti gia portati da posa ad A a braccia lungo i fianchi, up:altezza bacino, lean} */
function solve(rest,pose){const G=[],S=new Float32Array(25*16);for(const i of BORDER){const p=PARENT[i],r=rest[i],q=p<0?[0,0,0]:rest[p];let L=M4.tr(r[0]-q[0],r[1]-q[1],r[2]-q[2]);if(i===0)L=M4.mul(M4.tr(pose.sx||0,pose.sy||0,pose.up||0),L);
  const a=pose.b[i];let R=null;if(a)R=M4.mul(M4.rz(a[2]),M4.mul(M4.rx(a[0]),M4.ry(a[1])));if(i===5||i===9){const s=i===5?1:-1,D=M4.ry(s*.50);R=R?M4.mul(R,D):D}if(pose.q&&pose.q[i]){const Q=pose.q[i];R=pose.qw>=1?Q:Swim.mix(R||M4.id(),Q,pose.qw)}
  if(R)L=M4.mul(L,R);G[i]=p<0?L:M4.mul(G[p],L)}
 for(let i=0;i<25;i++)S.set(M4.mul(G[i],M4.tr(-rest[i][0],-rest[i][1],-rest[i][2])),i*16);return{G,S}}
const ungz=async b=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
