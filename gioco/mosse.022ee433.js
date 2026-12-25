// Mosse registrate da attori (pugni, calci, tuffi, cadute) e pose d'azione costruite sopra lo scheletro
const Mosse=(()=>{const M={ok:false},W=103;let Q=null;
 M.load=async()=>{const u=await ungz(MOSSE.d),n=MOSSE.n,a=new Int16Array(u.buffer,u.byteOffset,n*W);Q=new Int16Array(n*W);for(let c=0;c<W;c++){let s=0;const o=c*n;for(let i=0;i<n;i++){s=(s+a[o+i])<<16>>16;Q[i*W+c]=s}}MOSSE.d='';if(window.GESTI){const v=await ungz(GESTI.d),m=GESTI.n,b=new Int16Array(v.buffer,v.byteOffset,m*W),Z=new Int16Array((n+m)*W);Z.set(Q);for(let c=0;c<W;c++){let s=0;const o=c*m;for(let i=0;i<m;i++){s=(s+b[o+i])<<16>>16;Z[(n+i)*W+c]=s}}Q=Z;for(const k in GESTI.c){const c=GESTI.c[k];MOSSE.c[k]=[c[0]+n,...c.slice(1)]}GESTI.d=''}M.ok=true};
 const SW=[0,1,2,3,4,9,10,11,12,5,6,7,8,17,18,19,20,13,14,15,16,22,21,24,23];
 const len=n=>(MOSSE.c[n][1]-1)/MOSSE.c[n][2];M.len=len;M.hit=n=>MOSSE.c[n][3];
 const samp=(n,t,mir)=>{const c=MOSSE.c[n],f=clamp(t*c[2],0,c[1]-1.001),i=Math.floor(f),k=f-i,a=(c[0]+i)*W,b=(c[0]+Math.min(i+1,c[1]-1))*W,o=new Float32Array(W);for(let j=0;j<25;j++){const s=mir?SW[j]:j,p=j*4,q=s*4;let d=0;for(let m=0;m<4;m++)d+=Q[a+q+m]*Q[b+q+m];const g=d<0?-1:1;let l=0;for(let m=0;m<4;m++){const v=(Q[a+q+m]*(1-k)+Q[b+q+m]*k*g)*(mir&&(m===1||m===2)?-1:1);o[p+m]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let m=0;m<4;m++)o[p+m]*=l}for(let j=100;j<103;j++)o[j]=(Q[a+j]*(1-k)+Q[b+j]*k)/8000*(mir&&j===100?-1:1);return o};M.samp=samp;
 const mat=(q,i)=>{const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3];return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,0,0,0,1])};
 const FLY={spin:1,back:1,dive:1,flip:1,fli2:1,sflp:1,hsp:1},FG=[M4.rx(1.30),M4.rx(1.45)],TH=M4.id();
 const pugno=q=>{q[8]=q[12]=FG[0];q[23]=q[24]=FG[1]};M.pugno=pugno;
 const leg=p=>{const R=E.rest[p.av||p.sx];return(R[13][2]-R[15][2])/.845};M.leg=leg;
 /* fa partire una mossa: n nome, mir a specchio, sp velocita, end alla fine */
 M.play=(p,n,o={})=>{p.pose='clip';p.mc={n,t:o.t0||0,sp:o.sp||1,mir:!!o.mir,a:p.a,k:(M._k=(M._k||0)+1),end:o.end,hit:o.hit,ht:o.ht===undefined?M.hit(n):o.ht,rm:o.rm===undefined?1:o.rm,dur:o.dur||len(n)-(o.cut||0),q0:samp(n,o.t0||0,o.mir)};return p.mc};
 /* avanza la mossa; restituisce lo spostamento del corpo nel mondo */
 M.tick=(p,dt)=>{const m=p.mc;if(!m)return null;m.t+=dt*m.sp;const q=samp(m.n,m.t,m.mir),dx=(q[100]-m.q0[100])*m.rm,dy=(q[101]-m.q0[101])*m.rm,k=leg(p)*(p.sc||1);m.q0=q;const c=Math.cos(m.a),s=Math.sin(m.a),r=[(dx*c-dy*s)*k,(dx*s+dy*c)*k];if(m.hit&&m.t>=m.ht){const h=m.hit;m.hit=null;h()}if(m.t>=m.dur&&!m.done){m.done=1;if(m.end)m.end()}return r};
 const gu={};const guard=t=>{const L=len('g0'),u=(t*.8)%(2*L);return samp('g0',u<L?u:2*L-u)};
 const toQ=(o,q,only)=>{for(let i=0;i<25;i++)if(!only||only.includes(i))q[i]=mat(o,i*4);return q};const UP=[1,2,3,4,5,6,7,8,9,10,11,12];
 const RX=M4.rx,RY=M4.ry,RZ=M4.rz,mu=M4.mul;
 /* gambe che camminano in qualunque direzione mentre il busto guarda avanti */
 const legs=(p,dt)=>{const v=p.v||0,k=p.pose;p.pose=v>.14?'walk':'idle';const la=p.la,w=Moca.get(p,dt);p.pose=k;const q=w.q,d=clamp(p.dir||0,-1.35,1.35)*(k==='lot'?.72:1);if(v>.14&&Math.abs(d)>.02){q[0]=mu(RZ(d),q[0]);q[1]=mu(RZ(-d*.55),q[1]);q[2]=mu(RZ(-d*.45),q[2])}return w};
 const flex=(q,c)=>{if(c<=.01)return;for(const i of[13,17]){q[i]=mu(RX(1.02*c),q[i]);q[i+1]=mu(RX(-1.72*c),q[i+1]);q[i+2]=mu(RX(.70*c),q[i+2])}q[0]=mu(RX(-.22*c),q[0]);q[1]=mu(RX(-.12*c),q[1])};M.flex=flex;
 /* braccia con l'arma: puntano dove guarda il busto */
 const armi=(p,q)=>{const a=p.av||p.sx,w=p.arma,r=p.rec||0,k=clamp(p.mk===undefined?1:p.mk,0,1),low=1-k,rl=p.rl||0;let R,L;const f=a[0]==='f'?-.012:0;
  if(Spari.lunga(w)){R=Swim.reach(a,1,[.120,.235-.035*r-.02*low,1.335-.13*low+f],[.75,-.25,-.75],[-1,.0,-.25],1.40,-.05);L=Swim.reach(a,-1,[.030,.505-.035*r-.12*low,1.352-.20*low+f],[-.62,.05,-.90],[.35,.25,.95],.85,0)}
  else{R=Swim.reach(a,1,[.066,.500-.055*r-.24*low,1.440+.035*r-.30*low+f],[.70,-.20,-.70],[-1,.05,-.10],1.42,.02+.25*r);L=Swim.reach(a,-1,[-.030,.462-.055*r-.24*low,1.396+.035*r-.30*low+f],[-.75,-.10,-.75],[.88,.42,.25],1.35,.05)}
  if(rl>0){const u=Math.sin(rl*Math.PI),z=[lerp(-.02,-.14,u),lerp(Spari.lunga(w)?.40:.46,.20,u),lerp(1.40,1.02,u)];L=Swim.reach(a,-1,z,[-.8,-.2,-.5],[.8,.1,.4],.9,0)}
  for(let i=0;i<4;i++){q[5+i]=R[i];q[9+i]=L[i]}q[21]=RY(-.35);q[22]=RY(.35);q[23]=RX(1.25);q[24]=RX(1.35)};
 /* posa richiesta: 'clip' mossa registrata, 'lot' guardia, 'mira' arma in pugno, 'tuf' tuffo */
 M.get=(p,dt)=>{if(!M.ok||!Moca.ok)return null;const k=p.pose,lg=leg(p);let r;
  if(k==='clip'&&p.mc){const m=p.mc,o=samp(m.n,m.t,m.mir),q=toQ(o,{});pugno(q);if(p.mcu)p.mcu(q);r={q,sx:0,z:o[102]*lg,gnd:FLY[m.n]?0:1,mo:1}}
  else if(k==='ges'&&p.ge){/* gesto registrato che si ripete: la fine sfuma nell'inizio */const g=p.ge,L=len(g.n),f=.45;g.t=(g.t===undefined?(p.seed*1.7)%L:g.t)+dt*(g.sp||1);if(g.t>=L){g.t-=L-f}let o=samp(g.n,g.t,g.mir);const e=g.t-(L-f);if(e>0){const o2=samp(g.n,e,g.mir),u=e/f,s=u*u*(3-2*u);for(let i=0;i<25;i++){let d=0,l=0;for(let j=0;j<4;j++)d+=o[i*4+j]*o2[i*4+j];const S=d<0?-1:1;for(let j=0;j<4;j++){o[i*4+j]=o[i*4+j]*(1-s)+o2[i*4+j]*s*S;l+=o[i*4+j]**2}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)o[i*4+j]*=l}for(let j=100;j<103;j++)o[j]=o[j]*(1-s)+o2[j]*s}g.dx=o[100]*lg;g.dy=o[101]*lg;const q=toQ(o,{});if(p.mcu)p.mcu(q);r={q,sx:0,z:o[102]*lg,gnd:1,mo:1}}
  else if(k==='tuf')r=Tuffi.pose(p,dt);
  else if(k==='giu'){/* accovacciato con le mani sulla testa */const q={},a=p.av||p.sx,sh=.02*Math.sin(G.time*9+p.seed);for(let i=0;i<25;i++)q[i]=TH;q[0]=RX(-.60);q[1]=RX(-.34);q[2]=RX(-.30+sh);q[3]=RX(-.30);q[4]=RX(-.38);for(const s of[1,-1]){const i=s>0?13:17;q[i]=mu(RY(-s*.12),RX(s>0?2.10:1.95));q[i+1]=RX(s>0?-2.30:-2.35);q[i+2]=RX(.50);const A=Swim.reach(a,s,[s*.085,.045,1.735],[s*.95,.30,.10],[-s*.35,-.25,-1],.55,0),j=s>0?5:9;for(let n=0;n<4;n++)q[j+n]=A[n]}r={q,sx:0,z:.45,gnd:1,mo:1}}
  else{const w=legs(p,dt),q=w.q;if(k==='lot'){toQ(guard(G.time+p.seed),q,UP);pugno(q);flex(q,.20+(p.par||0)*.22);if(p.par>.01){const a=p.av||p.sx,u=p.par,R=Swim.reach(a,1,[.10,.20,1.60],[.9,.25,-.5],[-.3,-1,.1],1.1,0),L=Swim.reach(a,-1,[-.09,.23,1.58],[-.9,.25,-.5],[.3,-1,.1],1.1,0);for(let i=0;i<3;i++){q[5+i]=Swim.mix(q[5+i],R[i],u);q[9+i]=Swim.mix(q[9+i],L[i],u)}q[2]=mu(RX(-.16*u),q[2]);q[4]=mu(RX(-.18*u),q[4])}if(p.gra){p.gra(q)}}
   else{const pt=clamp(p.pit||0,-.8,.8),c=p.acq||0;flex(q,c);const tw=.22*(Spari.lunga(p.arma)?1:.4);q[1]=mu(RX(pt*.45+.20*c-.05),mu(RZ(tw*.5),q[1]));q[2]=mu(RX(pt*.55+.12*c),mu(RZ(tw*.5),q[2]));q[3]=mu(RZ(-tw*.6),RX(-.02));q[4]=mu(RZ(-tw*.4),RX(-.10+.03*Math.sin(G.time)));armi(p,q)}
   r={q,sx:w.sx,z:w.z,gnd:w.gnd===undefined?1:Math.max(w.gnd,(p.acq||0)>.2?1:w.gnd),mo:1}}
  return r};
 /* contraccolpi: il corpo assorbe e torna, come una molla */
 M.colpo=(p,ax,k)=>{const h=p.hr||(p.hr={x:0,z:0,y:0,vx:0,vz:0,vy:0});h.vx+=ax[0]*k;h.vy+=ax[1]*k;h.vz+=ax[2]*k};
 M.molla=(p,dt)=>{const h=p.hr;if(!h)return;for(const a of['x','y','z']){const v='v'+a;h[v]+=(-150*h[a]-15*h[v])*dt;h[a]=clamp(h[a]+h[v]*dt,-.75,.75)}if(Math.abs(h.x)+Math.abs(h.y)+Math.abs(h.z)+Math.abs(h.vx)+Math.abs(h.vy)+Math.abs(h.vz)<.01)p.hr=null};
 M.scossa=(p,q)=>{const h=p.hr;if(!h)return;const m=(i,k)=>{if(q[i])q[i]=mu(mu(RX(h.x*k),mu(RY(h.y*k),RZ(h.z*k))),q[i])};m(1,.35);m(2,.55);m(3,.5);m(4,.9)};
 return M})();
