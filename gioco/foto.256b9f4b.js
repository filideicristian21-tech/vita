// Foto: la catena dell'immagine come in una macchina fotografica. Luce in alta gamma, occlusione con rimbalzo, raggi nell'aria, pixel accumulati nel tempo, alone, occhio che si abitua
const Foto=(()=>{const F={};
const H0=`#version 300 es
precision highp float;precision highp int;in vec2 q;out vec4 o;
vec3 dec(vec3 t){t=clamp(t,0.,1.);t*=t;return min(t/max(1.-t,vec3(.0008)),vec3(40.));}
vec3 enc(vec3 c){c=max(c,0.);return sqrt(c/(1.+c));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
/* profondita vera in metri: meta di sotto vicino, meta di sopra lontano */
float Zd(float d){float n=.07,f=42.;if(d<.5)d*=2.;else{n=39.48;f=130000.;d=d*2.-1.;}return 2.*n*f/(f+n-(2.*d-1.)*(f-n));}
`;
F.dec=H0.split('\n').filter(l=>/^(vec3 dec|float Zd|float lum)/.test(l)).join('\n')+'\n';
const V=[SH.blur[0]][0];
const P=F.prog={
/* occlusione ampia piu il colore che rimbalza dalle superfici vicine: rgb rimbalzo, a occlusione */
ssao:[V,H0+`uniform sampler2D uPa,uPd;uniform vec4 uK;
vec3 pos(ivec2 p,vec2 S){p=clamp(p,ivec2(0),ivec2(S)-1);float z=Zd(texelFetch(uPd,p,0).r);return vec3(((vec2(p)+.5)/S*2.-1.)*uK.xy*z,z);}
void main(){vec2 S=vec2(textureSize(uPd,0));ivec2 P=min(ivec2(gl_FragCoord.xy)*2,ivec2(S)-1);vec3 a=pos(P,S);if(a.z>260.){o=vec4(0.,0.,0.,1.);return;}
vec3 l=a-pos(P-ivec2(2,0),S),r=pos(P+ivec2(2,0),S)-a,d=a-pos(P-ivec2(0,2),S),u=pos(P+ivec2(0,2),S)-a;vec3 dx=abs(l.z)<abs(r.z)?l:r,dy=abs(d.z)<abs(u.z)?d:u;vec3 n=normalize(cross(dy,dx));if(n.z>0.)n=-n;
float R=clamp(.55+a.z*.055,.55,5.),rs=min(R/(a.z*uK.y*2.),.20)*S.y;float ig=fract(52.9829*fract(dot(gl_FragCoord.xy+uK.z*5.588,vec2(.06711,.00584))));float occ=0.;vec3 g=vec3(0.);
for(int i=0;i<12;i++){float t=(float(i)+ig)/12.;float an=float(i)*2.39996+ig*6.283;ivec2 Q=P+ivec2(vec2(cos(an),sin(an))*max(t*t*rs,1.5+float(i)*.5));if(Q.x<0||Q.y<0||Q.x>=int(S.x)||Q.y>=int(S.y))continue;vec3 D=pos(Q,S)-a;float e=dot(D,D),L=sqrt(e)+1e-5;float w=max(1.-e/(R*R),0.);float k=max(dot(n,D)/L-.10-.0009*a.z,0.)*w;occ+=k;if(k>0.)g+=dec(texelFetch(uPa,Q,0).rgb)*k;}
float fa=smoothstep(260.,150.,a.z);occ=occ/12.*fa;o=vec4(enc(min(g/12.,vec3(4.))*fa),clamp(1.-occ*2.6,0.,1.));}`],
/* aria: si cammina lungo lo sguardo e si guarda nella mappa d'ombra se li arriva il sole; di notte il chiarore attorno ai lampioni */
raggi:[V,COMMON+SHADOW+LIGHTS+`in vec2 q;out vec4 o;uniform sampler2D uPd;uniform vec3 uR,uU,uF;uniform vec4 uK;
float Zd(float d){float n=.07,f=42.;if(d<.5)d*=2.;else{n=39.48;f=130000.;d=d*2.-1.;}return 2.*n*f/(f+n-(2.*d-1.)*(f-n));}
float occl(vec3 w){vec4 a=uSD*vec4(w,1.);vec3 p=a.xyz*.5+.5;if(max(abs(a.x),abs(a.y))<.96&&p.z<1.)return texture(uShadow,vec4(p.xy,1.,p.z-.001));a=uSM*vec4(w,1.);p=a.xyz*.5+.5;return max(abs(a.x),abs(a.y))<.98&&p.z<1.?texture(uShadow,vec4(p.xy,2.,p.z-.001)):1.;}
void main(){vec3 d=uF+uR*q.x+uU*q.y;float k=length(d);d/=k;float z=Zd(texture(uPd,q*.5+.5).r)*k,T=min(z,90.);float ig=fract(52.9829*fract(dot(gl_FragCoord.xy+uK.z*5.588,vec2(.06711,.00584))));vec3 c=vec3(0.);
if(uNight<.9&&uSunC.x>.05){float s=0.,m=dot(d,uSun);float x0=0.;for(int i=0;i<10;i++){float t=(float(i)+ig)/10.;float x=T*t*t,dx=x-x0;x0=x;vec3 w=d*x;s+=occl(w)*dx*exp(-max(w.z+uEye.z,0.)*.02);}
float g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*.062+.035;c=uSunC*vec3(1.,.93,.82)*s*ph*uK.x*(1.-uNight)*mix(1.,.38,smoothstep(.12,.55,uSun.z));}
if(uLampI>.01){for(int i=0;i<6;i++){float b=dot(d,uLt[i].xyz),h=sqrt(max(dot(uLt[i].xyz,uLt[i].xyz)-b*b,.04));c+=uLt[i].w*(atan((T-b)/h)+atan(b/h))/h*vec3(1.,.77,.52)*uLampI*uK.y;}}
c*=uExp*2.35;o=vec4(sqrt(c/(1.+c)),1.);}`],
/* si mette insieme: ombra d'angolo solo sulla luce diffusa, rimbalzo, aria */
comp:[V,H0+`uniform sampler2D uPa,uPd,uPo,uPr;uniform vec4 uK;
void main(){ivec2 P=ivec2(gl_FragCoord.xy);vec2 u=q*.5+.5;vec3 c=dec(texelFetch(uPa,P,0).rgb);float z=Zd(texelFetch(uPd,P,0).r);ivec2 H=P/2,HS=textureSize(uPo,0)-1,DS=textureSize(uPd,0)-1;vec4 s=vec4(0.);float W=0.;
for(int i=0;i<9;i++){ivec2 h=clamp(H+ivec2(i%3-1,i/3-1),ivec2(0),HS);float zz=Zd(texelFetch(uPd,min(h*2,DS),0).r);float w=1./(.02+abs(zz-z)/z*14.);vec4 t=texelFetch(uPo,h,0);s+=vec4(dec(t.rgb),t.a)*w;W+=w;}s/=W;
if(uK.x>0.){float l=lum(c);float a=mix(1.,s.a,uK.x*mix(1.,.45,smoothstep(.5,3.,l)));vec3 tn=c/(max(c.r,max(c.g,c.b))+.02);c=c*mix(vec3(a*a),vec3(a),clamp(tn,0.,1.))+s.rgb*tn*uK.y*(1.-.5*smoothstep(.5,3.,l));}
c+=dec(texture(uPr,u).rgb)*uK.z;o=vec4(enc(c),1.);}`],
/* pixel accumulati nel tempo: ogni fotogramma guarda un punto un po' diverso, insieme fanno un'immagine pulita */
taa:[V,H0+`uniform sampler2D uPa,uPd,uPh;uniform vec4 uK,uJ,uPl;uniform vec3 uR,uU,uF,uR1,uU1,uF1,uDe,uDp;
vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 cy(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
vec3 cub(vec2 u,vec2 s){vec2 p=u*s,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),g=w1+w2,o=(c+w2/g)/s,a=(c-1.)/s,b=(c+2.)/s;vec4 r=vec4(texture(uPh,vec2(o.x,a.y)).rgb,1.)*g.x*w0.y+vec4(texture(uPh,vec2(a.x,o.y)).rgb,1.)*w0.x*g.y+vec4(texture(uPh,o).rgb,1.)*g.x*g.y+vec4(texture(uPh,vec2(b.x,o.y)).rgb,1.)*w3.x*g.y+vec4(texture(uPh,vec2(o.x,b.y)).rgb,1.)*g.x*w3.y;return clamp(r.rgb/r.a,0.,1.);}
/* si disegna a meno pixel e si ricompone a quelli veri dello schermo: ogni fotogramma cade in un punto diverso, il passato riempie il resto */
void main(){ivec2 M=textureSize(uPa,0)-1;vec2 S=vec2(M+1),uu=gl_FragCoord.xy/uJ.zw,p=uu*S+uJ.xy;ivec2 P=ivec2(floor(p));vec2 e0=vec2(P)+.5-p;float r2=uJ.z/S.x;r2=max(r2*r2,1.)*1.7;vec3 m=vec3(0.),m2=vec3(0.),cu=vec3(0.),cs=vec3(0.),lo=vec3(9.),hi=vec3(-9.);float W=0.,Ws=1e-5,dm=1.;ivec2 Pm=P;
for(int i=0;i<9;i++){ivec2 k=ivec2(i%3-1,i/3-1),Q=clamp(P+k,ivec2(0),M);vec3 c=yc(texelFetch(uPa,Q,0).rgb);m+=c;m2+=c*c;lo=min(lo,c);hi=max(hi,c);vec2 e=vec2(k)+e0;float d2=dot(e,e),w=exp(-2.*d2),s=exp(-r2*d2);cu+=c*w;W+=w;cs+=c*s;Ws+=s;if((i&1)==0){float d=texelFetch(uPd,Q,0).r;if(d<dm){dm=d;Pm=Q;}}}
cu/=W;if(uK.x<.5){o=vec4(clamp(cy(cu),0.,1.),1.);return;}cs/=Ws;m/=9.;vec3 sg=sqrt(max(m2/9.-m*m,0.));float cf=clamp(Ws,0.,1.);
float z=Zd(dm);vec2 qq=(vec2(Pm)+.5-uJ.xy)/S*2.-1.;vec3 w=(uF+uR*qq.x+uU*qq.y)*z;vec3 pr=w+uDe;if(uPl.w>0.){vec3 e=w-uPl.xyz;if(length(e.xy)<uPl.w&&abs(e.z)<uPl.w*.5+.9)pr-=uDp;}if(dm>=.99999)pr=w;
float zz=dot(pr,uF1);vec2 v=vec2(dot(pr,uR1)/dot(uR1,uR1),dot(pr,uU1)/dot(uU1,uU1))/max(zz,1e-4)*.5+.5-(qq*.5+.5);vec2 u=uu+v;
if(zz<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.){o=vec4(clamp(cy(cu),0.,1.),1.);return;}
vec3 h=yc(cub(u,uJ.zw));float mo=length(v*uJ.zw),gm=mix(1.9,1.25,smoothstep(.0,3.,mo));vec3 a=max(m-sg*gm,lo),b=min(m+sg*gm,hi),ce=(a+b)*.5,ex=(b-a)*.5+.002,D=h-ce,A=abs(D/ex);float x=max(A.x,max(A.y,A.z));if(x>1.)h=ce+D/x;
cf*=(1.-smoothstep(1.2,3.,x))*(1.-.7*smoothstep(1.,8.,mo));float al=mix(.085,.22,smoothstep(.5,14.,mo));al=mix(al,.72,smoothstep(1.4,4.5,x));al*=mix(.30,1.,max(cf,smoothstep(1.2,3.,x)));o=vec4(clamp(cy(mix(h,mix(cu,cs,cf),al)),0.,1.),1.);}`],
/* scalini sempre piu piccoli per l'alone, poi si risale */
giu:[V,H0+`uniform sampler2D uPa;uniform vec4 uK;void main(){vec2 u=q*.5+.5,e=uK.xy;vec3 s=vec3(0.);float W=0.;for(int i=0;i<4;i++){vec2 k=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);vec3 c=dec(texture(uPa,u+k*e).rgb);float w=1./(1.+lum(c)*uK.z);s+=c*w;W+=w;}o=vec4(enc(s/W),1.);}`],
su:[V,H0+`uniform sampler2D uPa,uPb;uniform vec4 uK;void main(){vec2 u=q*.5+.5,e=uK.xy;vec3 s=dec(texture(uPb,u).rgb)*.25;for(int i=0;i<4;i++){vec2 k=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);s+=dec(texture(uPb,u+k*e).rgb)*.1875;}o=vec4(enc(mix(dec(texture(uPa,u).rgb),s,uK.z)),1.);}`],
/* quanta luce c'e nell'inquadratura */
occhio:[V,H0+`uniform sampler2D uPa,uPb;uniform vec4 uK;void main(){float s=0.,W=0.;for(int i=0;i<100;i++){vec2 u=(vec2(float(i%10),float(i/10))+.5)/10.;vec2 k=u-vec2(.5,.45);float w=exp(-dot(k,k)*3.5);s+=log2(max(lum(dec(texture(uPa,u).rgb)),.003))*w;W+=w;}float l=clamp((s/W+9.)/14.,0.,1.);o=vec4(mix(texelFetch(uPb,ivec2(0),0).r,l,uK.x),0.,0.,1.);}`]};
/* sfocature gia in uso: stessa forma, luce vera */
SH.blur=[V,H0+`uniform sampler2D uI;uniform vec2 uD;uniform float uTh;void main(){vec2 u=q*.5+.5;vec3 c=vec3(0.);float W=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)/11.);c+=dec(texture(uI,u+uD*float(i)).rgb)*g;W+=g;}o=vec4(enc(c/W),1.);}`];
let gl,tx,T={},n=0,Hf=null,ex=0,fmt;
F.init=(g,tex)=>{gl=g;tx=tex;const a=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');fmt=a?[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]:[gl.RGB10_A2,gl.RGBA,gl.UNSIGNED_INT_2_10_10_10_REV];prova();const P0=Engine.progs,U={uPa:0,uPb:1,uPd:1,uPo:5,uPr:3,uPh:3};for(const k in P){const p=P0[k];if(!p)continue;gl.useProgram(p.p);for(const n in U)if(p.u[n])gl.uniform1i(p.u[n],U[n])}{const p=P0.occhio;gl.useProgram(p.p);gl.uniform1i(p.u.uPb,1)}};
const mk=(o,w,h,f)=>{if(o&&o.w===w&&o.h===h)return o;if(o){gl.deleteTexture(o.t)}else o={f:gl.createFramebuffer()};o.w=w;o.h=h;o.t=tx(w,h,f[0],f[1],f[2],gl.LINEAR);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);return o};/* certe schede dicono di saper scrivere in alta gamma e poi no: si prova subito */const prova=()=>{const o=mk(null,4,4,fmt),ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);if(!ok)fmt=[gl.RGB10_A2,gl.RGBA,gl.UNSIGNED_INT_2_10_10_10_REV]};
const HAL=[];{const r=(i,b)=>{let f=1,x=0;while(i){f/=b;x+=f*(i%b);i=i/b|0}return x};for(let i=1;i<=16;i++)HAL.push([r(i,2)-.5,r(i,3)-.5])}
F.taa=()=>!Graf.intel&&!Graf.ko&&!!Graf.p.ta_&&!window.__notaa;
/* lo spostamento sotto il pixel di questo fotogramma */
F.passo=(W,H)=>{F.on=F.taa();F.n=n=(n+1)%64;F.j=F.on?HAL[n%(F.scala<.8?16:8)]:[0,0];return[F.j[0]*2/W,F.j[1]*2/H]};
F.scossa=(m,j)=>{if(j[0]||j[1])for(let i=0;i<4;i++){m[i*4]-=0;m[i*4]+=j[0]*m[i*4+3];m[i*4+1]+=j[1]*m[i*4+3]}return m};
const bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)},tri=o=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);if(o)gl.viewport(0,0,o.w,o.h);gl.drawArrays(gl.TRIANGLES,0,3)};
/* r: {T, use, sc, tx, ty, b, e, V} -> texture finita da sviluppare */
F.fai=(r)=>{const{T:R,use,sc,b,V}=r,W=R.w,H=R.h,F10=[gl.RGB10_A2,gl.RGBA,gl.UNSIGNED_INT_2_10_10_10_REV];let img=R.t,u;const p=Graf.p,ao=p.ao&&!Graf.intel&&!Graf.ko,rg=p.rg&&!sc.inn&&!Graf.intel&&!Graf.ko&&!sc.sub;const OW=r.OW||W,OH=r.OH||H,e=b.e,k3=(v,s)=>[v[0]*s,v[1]*s,v[2]*s];const ph=F.on?n%16+1:0;
 if(ao||rg){T.ao=mk(T.ao,Math.max(2,W>>1),Math.max(2,H>>1),[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE]);T.rg=mk(T.rg,Math.max(2,W>>2),Math.max(2,H>>2),F10);
  if(ao){u=use('ssao');bind(0,R.t);bind(1,R.d);gl.uniform4f(u.uK,r.tx,r.ty,ph,0);tri(T.ao)}
  if(rg){u=use('raggi');bind(1,R.d);gl.uniform3fv(u.uR,k3(b.r,r.tx));gl.uniform3fv(u.uU,k3(b.u,r.ty));gl.uniform3fv(u.uF,b.f);if(u.uLt)gl.uniform4fv(u.uLt,sc.lt);gl.uniform4f(u.uK,.0034*(1+sc.wx.mist*2),.00075*(1+sc.wx.mist*2+sc.wx.wet),ph,0);tri(T.rg)}
  T.c=mk(T.c,W,H,F10);u=use('comp');bind(0,R.t);bind(1,R.d);bind(5,T.ao.t);bind(3,T.rg.t);gl.uniform4f(u.uK,ao?.80:0,ao?.65:0,rg?1:0,0);tri(T.c);img=T.c.t}
 if(F.on){const i=n&1,A=T.h0&&T.h0.w===OW&&T.h0.h===OH;T.h0=mk(T.h0,OW,OH,fmt);T.h1=mk(T.h1,OW,OH,fmt);const o=i?T.h1:T.h0,h=i?T.h0:T.h1,q=Hf,ok=A&&q&&Math.hypot(e[0]-q.e[0],e[1]-q.e[1],e[2]-q.e[2])<9&&Math.abs(q.tx/r.tx-1)<.2&&q.inn===!!sc.inn&&b.f[0]*q.f[0]+b.f[1]*q.f[1]+b.f[2]*q.f[2]>.5;
  u=use('taa');bind(0,img);bind(1,R.d);bind(3,h.t);gl.uniform4f(u.uK,ok?1:0,0,0,0);gl.uniform4f(u.uJ,F.j[0],F.j[1],OW,OH);gl.uniform3fv(u.uR,k3(b.r,r.tx));gl.uniform3fv(u.uU,k3(b.u,r.ty));gl.uniform3fv(u.uF,b.f);if(ok){gl.uniform3fv(u.uR1,k3(q.r,q.tx));gl.uniform3fv(u.uU1,k3(q.u,q.ty));gl.uniform3fv(u.uF1,q.f);gl.uniform3f(u.uDe,e[0]-q.e[0],e[1]-q.e[1],e[2]-q.e[2])}
  const f=sc.fuoco;if(f&&q&&q.p&&ok){gl.uniform4f(u.uPl,f[0]-e[0],f[1]-e[1],f[2]-e[2],f[3]);gl.uniform3f(u.uDp,f[0]-q.p[0],f[1]-q.p[1],f[2]-q.p[2])}else gl.uniform4f(u.uPl,0,0,0,0);
  tri(o);img=o.t;Hf={e:[...e],r:[...b.r],u:[...b.u],f:[...b.f],tx:r.tx,ty:r.ty,inn:!!sc.inn,p:f?[...f]:null}}else Hf=null;
 /* alone in quattro scalini */
 T.m=T.m||[];T.s=T.s||[];let w=F.on?OW:W,h=F.on?OH:H,src=img;for(let i=0;i<5;i++){const a=[1/w,1/h];w=Math.max(2,i?w>>1:w>>2);h=Math.max(2,i?h>>1:h>>2);T.m[i]=mk(T.m[i],w,h,F10);u=use('giu');bind(0,src);gl.uniform4f(u.uK,a[0]*(i?.5:1),a[1]*(i?.5:1),i?0:.6,0);tri(T.m[i]);src=T.m[i].t}
 for(let i=3;i>=0;i--){const m=T.m[i],l=i===3?T.m[4]:T.s[i+1];T.s[i]=mk(T.s[i],m.w,m.h,F10);u=use('su');bind(0,m.t);bind(1,l.t);gl.uniform4f(u.uK,1.1/l.w,1.1/l.h,.62,0);tri(T.s[i])}
 /* l'occhio si abitua in un paio di secondi */
 {const t=performance.now(),d=Math.min(.2,(t-(ex||t-200))/1000);T.e=T.e||[];const nuovo=!T.e[0];T.e[0]=mk(T.e[0],1,1,fmt);T.e[1]=mk(T.e[1],1,1,fmt);F.ei=(F.ei||0)^1;u=use('occhio');bind(0,T.m[3].t);bind(1,T.e[F.ei^1].t);gl.uniform4f(u.uK,nuovo||F.salto?1:1-Math.exp(-d*1.7),0,0,0);F.salto=0;ex=t;tri(T.e[F.ei])}
 return{img,alone:T.s[0].t,largo:T.s[2].t,luce:T.e[F.ei].t}};
return F})();
