// Persone: pelle, stoffe, occhi, capelli a ciocche singole e scheletro a 25 ossa
const PSH={
body:[COMMON+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 m;layout(location=3)in vec3 i;layout(location=4)in vec2 k;uniform mat4 uB[25];uniform mat4 uM;uniform vec4 uSty;out vec3 w,N,P,PN;out vec4 K;out float SL;
float arm(float b){return b==5.||b==6.||b==9.||b==10.?1.:0.;}
void main(){vec3 b=p*2.+vec3(-.7,-.3,-.05);SL=arm(i.x)*k.x+arm(i.y)*k.y+arm(i.z)*max(0.,1.-k.x-k.y);if(uSty.x>.5&&m.x<.5)b+=n*.0075*smoothstep(.45,.62,SL);if(uSty.x>.5&&m.x>.5&&m.x<1.5)b+=n*.002;if(uSty.z>.5&&m.x>1.5&&m.x<2.5&&b.z<.56){float kz=smoothstep(.56,.50,b.z);float cf=.017+.012*smoothstep(.42,.12,b.z)-.007*smoothstep(.16,.0,abs(b.z-.36));b-=normalize(vec3(n.xy,0.)+1e-5)*cf*kz;}mat4 S=uB[int(i.x)]*k.x+uB[int(i.y)]*k.y+uB[int(i.z)]*max(0.,1.-k.x-k.y);mat4 A=uM*S;w=(A*vec4(b,1.)).xyz;N=mat3(A)*n;P=b;PN=n;K=vec4(m.x,m.yzw/255.);gl_Position=uVP*vec4(w,1.);}`,
COMMON+SHADOW+`in vec3 w,N,P,PN;in vec4 K;in float SL;uniform vec3 uSkin,uShirt,uPants,uHair,uShoe;uniform vec4 uIn,uSty;out vec4 o;
float bump(vec3 p){return n3(p*1700.)*.6+n3(p*800.)*.4;}
void main(){vec3 n=normalize(N),v=-normalize(w);if(dot(n,v)<-.2)n=-n;float px=length(w)*uPix;int t=int(K.x+.5);float ao=K.y;vec3 c;float r=.6,f0=.04,sss=0.,sheen=0.;vec3 q=P;
 vec3 T=normalize(cross(abs(n.z)<.9?vec3(0,0,1):vec3(1,0,0),n)),B=cross(n,T);
 bool suit=uIn.w>1.5;bool slv=!suit&&uSty.x>.5&&t==0&&SL>.5;if(slv)t=1;float wt=suit?uIn.w-2.:uIn.w;
 if(suit&&((t==2&&q.z<.53+.012*sin(q.y*40.))||t==3||t==4)){c=uSkin*vec3(.93,1.04,1.10)*(.90+.12*n3(q*38.)+.06*n3(q*140.));sss=1.;f0=.028;r=.5;}
 else if(suit&&(t==1||t==2)){float f1=smoothstep(.0012,.0003,px);c=t==1?vec3(.016,.030,.060):vec3(.020,.022,.028);if(t==1)c=mix(c,vec3(.02,.24,.30),smoothstep(.004,.001,abs(abs(q.x)-.115-.05*(q.z-1.1))-.012)*step(q.z,1.36));else c=mix(c,vec3(.02,.24,.30),smoothstep(.0025,.0008,abs(abs(q.x)-.155)-.010));c*=1.-.12*f1*(sin(q.z*2600.)*.5+.5);r=.55;sheen=.10;}
 else if(t==2&&uSty.z>.5&&q.z<.56){c=uSkin*vec3(.93,1.04,1.10)*(.88+.14*n3(q*38.)+.06*n3(q*140.));c*=1.-.45*smoothstep(.545,.56,q.z);sss=1.;f0=.028;r=.52;}
 else if(t==0){float red=K.z,hr=K.w;float lip=smoothstep(.60,.80,red);vec3 sk0=uSkin*vec3(.93,1.04,1.10);c=sk0;c=mix(c,c*vec3(1.08,.74,.68),red*(1.-lip)*.75);c=mix(c,uSkin*vec3(.86,.52,.50),lip*.72);
  float f1=smoothstep(.0016,.0003,px);c*=.90+.14*n3(q*38.)+.08*n3(q*140.);c*=mix(vec3(1),vec3(.94,.97,1.03),smoothstep(.55,.3,ao)*.5);
  float dots=smoothstep(.62,.80,n3(q*vec3(2300.,2300.,2000.)));float st=q.z>1.58&&hr>.60?1.:0.;float sb=hr*(1.-st);c=mix(c,uHair*1.2+c*.22,clamp(sb*mix(.62,.35+.75*dots,f1),0.,.85));c=mix(c,uHair*.62,st*smoothstep(.60,.85,hr)*.93);
  // ciglia e bordo palpebre
  vec3 e=vec3(abs(q.x)-.0315,q.y-.0735,q.z-1.667);float er=length(e);float lid=smoothstep(.0150,.0136,er)*step(.0,e.y);float u=e.x/.0148;float up=.0039*max(0.,1.-pow(abs(u-.12),2.2));c=mix(c,vec3(.03,.018,.014),lid*smoothstep(.0016,.0002,abs(e.z-.0014*u-up-.0002))*.9);c=mix(c,c*vec3(1.05,.72,.66),lid*.35);
  float h0=bump(q),g=.0011*f1;n=normalize(n-(T*(bump(q+T*.0007)-h0)+B*(bump(q+B*.0007)-h0))*g/.0011*.20);
  float wr=lip*f1;n=normalize(n+T*(ns(vec2(q.x*1300.,q.z*120.))-.5)*wr*.16);
  float oil=exp(-pow(q.x/.03,2.))*step(1.58,q.z)*.5;r=mix(.50,.38,oil);r=mix(r,.30,lip);f0=.028;sss=1.;}
 else if(t==1){c=uShirt;float f1=smoothstep(.0012,.0003,px);float rb=slv?0.:K.z;if(!slv&&uSty.y>.5){int pt=int(uSty.y+.5);vec3 c2=uSty.w<.33?vec3(.60,.59,.56):uSty.w<.66?vec3(.030,.035,.055):uShirt*.35+.02;float ax=px*.7+.0008;if(pt==1){float s1=abs(fract(q.z*26.)-.5);c=mix(c,c2,smoothstep(.27-ax*26.,.27+ax*26.,s1)*(1.-rb));}else if(pt==2){float a1=smoothstep(.30,.34,abs(fract(q.z*21.)-.5)),a2=smoothstep(.30,.34,abs(fract((q.x+q.y*.8)*21.)-.5));c=mix(c,c2,(a1+a2)*.42);}else if(pt==3){float jx=.052+.05*(1.38-q.z)*.4+.006*sin(q.z*14.);if(PN.y>.05&&abs(q.x)<jx&&q.y>.0){c=c2;c*=.62+.38*smoothstep(jx,jx-.02,abs(q.x));}else if(PN.y>.05&&abs(abs(q.x)-jx-.006)<.004)c*=.7;}else if(pt==4){vec2 lg=vec2(q.x,q.z-1.27)/vec2(.075,.042);if(PN.y>.2&&max(abs(lg.x),abs(lg.y))<1.){float lt=step(.42,ns(floor(vec2(lg.x*4.5+4.5,lg.y*2.5+2.5))+uSty.w*31.))*step(.14,fract(lg.x*4.5))*step(.2,fract(lg.y*2.5));c=mix(c,dot(c,vec3(.33))>.25?vec3(.03):vec3(.62),lt*.92);}}else if(pt==5){if(PN.y>.05&&abs(q.x)<.013&&q.z>1.0)c*=.86;if(PN.y>.05&&length(vec2(q.x,(fract(q.z*13.)-.5)/13.))<.0045)c=vec3(.62);if(q.z>1.435)c*=1.18;}}vec2 u=vec2(q.x+q.y*.7,q.z)*mix(1400.,700.,rb);float wv=mix(sin(u.x)*sin(u.y),sin(u.x*1.6),rb);c*=1.-.10*f1*(wv*.5+.5);c*=.93+.10*n3(q*26.);n=normalize(n+(T*cos(u.x)+B*cos(u.y))*.10*f1);if(px<.012){float kf=smoothstep(.012,.003,px)*(1.-rb);vec3 z0=vec3(q.x*15.+q.z*7.,q.y*15.,q.z*(slv?46.:9.)-q.x*5.);float a0=n3(z0),ax2=n3(z0+T*.5)-a0,ay=n3(z0+vec3(0.,0.,.5))-a0;n=normalize(n-(T*ax2+vec3(0,0,1)*ay)*.42*kf);c*=1.-.08*kf*smoothstep(.55,.25,a0);}
  float hem=smoothstep(.0011,.0004,abs(q.z-.907))+smoothstep(.0007,.0002,abs(q.z-.911));c*=1.-.28*min(hem,1.)*smoothstep(.003,.0008,px);r=.86;sheen=.35;}
 else if(t==2){float f1=smoothstep(.0011,.0003,px);float tw=sin((q.z*1.7+(abs(PN.x)>abs(PN.y)?q.y:q.x))*2600.);float fd=smoothstep(.75,.0,abs(q.z-.62)/.30)*smoothstep(.0,.8,PN.y)*.55+smoothstep(.55,.95,n3(q*vec3(60.,60.,16.)))*.20+(1.-ao)*-.2;
  c=mix(uPants,uPants*2.1+.05,clamp(fd,0.,1.));c*=1.-.24*f1*(tw*.5+.5);c*=.86+.26*n3(q*vec3(240.,240.,40.));n=normalize(n+B*cos((q.z*1.7+q.x)*2600.)*.13*f1);
  float sx=abs(q.x);float seam=smoothstep(.0010,.0003,abs(q.y+.004-(.93-q.z)*.02))*step(.165,sx+(.93-q.z)*.09);float pk=smoothstep(.0011,.0004,abs(length(vec2(sx-.155,q.z-1.00))-.062))*step(.2,PN.y)*step(sx,.155);float bh=abs(q.z-.073);float hm=smoothstep(.0011,.0003,bh);
  c=mix(c,vec3(.42,.25,.11),max(max(seam,pk),hm)*.6*smoothstep(.003,.0007,px)*step(.0,sin(q.z*1600.+q.x*1600.)+.6));r=.86;sheen=.06;}
 else if(t==3){c=uShoe;float f1=smoothstep(.002,.0006,px);c*=.95+.06*n3(q*300.);float ln=smoothstep(.0011,.0004,abs(q.y-.128+(q.z-.05)*.6))+smoothstep(.0011,.0004,abs(q.y+.018+(q.z-.05)*.25));c*=1.-.35*min(ln,1.)*f1;r=.45;}
 else if(t==4){c=mix(uShoe,vec3(.72,.70,.66),.6);c*=1.-.25*step(.75,sin(q.z*900.))*smoothstep(.002,.0007,px)*step(q.z,.026);r=.65;}
 else if(t==7){c=uPants;float f1=smoothstep(.0012,.0003,px);vec2 u=vec2(q.x+q.y,q.z)*1500.;c*=.94+.10*n3(q*30.);c*=1.-.08*f1*(sin(u.x)*sin(u.y)*.5+.5);r=.8;sheen=.3;}
 else if(t==8){c=vec3(.014);c*=.7+.6*step(.5,fract((q.x+q.z*3.)*160.));r=.5;}
 else{c=uHair;float s1=n3(vec3(q.xy*420.,q.z*70.));c*=.55+.9*s1;n=normalize(n+(T*(s1-.5))*.9);r=.55;}
 if(wt>0.){if(sss>0.){r=mix(r,.24,wt*.7);f0=mix(f0,.036,wt);}else{c*=mix(1.,.50,wt);r=mix(r,t<3||t==7?.42:.30,wt);sheen*=1.-wt;}}float s=shad(w,n),nl=dot(n,uSun);vec3 sun=uSunC*s;vec3 amb=(uAmb*(.62+.38*n.z)+vec3(.42,.33,.24)*(uAmb+uSunC*max(uSun.z,0.)*.55)*(.30-.30*n.z))*uIn.x;
 vec3 lampL=vec3(1.,.74,.48)*uIn.y;float ln=.5+.5*dot(n,normalize(vec3(.25,.15,.93)));
 vec3 dif=sun*max(nl,0.);if(sss>0.){vec3 wr=vec3(.30,.13,.08);vec3 b=clamp((nl+wr)/(1.+wr),0.,1.);vec3 sk=mix(vec3(dot(uSunC,vec3(.33))),uSunC,.62);dif=sk*b*b*mix(vec3(s),vec3(smoothstep(0.,.55,s),s,s),.8);amb*=mix(vec3(1.),vec3(1.10,.98,.94),.6);ao=mix(ao,sqrt(ao),.35);}
 vec3 aoc=sss>0.?pow(vec3(ao),vec3(.62,1.,1.12)):vec3(ao);vec3 col=c*(dif+amb*aoc+lampL*ln*aoc);
 float nv=max(dot(n,v),0.);col+=sun*ggx(n,v,uSun,r,f0)*1.1;if(sss>0.)col+=sun*ggx(n,v,uSun,.62,.028)*.45;
 vec3 rf=reflect(-v,n);float F=f0+(1.-f0)*pow(1.-nv,5.)*(1.-r*.75);col+=envL(rf,1.+r*6.)*F*uIn.x*ao*(1.-r*.5)*.8+lampL*F*.8*ao;col+=lampL*ggx(n,v,normalize(vec3(.35,.2,.9)),r,f0)*.9;
 col+=c*sheen*pow(1.-nv,3.)*(amb+lampL*.5+sun*.2);
 o=vec4(fin(uw(col,w,uIn.z),w),1.);}`],
eye:[COMMON+`layout(location=0)in vec3 p;uniform mat4 uB[25];uniform mat4 uM;uniform vec4 uLook;uniform float uSide;out vec3 w,N,L;void main(){mat4 A=uM*uB[4];vec3 q=p;float a=uLook.x,b=uLook.y;L=p;q=vec3(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a),q.z);q=vec3(q.x,q.y*cos(b)-q.z*sin(b),q.y*sin(b)+q.z*cos(b));float bulge=1.+.045*smoothstep(.90,.985,p.y);
 w=(A*vec4(vec3(uSide*.0315,.0735,1.667)+q*.0123*bulge,1.)).xyz;N=mat3(A)*q;gl_Position=uVP*vec4(w,1.);}`,
COMMON+SHADOW+`in vec3 w,N,L;uniform vec3 uIris;uniform vec4 uIn;uniform float uSide;uniform vec4 uLook;uniform vec3 uSkinE;out vec4 o;void main(){vec3 n=normalize(N),v=-normalize(w),l=normalize(L);float d=length(l.xz),a=atan(l.z,l.x);float R=.475;
 float fib=ns(vec2(a*14.,d*9.))*.5+ns(vec2(a*34.,d*5.))*.5;vec3 ir=uIris*(.30+1.0*fib)*mix(1.45,.55,smoothstep(.16,R,d));ir=mix(ir,uIris*vec3(1.5,1.05,.6),smoothstep(.27,.17,d)*.5);
 vec3 c=mix(vec3(.47,.445,.42),vec3(.42,.27,.23),smoothstep(.70,1.,abs(l.x))*.75);float vein=smoothstep(.60,.74,ns(vec2(a*9.+d*4.,d*16.)))*smoothstep(.55,.9,d);c=mix(c,vec3(.66,.28,.24),vein*.22);
 c=mix(c,ir,smoothstep(R+.03,R-.03,d));c*=1.-.65*smoothstep(.09,.0,abs(d-R));c=mix(c,vec3(.004),smoothstep(.20,.17,d));
 bool lid=l.z>mix(.47+.10*l.x*uSide,-.55,uLook.z)||l.z<-.62;if(lid)c=uSkinE*vec3(.86,.62,.55);float ao=smoothstep(.50,.10,l.z)*.80+.20;ao*=smoothstep(1.02,.55,abs(l.x));ao=clamp(ao,.10,1.);float s=shad(w,n);vec3 lamp=vec3(1.,.74,.48)*uIn.y;
 if(lid)ao=.8;vec3 col=c*(uAmb*uIn.x*ao*1.05+uSunC*max(dot(n,uSun)*.7+.3,0.)*s*ao+lamp*ao*.75);if(lid){o=vec4(fin(uw(col,w,uIn.z),w),1.);return;}vec3 r=reflect(-v,n);float F=.03+.97*pow(1.-max(dot(n,v),0.),5.);col+=env(r)*F*uIn.x*ao*1.4+uSunC*s*pow(max(dot(r,uSun),0.),700.)*6.+lamp*pow(max(dot(r,normalize(vec3(.35,.2,.9))),0.),180.)*2.2+env(r)*smoothstep(.93,.99,dot(r,normalize(vec3(-.35*uSide+n.x,n.y,.75))))*.5*uIn.x;o=vec4(fin(uw(col,w,uIn.z),w),1.);}`],
hair:[COMMON+`layout(location=0)in vec3 p;layout(location=1)in vec4 t;uniform mat4 uB[25];uniform mat4 uM;out vec3 w,T;out float u,e;void main(){mat4 A=uM*uB[4];vec3 q=p;w=(A*vec4(q,1.)).xyz;T=mat3(A)*(t.xyz);u=fract(t.w);e=floor(t.w)/255.;gl_Position=uVP*vec4(w,1.);gl_Position.z-=.00002*gl_Position.w;}`,
COMMON+SHADOW+`in vec3 w,T;in float u,e;uniform vec3 uHair;uniform vec4 uIn;out vec4 o;void main(){vec3 t=normalize(T),v=-normalize(w);vec3 H=normalize(uSun+v);float s=shad(w,uSun*.4);float tl=dot(t,uSun),th=dot(t,H);float sh=(e-.5)*.18;
 float s1=pow(sqrt(max(1.-(th+sh+.06)*(th+sh+.06),0.)),90.),s2=pow(sqrt(max(1.-(th+sh-.10)*(th+sh-.10),0.)),22.);vec3 c=uHair*(.55+.9*e)*mix(.45,1.15,u);float d=sqrt(max(1.-tl*tl,0.));
 vec3 lamp=vec3(1.,.74,.48)*uIn.y;vec3 hv=normalize(vec3(.25,.15,.93)+v);float lh=dot(t,hv);float occ=mix(.35,1.,u);
 vec3 col=c*(uAmb*uIn.x*occ+uSunC*s*d*.75+lamp*.7*occ)+uSunC*s*(s1*.045+uHair*s2*.9)*occ*smoothstep(.02,.3,e)+(uAmb*uIn.x*.035+lamp*.06)*pow(sqrt(max(1.-lh*lh,0.)),30.)*occ*smoothstep(.02,.3,e);o=vec4(fin(uw(col,w,uIn.z),w),1.);}`]
};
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
// capelli: ogni ciocca e un nastro sottile che segue la cute, pettinato secondo la zona
function growHair(hb,f,style){const n=hb.length/6,NS=f?7:3,VP=(NS+1)*2,V=new Float32Array(n*VP*3),T=new Float32Array(n*VP*4),I=new Uint32Array(n*NS*6);let a=0,ii=0;const Z=1.663,rnd=i=>{const s=Math.sin(i*12.9898)*43758.5453;return s-Math.floor(s)},nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 for(let i=0;i<n;i++){let q=[hb[i*6]/1.2e5,hb[i*6+1]/1.2e5,hb[i*6+2]/1.2e5];const N0=[hb[i*6+3]/32e3,hb[i*6+4]/32e3,hb[i*6+5]/32e3],r1=rnd(i),r2=rnd(i+.37),r3=rnd(i+.71),r4=rnd(i+.13),top=Math.min(1,Math.max(0,(q[2]-.040)/.040)),front=Math.min(1,Math.max(0,(q[1]+.005)/.06)),part=.022;
  const cl=rnd(Math.floor((q[0]+.2)*85+Math.sin(q[1]*60)*1.5)*3.1+Math.floor((q[1]+.2)*42)*7.7)-.5,right=f?(q[0]>0?1:-1):(q[0]>part?1:-1);
  const len=f?.235+.05*r1:style===1?.007+.004*r1:.007+.012*Math.min(1,Math.max(0,(q[2]+.03)/.07))+top*(.020+.016*front)*(.7+.5*r1);const seg=len/NS,b=a/3;let dir=null;q=q.map((v,k)=>v-N0[k]*.0015);
  for(let k=0;k<=NS;k++){const g=nz([q[0]/.0056,(q[1]+.014)/.0088,(q[2]-.037)/.0064]);let d;
   if(f){const low=q[2]<-.012;d=low?[-q[0]*.6+right*.03+cl*.10,-.10-(q[1]>.03?.5:0),-1]:[right*(1.15-Math.min(.9,Math.abs(q[0])*9)),-.30-front*.35,-.55+cl*.1]}
   else d=top>.05?[right*.38*top+cl*.45,-.80-cl*.25,.20+.30*front*(1-k/NS)-(1-top)*.6]:[cl*.08,-.42,-1];
   const dn=d[0]*g[0]+d[1]*g[1]+d[2]*g[2],lf=f?(k===0?.30:.02):k===0?.55*top+.18+.45*front*top:.20*top*front+.05;if(!(f&&q[2]<-.012))d=d.map((v,c)=>v-g[c]*dn);d=nz(d);d=nz(d.map((v,c)=>v+g[c]*lf+((c===0?r1:c===1?r2:r3)-.5)*(f?.10:.26)));dir=dir?nz(dir.map((v,c)=>v*.55+d[c]*.75)):d;
   const t=dir,s=nz([t[1]*g[2]-t[2]*g[1],t[2]*g[0]-t[0]*g[2],t[0]*g[1]-t[1]*g[0]]),w=(f?.00095:.00052+.00030*top)*(k===NS?.25:1-.12*k*(f?.4:1))*(.7+.6*r3);
   for(const e of[-1,1]){const j=a/3;V[a++]=q[0]+s[0]*w*e;V[a++]=q[1]+s[1]*w*e;V[a++]=q[2]+s[2]*w*e+Z;T[j*4]=t[0];T[j*4+1]=t[1];T[j*4+2]=t[2];T[j*4+3]=Math.floor(r4*250)+k/NS*.98}
   if(k<NS){q=q.map((v,c)=>v+t[c]*seg);const c=[q[0]/.0765,(q[1]+.014)/.0960,(q[2]-.037)/.0820],R=Math.hypot(...c),m=1+(f?.05+.07*r2:.012);if(q[2]>-.012){if(R<m||(f&&R>m+.03)){const z=(R<m?m:m+.03)/R;q=[q[0]*z,(q[1]+.014)*z-.014,(q[2]-.037)*z+.037]}}else if(f){const m2=.074+.014*r3;if(q[1]>-.062)q[0]+=(right*(m2+.004)-q[0])*.5;if(q[1]>-.062&&Math.abs(q[0])<m2)q[0]=right*m2;else if(q[1]<=-.062&&q[1]>-.092-.012*r2)q[1]=-.092-.012*r2;if(q[2]<-.19)q[2]=-.19}}}
  for(let k=0;k<NS;k++){const o=b+k*2;I[ii++]=o;I[ii++]=o+1;I[ii++]=o+3;I[ii++]=o;I[ii++]=o+3;I[ii++]=o+2}}return{V,T,I}}
// sopracciglia e ciglia
function growBrows(f,Y){const ys=(x,z)=>{const a=Math.min(23.99,Math.max(0,(x-.008)/.002)),b=Math.min(13.99,Math.max(0,(z-.008)/.002)),i=a|0,j=b|0,u=a-i,v=b-j,g=(i,j)=>Y[i*15+j];return(g(i,j)*(1-v)+g(i,j+1)*v)*(1-u)+(g(i+1,j)*(1-v)+g(i+1,j+1)*v)*u};const V=[],T=[],I=[],Z=1.663,rn=i=>{const s=Math.sin(i*78.233)*43758.5453;return s-Math.floor(s)};const strand=(p,d,len,w,bend,e)=>{const b=V.length/3;for(let k=0;k<3;k++){const t=k/2,q=[p[0]+d[0]*len*t+bend[0]*t*t*len,p[1]+d[1]*len*t+bend[1]*t*t*len,p[2]+d[2]*len*t+bend[2]*t*t*len];const W=w*(1-t*.75);V.push(q[0]-d[2]*W,q[1],q[2]+d[0]*W+Z,q[0]+d[2]*W,q[1],q[2]-d[0]*W+Z);for(let s=0;s<2;s++)T.push(...d,Math.floor(e*250)+t*.6)}for(let k=0;k<2;k++){const o=b+k*2;I.push(o,o+1,o+3,o,o+3,o+2)}};
 for(const s of[-1,1]){for(let i=0;i<(f?190:260);i++){const t=rn(i+s*999),u=rn(i*1.7+s*55)-.5,x=.0125+t*.0350,th=(f?.0030:.0046)*(1-Math.pow(Math.max(0,t-.35)/.65,1.6)*.75)*(t<.1?.7:1);const z=.0212+.0062*Math.sin(Math.min(1,t*1.25)*2.0)-(t>.7?(t-.7)*.016:0)+u*th*1.7,y=ys(x,z);strand([s*x,y+.0002,z],[s*(.55+.45*t),-.42*t,.75*(1-t)-u*.8-.1],.0062,.00030,[s*.35,-.1,-.4],.15+.3*rn(i*3.3))}
  for(let i=0;i<54;i++){const u=-.95+1.95*i/53,x=.0315+u*.0146,z=.004+.0039*Math.max(0,1-Math.pow(Math.abs(u-.12),2.2))+.0014*u+.0002,yy=.0735+Math.sqrt(Math.max(0,.0136**2-(u*.0146)**2-(z-.004)**2));strand([s*x,yy-.0002,z],[s*u*.55,.62,.42],f?.0080:.0055,.00016,[0,-.1,.55],.05)}
  for(let i=0;i<36;i++){const u=-.7+1.6*i/35,x=.0315+u*.0146,z=.004-.0043*Math.max(0,1-Math.pow(Math.abs(u+.08),2.4))+.0014*u,yy=.0735+Math.sqrt(Math.max(0,.0134**2-(u*.0146)**2-(z-.004)**2));strand([s*x,yy,z],[s*u*.4,.7,-.5],.0036,.00012,[0,0,-.2],.1)}}
 return{V:new Float32Array(V),T:new Float32Array(T),I:new Uint32Array(I)}}

const ungz=async b=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
async function openPeople(){for(const k in PEOPLE){const p=PEOPLE[k];p.v=await ungz(p.v);const d=new Int32Array((await ungz(p.t)).buffer);for(let i=1;i<d.length;i++)d[i]+=d[i-1];p.t=new Uint32Array(d.buffer);if(p.h)p.h=new Int16Array((await ungz(p.h)).buffer)}}
