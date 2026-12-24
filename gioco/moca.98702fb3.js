// Movimenti registrati: camminata, corsa, attesa, dialogo, telefono. I fotogrammi si fondono fra loro
const Moca=(()=>{const M={ok:false},K=78,TAU=Math.PI*2;let Q=null;
 M.load=async()=>{const u=await ungz(MOCA.d),n=MOCA.n,a=new Int16Array(u.buffer,u.byteOffset,n*(25*4+3)),W=103;Q=new Int16Array(n*W);for(let c=0;c<W;c++){let s=0;const o=c*n;for(let i=0;i<n;i++){s=(s+a[o+i])<<16>>16;Q[i*W+c]=s}}MOCA.d='';M.ok=true};
 const W=103,buf=()=>new Float32Array(W);
 const mixq=(o,p,b,t)=>{for(let k=0;k<25;k++){const i=k*4;let d=o[i]*p[i]+o[i+1]*p[i+1]+o[i+2]*p[i+2]+o[i+3]*p[i+3],s=d<0?-1:1,l=0;for(let j=0;j<4;j++){const v=o[i+j]*(1-t)+p[i+j]*t*s;b[i+j]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)b[i+j]*=l}for(let j=100;j<103;j++)b[j]=o[j]*(1-t)+p[j]*t;return b};
 const A=buf(),B_=buf();
 /* legge un fotogramma; u da 0 a 1 per i cicli, in secondi per gli altri */
 const samp=(name,x,out)=>{const c=MOCA.c[name],n=c[1];let f=c[3]?(x-Math.floor(x))*n:Math.min(n-1.001,x*c[2]);const i=Math.floor(f),t=f-i,j=c[3]?(i+1)%n:Math.min(n-1,i+1),a=(c[0]+i)*W,b=(c[0]+j)*W;for(let k=0;k<W;k++){const s=k<100?1/32767:1/16000;A[k]=Q[a+k]*s;B_[k]=Q[b+k]*s}return mixq(A,B_,out,t)};
 const len=n=>MOCA.c[n][1]/MOCA.c[n][2],spd=n=>MOCA.c[n][3],cyc=n=>spd(n)*len(n);
 /* camminate: ognuno ha la sua, dalla lenta alla corsa */
 const set=p=>{if(p.mw&&p.mw.s===p.sx)return p.mw;const s=p.sx,r=Math.abs(p.seed*3.17)%1,w=p===me?'w2':['w1','w2','w2','w4','w1','w3'][r*6|0];const L=[s+(w==='w3'?'w3':'w0'),s+(w==='w3'||w==='w4'?'w1':w),s+'w5',s+'r0',s+'r1',s+'r2'];const c=[...new Set(L)].sort((a,b)=>spd(a)-spd(b));if(w==='w4')c[0]=s+'w4';return p.mw={s,c}};
 const pick=(p,v)=>{const c=set(p).c;let i=0;while(i<c.length-2&&v>spd(c[i+1]))i++;return[c[i],c[i+1],clamp((v-spd(c[i]))/(spd(c[i+1])-spd(c[i])||1),0,1)]};
 /* quanto si avanza in un ciclo di due passi: cosi i piedi non scivolano */
 M.stride=(p,v)=>{v/=p.sc||1;const[a,b,t]=pick(p,v);return lerp(cyc(a),cyc(b),t)*(p.sc||1)};
 const w1=buf(),w2=buf(),wo=buf(),i1=buf(),i2=buf();
 const LIST={idle:['i1','i2','i3','i5','i1','i2','i4','i6'],talk:['t1','t2','t3'],listen:['l1','l1','l2'],call:['p1'],text:['p2'],sit:['s1'],wave:['wv']};
 /* gesti: una registrazione dopo l'altra, sfumate */
 const act=(p,kind,dt)=>{const s=p.sx,m=p.ma||(p.ma={k:'',n:'',t:0,f:1,pn:'',pt:0});const go=(rest)=>{const L=LIST[kind];let n;let g=0;do{n=s+L[Math.random()*L.length|0]}while(L.length>1&&n===m.n&&g++<5);m.pn=m.n;m.pt=m.t;m.n=n;m.t=m.first?0:Math.random()*len(n)*.6;m.first=1;m.f=m.pn?0:1};if(m.k!==kind||m.s!==s){m.k=kind;m.s=s;if(!m.n||m.n[0]!==s)m.n='';go()}m.t+=dt;m.pt+=dt;if(m.t>len(m.n)-.55)go();m.f=Math.min(1,m.f+dt*2);samp(m.n,m.t,i1);if(m.f<1&&m.pn){samp(m.pn,m.pt,i2);const e=m.f*m.f*(3-2*m.f);return mixq(i2,i1,wo,e)}return i1};
 const mat=(q,i)=>{const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3];return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,0,0,0,1])};
 const ARM=[5,6,7,8,21,23,9,10,11,12,22,24],LA=[9,10,11,12,22,24],NO={selfie:[...LA,4],drink:[...LA],phone:[...LA,3,4],cook:[...ARM,2,3,4],shower:[...ARM,4]};
 M.get=(p,dt)=>{if(!M.ok)return null;const k=p.pose,R=E.rest[p.av||p.sx],leg=R[13][2]-R[15][2];let o,run=0,no=NO[k];
  if(k==='walk'){const v=p.v/(p.sc||1),[a,b,t]=pick(p,v),u=(p.ph/TAU)%1+1;samp(a,u,w1);samp(b,u,w2);o=mixq(w1,w2,wo,t);run=smooth(1.8,2.4,v)}
  else{const kind=k==='sit'?'sit':k==='talk'?'talk':p.tel?'call':p===me&&G.talk?'listen':k==='idle'&&p.listen?'listen':'idle';o=act(p,kind,dt)}
  if(p.umb)no=(no||[]).concat(LA);const q={};for(let i=0;i<25;i++)if(!no||!no.includes(i))q[i]=mat(o,i*4);
  // sguardo del giocatore verso dove guarda la telecamera, e inclinazione in curva
  if(p.lk&&q[4]&&(p.lk[0]||p.lk[1])){q[3]=M4.mul(M4.rz(p.lk[0]*.4),q[3]);q[4]=M4.mul(M4.mul(M4.rz(p.lk[0]*.6),M4.rx(p.lk[1])),q[4])}
  if(k==='walk'&&p.trn){q[0]=M4.mul(M4.ry(clamp(p.trn*.05*Math.min(2.2,p.v),-.12,.12)),q[0])}
  if(p.nod&&q[4]){q[4]=M4.mul(M4.rz(p.nod),q[4])}
  return{q,sx:o[100],z:o[102]*leg,gnd:1-run,mo:1}};
 return M})();
