// Monumenti modellati a mano, in metri reali. Materiali: 1 vetro Khalifa, 2 oro, 3 acciaio con calligrafia, 4 vela, 5 balconi, 6 Atlantis, 7 acciaio scuro, 8 collina, 9 vetro blu, 10 bianco, 11 eliporto, 12 ruota
function buildMonuments(D){
 const out=[];let O=[0,0,0],R=0,ord=.9,H=100;
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},mul=(a,k)=>a.map(v=>v*k);
 const put=(p,n,m,u)=>{const c=Math.cos(R),s=Math.sin(R);out.push(O[0]+p[0]*c-p[1]*s,O[1]+p[0]*s+p[1]*c,p[2],n[0]*c-n[1]*s,n[0]*s+n[1]*c,n[2],m,ord,H,u||0)};
 const tri=(a,b,c,m,N,U)=>{const n=N||(()=>{const k=nrm(cross(sub(b,a),sub(c,a)));return[k,k,k]})();[a,b,c].forEach((p,i)=>put(p,n[i],m,U?U[i]:0))};
 const quad=(a,b,c,d,m,N,U)=>{const n=N||(()=>{const k=nrm(cross(sub(c,a),sub(d,b)));return[k,k,k,k]})();U=U||[0,0,0,0];tri(a,b,c,m,[n[0],n[1],n[2]],[U[0],U[1],U[2]]);tri(a,c,d,m,[n[0],n[2],n[3]],[U[0],U[2],U[3]])};
 const loft=(rings,m,cap)=>{for(let i=0;i<rings.length-1;i++){const A=rings[i],B=rings[i+1],n=A.length;let u=0;for(let k=0;k<n;k++){const j=(k+1)%n,l=Math.hypot(A[j][0]-A[k][0],A[j][1]-A[k][1]);quad(A[k],A[j],B[j],B[k],m,null,[u,u+l,u+l,u]);u+=l}}
  if(cap!==0){const T=rings[rings.length-1],c=mul(T.reduce(add,[0,0,0]),1/T.length);for(let k=0;k<T.length;k++)tri(T[k],T[(k+1)%T.length],c,cap||m)}};
 const ring=(poly,z)=>poly.map(p=>[p[0],p[1],z]);const prism=(poly,z0,z1,m,cap)=>loft([ring(poly,z0),ring(poly,z1)],m,cap);
 const rect=(x,y,w,d)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]];const box=(x,y,z,w,d,h,m)=>prism(rect(x,y,w,d),z,z+h,m);
 const circ=(x,y,r,n=16,ry)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*(ry||r)]);
 const tube=(a,b,r,m,n=6,r2)=>{const d=nrm(sub(b,a)),x=nrm(cross(d,Math.abs(d[2])>.9?[1,0,0]:[0,0,1])),y=cross(d,x);r2=r2??r;for(let k=0;k<n;k++){const f=t=>{const q=t/n*6.2832;return add(mul(x,Math.cos(q)),mul(y,Math.sin(q)))},p=f(k),q=f(k+1);quad(add(a,mul(p,r)),add(a,mul(q,r)),add(b,mul(q,r2)),add(b,mul(p,r2)),m,[p,q,q,p])}};
 const at=(k,rot,o,h)=>{O=[D.lm[k][0],D.lm[k][1],0];R=rot;ord=o;H=h};
 // Burj Khalifa: pianta a tre ali, arretramenti a spirale
 at('khalifa',.35,.88,828);
 for(let w=0;w<3;w++){const a=w*2.0944,c=Math.cos(a),s=Math.sin(a);let z=0;for(let k=0;k<9;k++){const L=[62,55,48.5,42,36,30.5,25,20,16][k],W=[12.5,12.2,11.8,11.2,10.5,9.8,9,8.2,7.4][k],z1=[96,158,218,282,344,404,462,520,574][k]+w*20;const p=[[0,-W],[L-W*.7,-W]];for(let i=1;i<6;i++){const q=-1.5708+i*.5236;p.push([L-W*.7+Math.cos(q)*W*.8,Math.sin(q)*W])}p.push([L-W*.7,W],[0,W]);prism(p.map(([x,y])=>[x*c-y*s,x*s+y*c]),z,z1,1);if(k<8)z=Math.max(0,z1-1)}
  const p=[[14,-30],[88,-20],[96,0],[88,20],[14,30]];prism(p.map(([x,y])=>[x*c-y*s,x*s+y*c]),0,9,10)}
 [[13,0,628],[10.5,628,664],[8,664,700],[5.5,700,738]].forEach(([r,a,b])=>prism(circ(0,0,r,14),a,b,1));loft([ring(circ(0,0,3.2,10),738),ring(circ(0,0,2.2,10),785),ring(circ(0,0,.5,10),828)],10);
 // Burj Al Arab
 at('alarab',2.5,.83,321);prism(circ(8,0,74,28,62),0,7,10);
 {const f=z=>Math.sqrt(Math.max(0,1-Math.pow((z-8)/300,1.75))),A=z=>[-26+z*.028,0,z],B=(z,s)=>[-20+z*.028+76*f(z),s*(4+42*f(z)),z],n=26,Z=i=>8+i/n*292;
  for(let i=0;i<n;i++){const a=Z(i),b=Z(i+1);for(const s of[-1,1]){const L=40;const q=[A(a),B(a,s),B(b,s),A(b)];quad(...(s<0?q:[q[1],q[0],q[3],q[2]]),5,null,s<0?[0,L,L,0]:[L,0,0,L])}
   const S=8;for(let k=0;k<S;k++){const P=(z,t)=>{const y=(t/S*2-1),h=B(z,1);return[h[0]+11*(1-y*y)*f(z),h[1]*y,z]};quad(P(a,k),P(a,k+1),P(b,k+1),P(b,k),4)}
   for(const s of[-1,1])tube(add(B(a,s),[2,s*2.5,0]),add(B(b,s),[2,s*2.5,0]),2.1,10,6)}
  tube(A(6),[-17,0,300],3.6,10,8);tube([-17,0,298],[-15,0,321],1.4,10,6,.3);
  for(let i=0;i<4;i++){const a=20+i*62,b=a+62;for(const s of[-1,1]){tube(add(A(a),[0,s*4,0]),add(B(b,s),[0,s*3,0]),1.5,10,5);tube(add(B(a,s),[0,s*3,0]),add(A(b),[0,s*4,0]),1.5,10,5);tube(add(A(b),[0,s*4,0]),add(B(b,s),[0,s*3,0]),1.1,10,5)}}
  prism(circ(-36,0,12.5,20),211,213,11);tube([-36,0,211],[-20,0,196],2,10,6);tube([-36,8,211],[-19,3,190],1.2,10,5);tube([-36,-8,211],[-19,-3,190],1.2,10,5);prism(rect(30,0,30,52),198,205,9)}
 // Dubai Frame
 at('frame',-.75,.865,150);box(-39,0,0,15,9,150,2);box(39,0,0,15,9,150,2);box(0,0,137,64,9,13,2);box(0,0,0,64,9,9,2);box(0,0,0,130,40,3,10);
 // Museo del Futuro
 at('museo',.7,.875,80);loft([0,3,7,12,16,19].map((z,i)=>ring(circ(0,0,[62,56,46,34,22,10][i],24),z)),8);
 {const n=40,m=16,P=(i,k)=>{const a=i/n*6.2832,b=k/m*6.2832,rr=11.5+3.5*Math.sin(a),cx=Math.cos(a),cz=Math.sin(a);return[cx*(27+Math.cos(b)*rr),Math.sin(b)*17,45+cz*(22+Math.cos(b)*rr*.92)]};
  const N=(i,k)=>{const a=P(i,k);return nrm(cross(sub(P(i,k+.1),a),sub(P(i+.1,k),a)))};for(let i=0;i<n;i++)for(let k=0;k<m;k++)quad(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),3,[N(i,k),N(i+1,k),N(i+1,k+1),N(i,k+1)],[i*4.2,i*4.2+4.2,i*4.2+4.2,i*4.2].map((v,j)=>v+(j>1?k+1:k)*2))}
 // Cayan, la torre che gira di 90 gradi
 at('cayan',.8,.84,306);loft(Array.from({length:62},(_,i)=>{const a=i/61*1.5708,c=Math.cos(a),s=Math.sin(a);return[[-17,-14],[0,-18],[17,-14],[17,14],[0,18],[-17,14]].map(([x,y])=>[x*c-y*s,x*s+y*c,i*5])}),5);
 // Ain Dubai
 at('ain',.95,.87,262);{const Zc=132,r=120;for(const y of[-4,4])for(let i=0;i<64;i++){const a=i/64*6.2832,b=(i+1)/64*6.2832;tube([Math.cos(a)*r,y,Zc+Math.sin(a)*r],[Math.cos(b)*r,y,Zc+Math.sin(b)*r],1.9,12,5)}
  for(let i=0;i<48;i++){const a=i/48*6.2832,x=Math.cos(a),z=Math.sin(a);if(i%2)tube([x*4,0,Zc+z*4],[x*r,0,Zc+z*r],.45,12,4);tube([x*r,-4,Zc+z*r],[x*r,4,Zc+z*r],1,12,4);tube([x*(r+6),-4,Zc+z*(r+6)],[x*(r+6),4,Zc+z*(r+6)],2.6,9,7)}
  tube([0,-12,Zc],[0,12,Zc],7,12,12);for(const s of[-1,1])for(const x of[-58,58])tube([x,s*44,0],[0,s*11,Zc],4.2,10,8,2.6);box(0,0,0,120,60,6,10)}
 // Emirates Towers
 at('emirates',.75,.86,355);for(const[x,y,h,r]of[[-48,0,355,0],[48,14,309,1.05]]){const p=[0,1,2].map(i=>[x+Math.cos(r+i*2.0944)*27,y+Math.sin(r+i*2.0944)*27]);const T=[h-88,h-70,h-46];loft([ring(p,0),p.map((q,i)=>[...q,T[i]])],9);tube([p[2][0],p[2][1],T[2]-4],[p[2][0],p[2][1],h],1.6,10,6,.3)}box(0,5,0,170,80,14,10);
 // Expo City: la cupola di Al Wasl, un reticolo aperto
 at('expo',.3,.85,68);{const r=65,n=28,m=7,P=(i,k)=>{const a=(i+k*.5)/n*6.2832,b=k/m*1.32;return[Math.cos(a)*Math.cos(b)*r,Math.sin(a)*Math.cos(b)*r,Math.sin(b)*67]};for(let k=0;k<m;k++)for(let i=0;i<n;i++){tube(P(i,k),P(i,k+1),.75,2,5);tube(P(i,k),P(i-1,k+1),.75,2,5);tube(P(i,k+1),P(i+1,k+1),.55,2,4)}prism(circ(0,0,78,40),0,.14,10);prism(circ(0,0,16,24),0,.5,8)}
 // Atlantis sulla cima della Palma
 at('atlantis',Math.atan2(D.palm[1][1],D.palm[1][0]),.85,110);{for(const s of[-1,1]){box(s*62,0,0,46,24,72,6);box(s*108,-4,0,48,24,54,6);box(s*152,-10,0,44,24,40,6);box(s*32,0,0,17,26,92,6);for(const[x,z]of[[32,92],[62,72],[108,54]])loft([ring(circ(s*x,0,6,8),z),ring(circ(s*x,0,4.5,8),z+8),ring(circ(s*x,0,.3,8),z+17)],6)}
  for(let i=0;i<16;i++){const x=-24+i*3+1.5,a=30+34*Math.pow(1-Math.abs(x)/24,.55);box(x,0,a,3,20,86-a,6)}}
 return new Float32Array(out)}
// Un aereo di linea, in volo sopra il DXB
function buildPlane(){const o=[];const N=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;for(const p of[a,b,c])o.push(...p,...n.map(v=>v/l),10,0,9999,0)};
 const S=[[-34,.4],[-26,2],[-12,3],[22,3],[30,2.2],[35,.3]];for(let i=0;i<5;i++)for(let k=0;k<8;k++){const f=(s,k)=>[s[0],Math.cos(k*.7854)*s[1],Math.sin(k*.7854)*s[1]+(s[0]<-20?1.5:0)];const a=f(S[i],k),b=f(S[i+1],k),c=f(S[i+1],k+1),d=f(S[i],k+1);N(a,b,c);N(a,c,d)}
 for(const s of[-1,1]){N([8,s*2,-1],[-4,s*2,-1],[-12,s*32,1.5]);N([8,s*2,-1],[-12,s*32,1.5],[-8,s*32,1.5]);N([-25,s*1,2],[-32,s*1,2],[-34,s*11,3])}N([-23,0,3],[-33,0,3],[-35,0,13]);N([-23,0,3],[-35,0,13],[-30,0,13]);return new Float32Array(o)}
