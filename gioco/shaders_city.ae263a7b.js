// Citta, mare, cielo e traffico
const CITY=`#define uT 1.
#define uSolid 0.
#define uMist 0.
#define ORG vec3(1.,.36,.05)
`;
const FS_TRI=`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,0.,1.);}`;
const MAPF=`uniform sampler2D uW,uA,uB;uniform vec3 uIA,uIB;
vec4 dec(vec4 s,float k){return vec4((s.r*255.-128.)/127.*k,(s.g*255.-128.)/127.*k*.5,min(s.b*2.,1.),smoothstep(.5,.62,s.b));}
vec4 mapS(vec2 p,float px){vec4 r;vec2 u=vec2(p.x/uS+.5,.5-p.y/uS);r=dec(textureLod(uW,u,log2(max(px/27.3,1.))),400.);
 vec2 a=vec2((p.x-uIA.x)/uIA.z,1.-(p.y-uIA.y)/uIA.z),b=vec2((p.x-uIB.x)/uIB.z,1.-(p.y-uIB.y)/uIB.z);
 vec2 e=min(a,1.-a);float w=smoothstep(0.,.03,min(e.x,e.y));if(w>0.){float L=log2(max(px/5.4,1.));r=mix(r,dec(textureLod(uA,a,L),200.),w);}
 e=min(b,1.-b);w=smoothstep(0.,.03,min(e.x,e.y));if(w>0.){float L=log2(max(px/5.4,1.));r=mix(r,dec(textureLod(uB,b,L),200.),w);}return r;}
`;
const SEAF=`// mare: onde lunghe e corte, fondo visibile vicino a riva, schiuma
vec3 seaC(vec2 p,vec3 w,vec3 rd,float px,vec4 s,float off,float sh,float seen,vec2 eg,float ef,out float F){
 float day=max(uSun.z,0.);vec3 li=uAmb*1.1+uSunC*day*.75;vec3 wat=mix(vec3(.004,.05,.085),vec3(.03,.27,.29),max(sh*sh*.35+sh*.33,s.w*.5))*li;
 float am=.062/(1.+px*.12);vec2 g=vec2(0.);float f=.028,k=1.;mat2 R=mat2(.80,.60,-.60,.80);vec2 q=p;int n=px<.09?8:px<.25?5:3;for(int i=0;i<n;i++){float fk=smoothstep(.9,.25,f*px);vec2 u=q*f+uTime*vec2(.22,.17)*(1.+float(i)*.6);float n0=ns(u);vec2 d=vec2(ns(u+vec2(.35,0.))-n0,ns(u+vec2(0.,.35))-n0);for(int j=0;j<i;j++)d=d*R;g+=d*k*fk;q=R*q;f*=2.35;if(i>3)k*=.86;}
 g+=eg;vec3 nn=normalize(vec3(-g*am*2.6,1.));vec3 r=reflect(rd,nn);r.z=abs(r.z);F=.02+.98*pow(1.-max(dot(-rd,nn),0.),5.);
 // fondo sabbioso che si vede nei primi metri
 if(px<2.){float d=off*.16+.02;vec2 bp=p+rd.xy/max(-rd.z,.2)*min(d,2.)*.7+nn.xy*d*.6;vec3 bt=mix(vec3(.60,.47,.30),vec3(.72,.58,.39),ns(bp*.7))*(.9+.2*ns(bp*9.));float ca=1.-abs(ns(bp*1.7+uTime*.35)-ns(bp*2.1-uTime*.3))*2.4;bt*=.75+.9*pow(max(ca,0.),6.)*day*exp(-d*.6);bt*=exp(-d*vec3(1.7,.42,.36))*li;wat=mix(wat,bt,exp(-d*.95)*seen);}
 // luce che attraversa la cresta
 wat+=vec3(.0,.055,.05)*uSunC*day*max(g.x*.6+g.y*.4,0.)*smoothstep(.4,.02,px)*.5;
 wat=mix(wat,sky(r),clamp(F,0.,.85));float gl=pow(max(dot(normalize(r+vec3(g*am*3.,0.)),uSun),0.),220.);wat+=uSunC*gl*2.2*uHalo;
 float fo=smoothstep(.55,1.,sin(off*.22+uTime*.7+ns(p*.03)*5.))*exp(-off/14.)*(1.-s.w)*smoothstep(5.,.5,px);fo*=mix(1.,smoothstep(.30,.62,fbm(p*2.3+uTime*.1)),smoothstep(.6,.05,px));fo+=smoothstep(1.4+.8*sin(uTime*.6+ns(p*.12)*6.),.0,off)*.55*smoothstep(.35,.6,ns(p*3.1+uTime*.2))*smoothstep(1.,.05,px)*(1.-s.w);
 fo=min(fo*.55+ef,1.);wat=mix(wat,vec3(.80,.84,.86)*(uAmb+uSunC*day*.6),fo*.8);
 wat*=mix(1.,mix(.55,1.,shad(w,vec3(0,0,1))),.8);
 wat+=uNight*vec3(.9,.42,.12)*(.05*s.w+.05*exp(-off/60.))*(.6+.8*ns(p*.05+uTime*.3));return wat;}
`;
const SH={
sea:[COMMON+`layout(location=0)in vec3 p;uniform vec2 uC;out vec3 w;void main(){w=vec3(uC+p.xy*41.-uEye.xy,-uEye.z);gl_Position=uVP*vec4(w,1.);}`,
COMMON+CITY+SHADOW+`in vec3 w;out vec4 o;uniform vec4 uFm[16];`+MAPF+SEAF+`
void main(){float t=length(w),px=t*uPix/max(-w.z/t,.06);vec2 p=w.xy+uEye.xy;vec3 rd=w/t;vec4 s=mapS(p,px*.6);if(s.x>-.02)discard;float off=-s.x,sh=exp(-off/(s.w>.5?160.:70.))*smoothstep(195.,90.,off);
 vec2 eg=vec2(0.);float ef=0.;for(int i=0;i<16;i++){vec4 m=uFm[i];if(m.w<=0.)continue;vec2 d=w.xy-m.xy;float r=length(d)+1e-4,a=m.z,R=.10+a*.55;float e=exp(-pow((r-R)/(.10+a*.10),2.))*exp(-a*1.5)*m.w;eg+=d/r*sin((r-R)*26.)*e*7.;float fr=.16+.30*a;ef+=smoothstep(fr,fr*.35,r)*smoothstep(.30+a*.17,.62+a*.1,ns(p*17.+float(i)*3.7)*.6+ns(p*41.)*.4)*exp(-a*1.7)*m.w;}
 float F;vec3 c=seaC(p,w,rd,px,s,off,sh,1.,eg,min(ef,1.),F);o=vec4(fin(c,w),clamp(mix(.34,1.,F*1.5)+min(ef,1.)*.7,0.,1.)*smoothstep(0.,.5,off));}`],
drop:[COMMON+`layout(location=0)in vec4 p;layout(location=1)in float a;out float A;out vec3 w;void main(){w=p.xyz-uEye;A=a;gl_Position=uVP*vec4(w,1.);gl_PointSize=clamp(p.w*2./(length(w)*uPix),1.5,40.);}`,
COMMON+`in float A;in vec3 w;out vec4 o;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;vec3 col=vec3(.62,.72,.78)*(uAmb*1.2+uSunC*.32)+uSunC*pow(max(1.-length(c-vec2(-.3,-.4)),0.),4.)*.9;o=vec4(fin(col,w),A*(1.-r*r)*.72);}`],
ground:[FS_TRI,COMMON+CITY+SHADOW+`in vec2 q;out vec4 o;uniform vec3 uR,uU,uF;uniform vec4 uPalm;uniform vec2 uPV;
`+MAPF+SEAF+`
void main(){vec3 rd=normalize(uF+uR*q.x+uU*q.y);
 if(rd.z>-.0006){vec3 c;if(uSolid>.5)c=uHor;else{c=sky(rd);float s=dot(rd,uSun);c+=uSunC*smoothstep(.99985,.99993,s)*6.*uHalo;
   vec2 cp=rd.xy/(rd.z+.12);vec2 z1=cp*1.15+uTime*.003+3.;float d0=fbm(z1+fbm(z1*2.1)*.55);float cl=smoothstep(.50,.80,d0)*smoothstep(.02,.22,rd.z);float d1=fbm(z1+uSun.xy*.10+fbm(z1*2.1)*.55);float lit=clamp(.62+(d0-d1)*3.2,.15,1.25);vec3 cc=mix(uAmb*1.05+uHor*.25,uSunC*(.36+.45*pow(max(s,0.),6.))+uAmb*.9,lit);c=mix(c,cc,cl*.72);float ci=smoothstep(.45,.9,fbm(vec2(cp.x*.5+cp.y*.2,cp.y*3.2)+9.))*smoothstep(.05,.35,rd.z);c=mix(c,uSunC*.30+uAmb*1.1,ci*.20);
   if(uNight>.5){vec2 g=floor(rd.xy/(rd.z+.3)*240.);c+=step(.9975,h2(g))*h1(g.x)*.5*smoothstep(.05,.4,rd.z);}
   c=mix(c,fin(c,rd)*0.+mix(uFogC,c,.35),exp(-max(rd.z,0.)*22.)*(uMist>0.?1.:.35));}
  o=vec4(tone(c),1.);return;}
 float t=uEye.z/-rd.z;vec3 w=rd*t;vec2 p=w.xy+uEye.xy;float px=t*uPix/max(-rd.z,.06);
 vec4 s=mapS(p,px*.6);float sd=s.x;
 bool out_=max(abs(p.x),abs(p.y))>uS*.5;if(uSolid>.5&&out_)sd=-400.;
 // comparsa della terra a tessere, la Palma cresce dal tronco
 vec2 cel=floor(p/1300.);float ord=.012+.1*h2(cel+3.)+.03*length(cel-vec2(-3.,-2.))/12.;
 vec2 d=p-uPalm.xy;vec2 pl=vec2(dot(d,vec2(uPV.y,-uPV.x)),dot(d,uPV));bool ip=abs(pl.x)<2800.&&pl.y>60.&&pl.y<4950.;if(ip)ord=.13+pl.y/4950.*.12+abs(pl.x)*.000012;
 float seen=smoothstep(ord,ord+.004,uT),hot=seen*(1.-smoothstep(ord+.008,ord+.03,uT));
 float a=clamp(px*.75,.7,150.);float L=smoothstep(-a,a,sd)*seen;if(uSolid>.5&&out_)L=0.;
 vec3 wat;float off=max(-sd,0.);float sh=exp(-off/ (s.w>.5?160.:70.))*smoothstep(195.,90.,off);if(seen<.5)sh=0.;
 if(uSolid>.5){wat=mix(vec3(.004,.135,.215),vec3(.012,.34,.36),max(sh*.8,s.w*.85*seen));wat=mix(wat,vec3(.55,.62,.40),exp(-off/9.)*.55*(1.-s.w)*seen);}
 else{float F;wat=seaC(p,w,rd,px,s,off,sh,seen,vec2(0.),0.,F);}
 vec3 c=wat;
 if(L>0.){float n=fbm(p*.0016),n2=ns(p*.05);vec3 sand=mix(vec3(.62,.47,.29),vec3(.72,.57,.38),n);vec3 urb=mix(vec3(.47,.38,.32),vec3(.54,.45,.38),n);
  vec3 gd=mix(sand,urb,s.z*.8);if(!out_)gd=mix(gd,vec3(.82,.72,.53),smoothstep(60.,15.,sd)*(1.-s.w)*(1.-s.z*.8));gd*=.94+.1*n2*smoothstep(12.,2.,px);if(px<.12){float k=smoothstep(.12,.01,px);float a1=ns(p*2.3),a2=ns(p*11.),a3=ns(p*55.);gd*=1.+k*((a1-.5)*.16+(a2-.5)*.16+(a3-.5)*.22*smoothstep(.02,.003,px));gd*=1.-k*.10*smoothstep(.55,.9,sin(p.x*5.+p.y*3.+a1*7.))*(1.-s.z);}
  {float gg=smoothstep(.535,.575,fbm(p*.011+40.))*step(.3,s.z)*step(s.w,.5)*smoothstep(1.,5.,sd);gd=mix(gd,mix(vec3(.055,.105,.030),vec3(.110,.160,.055),ns(p*.35)*.6+n2*.4)*(1.+smoothstep(.1,.01,px)*(ns(p*vec2(38.,60.))-.5)*.9),gg*.92);}float gr=smoothstep(-a,a,s.y);gd=mix(gd,mix(vec3(.050,.105,.030),vec3(.105,.165,.052),ns(p*.02)*.6+ns(p*.35)*.4)*(1.+smoothstep(.1,.01,px)*(ns(p*vec2(38.,60.))-.5)*.9),gr*(uT>.3?1.:0.));
  if(uSolid>.5)gd=gd*1.12;else{float sv=shad(w,vec3(0,0,1));gd*=uAmb*(1.-.25*s.z)+uSunC*max(uSun.z,0.)*sv;gd+=uNight*s.z*vec3(.85,.40,.12)*(.035+.11*fbm(p*.004)*smoothstep(3.,40.,px)+.05*ns(p*.02));}
  c=mix(wat,gd,L);}
 c=mix(c,ORG,hot*L*.75);o=vec4(fin(c,w),1.);}`],
road:[COMMON+CITY+`layout(location=0)in vec2 v;layout(location=1)in vec4 ab;layout(location=2)in vec4 i;uniform float uWalk;out vec2 q;out vec4 k;out vec3 w;out float al;
void main(){vec2 a=(ab.xy-.5)*uS,b=(ab.zw-.5)*uS;vec2 d=b-a;float L=max(length(d),.01);d/=L;float W=i.x*.25;vec2 m=mix(a,b,v.y);float ds=length(vec3(m,0.)-uEye);
 float ex=uWalk>.5?(i.y>1.5?0.:W>14.?3.4:2.5):0.;if(uWalk>.5&&ds>1500.)ex=0.;float hw=max(W+ex,ds*uPix*.7);al=min(1.,(W+ex)/hw);float e=min(W,L*.5)*(i.y>1.5?0.:.6);vec2 p=mix(a-d*e,b+d*e,v.y)+vec2(-d.y,d.x)*v.x*hw;q=vec2(v.x*hw,v.y*L);k=vec4(i.y,W,i.z/255.,L);
 float g=smoothstep(k.z,k.z+.01,uT);w=vec3(p,0.)-uEye;gl_Position=g>0.?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+`in vec2 q;in vec4 k;in vec3 w;in float al;uniform float uWalk;out vec4 o;void main(){float px=length(w)*uPix;vec2 p=w.xy+uEye.xy;float W=k.y;if(uWalk>.5){if(k.x>1.5)discard;float x=abs(q.x)-W;vec2 g=vec2(q.y/.6,x/.6);vec2 f=fract(g);float j=smoothstep(.045,.015,min(min(f.x,1.-f.x),min(f.y,1.-f.y)))*smoothstep(.03,.005,px);vec3 c=mix(vec3(.36,.335,.30),vec3(.44,.41,.37),h2(floor(g)))*(.93+.14*ns(p*14.));c*=1.-.35*j;float kb=smoothstep(.02,.0,abs(x-.10)-.10);c=mix(c,vec3(.55,.53,.49)*(1.-.4*step(.965,fract(q.y))),kb);c*=mix(1.,.55,smoothstep(.10,.0,abs(x)));c*=uAmb+uSunC*max(uSun.z,0.)*shad(w,vec3(0,0,1));c+=uNight*vec3(1.,.62,.32)*.05;o=vec4(fin(c,w),al);return;}
 vec3 c=k.x>1.5?vec3(.085):W>7.?vec3(.066,.065,.068):mix(vec3(.082,.080,.080),vec3(.15,.125,.11),smoothstep(.1,2.5,px));float aa=al;float x=abs(q.x);
 float m=0.;if(W>6.&&px<2.5){float ln=abs(fract((x-1.8)/3.7)-.5);float da=step(.5,fract(q.y/12.));m=smoothstep(.46,.49,ln)*da*step(x,W-3.)*.55;m=max(m,smoothstep(.35,.15,abs(x-(W-1.6)))*.8);
  if(k.x>.5&&k.x<1.5)m=mix(m,.0,step(x,1.8));m*=smoothstep(2.5,.6,px);}
 if(k.x>1.5&&px<6.){m=max(m,step(x,1.2)*step(.45,fract(q.y/60.))*.9);}
 c=mix(c,vec3(.75),m);if(k.x>.5&&k.x<1.5&&x<1.8)c=vec3(.30,.27,.22);if(px<.1&&k.x<1.5){float f=smoothstep(.1,.01,px);c*=1.+f*((ns(p*45.)-.5)*.42+(ns(p*140.)-.5)*.30*smoothstep(.012,.002,px)+(ns(p*3.)-.5)*.25);
   float lw=W<7.?W*.5:3.7,lx=abs(fract((x+(W<7.?0.:.1))/lw)-.5)*lw;c*=1.-f*.13*smoothstep(.34,.10,abs(lx-.78))*(.6+.6*ns(vec2(q.y*.25,x)));c*=1.-f*.10*smoothstep(.35,.0,lx)*ns(vec2(q.y*.6,3.));
   vec2 pg=vec2(floor(q.y/23.),floor((q.x+W)/lw));float ph=h2(pg+floor(k.w)*.37);vec2 pf=vec2(fract(q.y/23.)*23.-6.-9.*h1(ph*77.),fract((q.x+W)/lw)*lw-lw*.5);if(ph<.30){vec2 h=vec2(1.2+2.6*fract(ph*91.),.55+.6*fract(ph*37.));vec2 e=abs(pf)-h;float b=max(e.x,e.y);float ins=smoothstep(.02,-.02,b);c=mix(c,c*(ph<.15?.72:1.22),ins*f);c*=1.-f*.45*smoothstep(.05,.0,abs(b))*smoothstep(.03,.004,px);}
   else if(ph>.86){float rr=length(pf);float ring=smoothstep(.33,.31,rr);vec3 mc=vec3(.085,.080,.075)*(1.+.8*step(.5,fract(pf.x*9.))*step(.5,fract(pf.y*9.)));c=mix(c,mc,ring*f);c*=1.-f*.6*smoothstep(.035,.0,abs(rr-.33));}
   float cr=abs(ns(p*.55+ns(p*1.7)*.8)-.5);float cw=smoothstep(.45,.62,ns(p*.11+9.));c*=1.-f*.55*cw*smoothstep(.012,.0,cr)*smoothstep(.035,.004,px);c*=1.-f*.28*smoothstep(.55,.0,W-x)*step(x,W);}
  if(px<.1){float f=smoothstep(.1,.01,px);if(W<14.){c=mix(c,vec3(.36,.33,.29)*(1.+.2*(ns(p*30.)-.5)),smoothstep(W-.9,W-.82,x)*f);c=mix(c,vec3(.6),smoothstep(.09,.05,x)*step(.5,fract(q.y/6.))*f*.8);}}
 if(uSolid>.5)c=c*.9+.012;else{c*=uAmb+uSunC*max(uSun.z,0.)*shad(w,vec3(0,0,1));
  float lamp=W>7.?.62:.24;float pool=mix(.35+.9*pow(.5+.5*cos(q.y*.157),3.),.7,smoothstep(3.,14.,px));c+=uNight*mix(vec3(1.,.66,.36)*lamp*.17,vec3(1.,.50,.16)*lamp,smoothstep(.02,2.5,px))*pool;}
 float hot=1.-smoothstep(k.z+.012,k.z+.03,uT);c=mix(c,ORG,hot*.85);aa*=smoothstep(W,W-max(px,.3),x)*.0+1.;o=vec4(fin(c,w),aa*(W<7.?.85:1.));}`],
build:[COMMON+CITY+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec2 p;layout(location=3)in float h;layout(location=4)in vec2 s;layout(location=5)in float r;layout(location=6)in vec3 toe;
out vec3 w,N;out vec4 L;uniform vec4 uHide;flat out vec4 I;flat out vec3 J;void main(){float o=toe.y/255.;float g=smoothstep(o,o+.03,uT);float a=r/256.*3.14159265;float c=cos(a),sn=sin(a);vec2 l=v.xy*s;float H=h*.1;float z=v.z*H*g*(1.+.12*sin(g*3.1416));
 w=vec3((p-.5)*uS+vec2(l.x*c-l.y*sn,l.x*sn+l.y*c),z)-uEye;N=vec3(n.x*c-n.y*sn,n.x*sn+n.y*c,n.z);L=vec4(l,v.z*H,abs(n.x)>abs(n.y)?l.y+n.x*200.:l.x+n.y*300.+97.);I=vec4(toe.x,toe.z/255.,H,1.-smoothstep(o+.026,o+.045,uT));J=vec3(s*.5,p.x*913.+p.y*377.);
 vec2 hc=(p-.5)*uS-uHide.xy;gl_Position=dot(hc,hc)>uHide.z?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+`in vec3 w,N;in vec4 L;flat in vec4 I;flat in vec3 J;uniform float uCyl;out vec4 o;void main(){vec3 n=normalize(N),rd=normalize(w);float d=length(w),px=d*uPix/max(abs(dot(n,rd)),.18);int t=int(I.x+.5);float e=I.y,e2=fract(e*7.31+J.z);
 float u=uCyl>.5?atan(L.y/J.y,L.x/J.x)*(J.x+J.y)*.5:L.w,z=L.z;bool top=n.z>.5;vec3 c,em=vec3(0.);float gls=0.;
 if(top){c=t==0?(e2<.22?vec3(.42,.20,.12):mix(vec3(.55,.45,.35),vec3(.70,.62,.52),e)):t==5?mix(vec3(.5,.52,.53),vec3(.72,.69,.64),e):mix(vec3(.36,.34,.32),vec3(.56,.52,.47),e);
  vec2 ed=J.xy-abs(L.xy);float b=uCyl>.5?1.:min(ed.x,ed.y);c*=mix(1.,b<.9?1.3:.92,smoothstep(2.5,.6,px));
  if(t!=0&&t!=5&&b>3.&&px<2.){vec2 g=floor(L.xy/4.5);float a=step(.72,h2(g+e*90.));vec2 f=abs(fract(L.xy/4.5)-.5);c*=1.-.45*a*step(max(f.x,f.y),.33)*smoothstep(2.,.5,px);}
  if(t==5&&px<3.)c*=.95+.05*step(.5,fract(L.x*.12));}
 else{bool G=t==2||t==3||t==7;float fh=t==0?3.3:3.7,fw=t==0?4.2:G?3.1:4.0;float fu=u/fw,fv=z/fh;vec2 id=floor(vec2(fu,fv));vec2 f=fract(vec2(fu,fv));float dt=smoothstep(fh*.75,fh*.18,px);
  float rn=h2(id+floor(e*255.)*3.+J.z);vec3 wall,glz;
  if(G){glz=t==2?mix(vec3(.10,.24,.33),vec3(.20,.36,.43),e2):t==3?mix(vec3(.035,.09,.14),vec3(.07,.16,.22),e2):mix(vec3(.30,.19,.09),vec3(.22,.20,.17),e2);wall=mix(glz*1.7,vec3(.5,.55,.57),.35);}
  else{glz=vec3(.05,.08,.10);wall=t==4?mix(vec3(.66,.64,.60),vec3(.78,.74,.67),e2):t==1?mix(vec3(.58,.47,.36),vec3(.74,.66,.56),e2):t==0?mix(vec3(.66,.56,.44),vec3(.80,.74,.65),e2):t==5?mix(vec3(.6,.58,.54),vec3(.45,.5,.54),e2):t==8?vec3(.42,.43,.44):mix(vec3(.55,.47,.39),vec3(.68,.62,.55),e2);}
  if(t!=5&&t!=8&&!G&&px<.3){float k=smoothstep(.3,.04,px);float st=ns(vec2(u*2.3+e*40.,z*.13))*ns(vec2(u*7.,z*.30+5.));wall*=1.-k*.26*smoothstep(.22,.55,st);wall*=1.-k*.22*smoothstep(1.1,.0,z)*(.5+.6*ns(vec2(u*1.6,z*2.)));wall*=1.+k*.07*(ns(vec2(u*.45,z*.45))-.5);}
  float win=t==8?0.:t==5?step(.82,f.x)*step(z,5.):G?step(.1,f.x)*step(.2,f.y):t==4?step(.42,f.y)*step(.06,f.x):step(.24,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.8);
  if(px<.09&&(t==0||t==1||t==6)){float k=smoothstep(.09,.02,px);vec2 q=vec2(f.x-.51,f.y-.54)/vec2(.27,.26);float e=max(abs(q.x),abs(q.y));float fr=step(.88,e)*step(e,1.08);float mu=step(abs(q.x),.045)*step(e,1.);wall*=1.+k*(ns(vec2(u,z)*9.)-.5)*.10;wall*=1.-k*.5*step(1.,e)*step(e,1.35)*step(q.y,-1.)*.6;glz=mix(glz,mix(vec3(.10,.14,.17),vec3(.20,.17,.13),h2(id+2.))*(.7+.5*q.y),k*.7);if(max(fr,mu)>.5){glz=vec3(.09);}}
  float solidW=0.,stone=0.,rail=0.;if(t==0||t==1||t==6){float bay=h2(vec2(id.x*3.7+floor(e*91.),J.z));float kf=smoothstep(.30,.04,px);
   if(t==0){float col=h1(id.x*1.7+e*33.);stone=step(.70,col);if(id.y<.5&&col<.45){vec2 q=vec2(f.x-.5,f.y-.46)/vec2(.46,.46);float ins=step(max(abs(q.x),abs(q.y)),1.);float mu=step(abs(abs(q.x)-.33),.022)+step(.955,max(abs(q.x),abs(q.y)));win=ins*(1.-min(mu,1.));solidW=ins;}
    else if(col>.45&&col<.70&&id.y>.5){win=step(abs(f.x-.5),.30)*step(f.y,.80)*step(.06,f.y);rail=step(f.y,.32)*step(abs(f.x-.5),.44);}else if(stone>.5&&bay<.55)win=step(abs(f.x-.5),.10)*step(.12,f.y)*step(f.y,.9);
    vec2 g=vec2(u*1.1+floor(z*3.2)*.37,z*3.2);float jn=step(.94,fract(g.x))+step(.90,fract(g.y));vec3 st=mix(vec3(.40,.32,.24),vec3(.58,.49,.39),h2(floor(g)+7.))*(1.-.45*min(jn,1.));wall=mix(wall,mix(vec3(.50,.41,.32),st,kf),stone);wall*=1.-.35*smoothstep(.35,.0,z)*kf;wall=mix(wall,vec3(.30,.31,.33)*1.6,rail*.55*kf);glz=mix(glz,vec3(.05,.075,.09),kf);if(solidW>.5&&win<.5)wall=vec3(.045);}
   wall=mix(wall,wall*.80,step(z,I.z)*step(I.z-.45,z));wall*=1.-.16*smoothstep(.10,.0,abs(f.y-.02))*kf;}
  float shop=0.;if((t==1||t==4||t==6||(G&&I.z>60.))&&id.y<.5&&I.z>8.&&px<.4){shop=1.;float su=fract(u/5.);win=step(.10,f.y)*step(f.y,.74)*step(.015,su)*step(su,.985)*(1.-step(abs(su-.32),.008));wall=mix(vec3(.10,.095,.09),wall*.8,step(f.y,.10));if(f.y>.76&&f.y<.95){float hs=h2(vec2(floor(u/5.),e*77.));wall=hs<.22?vec3(.10,.028,.025):hs<.42?vec3(.022,.060,.052):hs<.62?vec3(.028,.040,.075):hs<.8?vec3(.13,.095,.05):vec3(.045,.043,.042);em+=wall*uNight*.8;}}
  float room=0.;vec3 rc=vec3(0.);if(win>.5&&px<.16&&t!=8&&t!=5){room=smoothstep(.16,.07,px);vec3 T1=normalize(cross(vec3(0,0,1),n));float sg=sign(dot(dFdx(w),T1)*dFdx(u)+dot(dFdy(w),T1)*dFdy(u)+1e-9);float bw=shop>.5?5.:fw,bh=fh,bd=shop>.5?5.5:3.6;vec3 ro=vec3(fract(u/bw)*bw,fract(z/bh)*bh,0.),r3=vec3(dot(rd,T1)*sg,rd.z,max(-dot(rd,n),.04));vec3 b=(mix(vec3(0.),vec3(bw,bh,bd),step(0.,r3))-ro)/(r3+vec3(1e-5));float t3=min(b.x,min(b.y,b.z));vec3 h=ro+r3*t3;vec2 rid=vec2(floor(u/bw),floor(z/bh));float k1=h2(rid+e*50.),k2=h2(rid+e*50.+9.);vec3 wc=mix(vec3(.62,.56,.48),k1<.33?vec3(.42,.48,.50):k1<.66?vec3(.58,.44,.34):vec3(.66,.64,.60),.7);
    rc=t3==b.y?(r3.y>0.?vec3(.74,.72,.68):mix(vec3(.30,.20,.13),vec3(.45,.40,.34),step(.5,k2))):t3==b.z?wc:wc*.78;if(t3==b.z&&shop<.5){vec2 pq=h.xy-vec2(bw*(.3+.4*k2),bh*.58);if(max(abs(pq.x)/.42,abs(pq.y)/.30)<1.)rc=mix(vec3(.12,.18,.22),vec3(.60,.32,.14),step(0.,pq.x+pq.y*.6));}
    float zf=bd*.62;vec3 fq=ro+r3*(zf/r3.z);if(fq.x>0.&&fq.x<bw&&fq.y>0.&&fq.y<bh){if(shop>.5){vec2 g=vec2(fq.x*2.2,fq.y*2.3);vec2 gi=floor(g),gf=fract(g);float gk=h2(gi+rid*7.);if(fq.y<2.2&&gf.y<.35+.5*gk&&abs(gf.x-.5)<.42){float g2=h2(gi*1.7+rid*3.);rc=g2<.18?vec3(.55,.14,.09):g2<.34?vec3(.72,.55,.22):g2<.5?vec3(.16,.30,.22):g2<.66?vec3(.15,.22,.38):g2<.84?vec3(.74,.70,.62):vec3(.30,.18,.11);rc*=.75+.5*gk;}}else if(fq.y<.85&&abs(fq.x-bw*.5)<bw*(.18+.18*k1))rc=mix(vec3(.16,.17,.18),vec3(.42,.30,.20),k2);else if(k2>.72&&length(fq.xy-vec2(bw*.78,1.5))<.22)rc=vec3(1.2,.85,.5);}
    float ld=length(h-vec3(bw*.5,bh,bd*.45));float on2=step(shop>.5?.05:.52,k2);vec3 li=uAmb*(.95-.16*h.z)*.60+uSunC*max(uSun.z,0.)*.05+vec3(1.,.74,.46)*(on2*uNight*(1.35/(1.+ld*ld*.22))+(shop>.5?.22:.0));rc*=li;
    if(shop<.5){float cx=abs(f.x-.5)*2.,cu=step(k1*.55+.42,cx)*step(.25,k2);vec3 cc=mix(vec3(.72,.69,.63),vec3(.44,.40,.36),k1)*(.72+.28*sin(u*46.));rc=mix(rc,cc*(uAmb*.62+uSunC*max(dot(n,uSun),0.)*.18+vec3(1.,.72,.42)*uNight*on2*.42),cu*.94);}}
  float av=t==8||t==5?0.:G?.74:t==4?.52:.27;float W=mix(av,win,dt);if(t!=0&&I.z>60.){float rib=step(.5,e2)*step(fract(u/18.+.5),.13);W*=1.-rib*.85;}
  if(G&&uSolid<.5){vec3 nn=normalize(n+(vec3(h2(id+9.),h2(id+5.),h2(id+1.))-.5)*.035*dt);vec3 r=reflect(rd,nn);float F=.22+.78*pow(1.-abs(dot(rd,nn)),4.);gls=F*W;c=mix(wall,glz,W);em+=env(r)*gls*.85+uSunC*uHalo*pow(max(dot(r,uSun),0.),60.)*W*1.6;}
  else{c=mix(wall,glz,W);vec3 r=reflect(rd,n);float F=.10+.9*pow(1.-abs(dot(rd,n)),4.);em+=env(r)*W*mix(.22,F*1.1,smoothstep(.3,.05,px))+uSunC*uHalo*pow(max(dot(r,uSun),0.),200.)*W*.8;}
  if(room>0.){float F0=G?.16:.05;float F=F0+(1.-F0)*pow(1.-abs(dot(rd,n)),5.);vec3 r=reflect(rd,normalize(n+(vec3(h2(id+9.),h2(id+5.),h2(id+1.))-.5)*.012));vec3 gz=rc*(1.-F)*(G?vec3(.62,.74,.78):vec3(.90,.94,.93))+env(r)*F+uSunC*uHalo*pow(max(dot(r,uSun),0.),300.)*.9;em=mix(em,gz,room);c=mix(c,vec3(0.),room);gls=mix(gls,0.,room);}
  if(uNight>0.&&room<.99){float on=step(G?.62:t==4?.5:.66,rn);float lit=mix(av*(G?.30:.36),win*on,dt);vec3 lc=mix(vec3(1.,.62,.28),vec3(.95,.88,.75),step(.7,fract(rn*17.)));em+=uNight*lc*lit*(t==0?.45:.85)*(.55+.8*fract(rn*31.))*(1.-room);
   if(I.z>150.&&t!=8){float cr=smoothstep(I.z-9.,I.z-5.,z);em+=uNight*cr*(e<.33?vec3(.3,.7,1.):e<.66?vec3(1.,.75,.4):vec3(.9,.9,1.))*.55*step(.35,e2);}}
  c*=mix(.5,1.,smoothstep(0.,min(I.z*.6,38.),z));}
 vec3 col;if(uSolid>.5){if(!top&&(t==2||t==3))c=mix(c,t==2?vec3(.17,.33,.45):vec3(.035,.13,.22),.45);float k=.62+.55*max(dot(n,normalize(vec3(-.45,-.62,.64))),0.)-.16*max(n.x,0.);col=c*k*1.15;}
 else{float s=shad(w,n);float nl=max(dot(n,uSun),0.);col=c*(uAmb*(.72+.28*n.z)+uAmb*vec3(.9,.7,.45)*.22*max(-n.z+.6,0.)+uSunC*nl*s)*(1.-gls*.6)+em*(uNight>.5?1.:mix(.75,1.,s));}
 col=mix(col,ORG,I.w*.8);o=vec4(fin(col,w),1.);}`],
mon:[COMMON+CITY+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 m;uniform mat4 uM;out vec3 w,N,P;out vec2 uv;flat out vec2 K;out float H;
void main(){vec4 q=uM*vec4(v,1.);w=q.xyz-uEye;P=v;N=mat3(uM)*n;K=vec2(m.x,m.y);float g=smoothstep(m.y,m.y+.075,uT);H=m.z*g*1.02-v.z;uv=vec2(m.w,v.z);gl_Position=g>0.?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+`in vec3 w,N,P;in vec2 uv;flat in vec2 K;in float H;out vec4 o;void main(){if(H<0.)discard;vec3 n=normalize(N),rd=normalize(w);if(dot(n,rd)>0.)n=-n;float px=length(w)*uPix/max(abs(dot(n,rd)),.2);int t=int(K.x+.5);vec3 c=vec3(.75),em=vec3(0.);float rf=.08;float z=uv.y,u=uv.x;
 float dt=smoothstep(3.,.7,px),fv=fract(z/3.8),fu=fract(u/1.6);bool top=n.z>.7;float rn=h2(floor(vec2(u/3.2,z/3.8)));float lit=0.;vec3 lc=vec3(1.,.8,.55);
 if(t==1){c=mix(vec3(.30,.38,.44),vec3(.62,.67,.70),mix(.42,max(step(fv,.2),step(fu,.24)),dt))*.72;rf=.5;lit=mix(.30,step(.45,rn)*.8,dt)*(.75+.6*smoothstep(120.,0.,abs(mod(z+uTime*60.,828.)-414.)));float mb=step(fract(z/118.),.045);c=mix(c,vec3(.15,.18,.2),mb*.8);if(top)c=vec3(.5,.52,.53);}
 else if(t==2){vec2 g=vec2(u,z)/7.;g=vec2(g.x+g.y,g.x-g.y);vec2 f=abs(fract(g)-.5);float r1=smoothstep(.09,.04,abs(length(f)-.3));float l=mix(.5,max(r1,smoothstep(.44,.48,max(f.x,f.y))),smoothstep(4.,1.,px));c=mix(vec3(.42,.25,.05),vec3(.95,.66,.20),l);rf=.28;lit=l*.55;lc=vec3(1.,.66,.2);}
 else if(t==3){vec2 g=vec2(u*.10,z*.10);float a=sin(g.x*3.+sin(g.y*5.)*1.6)+.6*sin(g.y*7.+cos(g.x*4.)*2.2);float l=smoothstep(.16,.02,abs(a)-.10)*smoothstep(3.,.8,px)+.22*smoothstep(.8,3.,px);c=mix(vec3(.66,.68,.70),vec3(.05,.07,.09),l);rf=mix(.42,.1,l);lit=l*1.2;lc=vec3(.95,.93,1.);}
 else if(t==4){c=vec3(.86,.86,.84)*(.93+.07*step(fract(z/14.),.92));lit=.55;lc=mix(vec3(.25,.45,1.),vec3(.8,.3,.9),.5+.5*sin(uTime*.25));}
 else if(t==5){float b=mix(.5,step(fv,.45),dt);c=mix(vec3(.08,.12,.15),vec3(.74,.71,.66),b);rf=.12;lit=mix(.18,(1.-b)*step(.5,rn),dt);if(top)c=vec3(.5);}
 else if(t==6){float b=mix(.7,1.-step(.3,fract(u/4.))*step(.3,fv),dt);c=mix(vec3(.12,.10,.10),vec3(.80,.52,.38),b);lit=mix(.2,(1.-b)*step(.4,rn),dt)+.10;lc=vec3(1.,.6,.35);if(top)c=vec3(.72,.48,.36);}
 else if(t==7){c=vec3(.22,.24,.26);}
 else if(t==8){c=mix(vec3(.10,.24,.07),vec3(.2,.36,.12),ns(P.xy*.3));}
 else if(t==9){c=mix(vec3(.11,.24,.32),vec3(.52,.58,.60),mix(.35,step(fv,.25),dt));rf=.45;lit=mix(.2,step(.55,rn)*step(.25,fv),dt);}
 else if(t==10){c=vec3(.78,.77,.74);lit=.10;}
 else if(t==11){c=vec3(.12,.36,.20);lit=.5;lc=vec3(.4,1.,.6);}
 else if(t==12){c=vec3(.80,.82,.84);rf=.15;lit=.9;lc=mix(vec3(.3,.6,1.),vec3(1.,.4,.7),.5+.5*sin(uTime*.4+atan(P.z-130.,1.)));}
 else if(t==13){c=vec3(.9,.95,.95);rf=.02;}
 vec3 col;if(uSolid>.5){float k=.60+.55*max(dot(n,normalize(vec3(-.45,-.62,.64))),0.)-.14*max(n.x,0.);col=c*k*1.15;if(t==1)col=mix(col,vec3(.42,.60,.72)*k,.45);}
 else{float s=shad(w,n);vec3 r=reflect(rd,n);float F=rf+(1.-rf)*.6*pow(1.-abs(dot(rd,n)),4.)*step(.05,rf);col=c*(uAmb*(.78+.22*n.z)+uSunC*max(dot(n,uSun),0.)*s)*(1.-F*.7)+env(r)*F*mix(.7,1.,s)+uSunC*uHalo*pow(max(dot(r,uSun),0.),50.)*rf*2.5*s;col+=uNight*lc*lit*.85;}
 float hot=1.-smoothstep(K.y+.07,K.y+.095,uT);col=mix(col,ORG,hot*(H<14.?.95:.45));o=vec4(fin(col,w),1.);}`],
tree:[COMMON+CITY+`layout(location=0)in vec4 v;layout(location=1)in vec2 p;layout(location=2)in vec4 i;out vec3 w;out vec3 c;out vec3 N;void main(){float g=smoothstep(i.z/255.,i.z/255.+.03,uT);float kd=step(.5,i.y);float a=i.w*.0246,s=i.x*.1*g;
 float part=v.w;bool ok=kd>.5?part>1.5:part<1.5;if(length(vec3((p-.5)*uS,0.)-uEye)<105.)ok=false;float cs=cos(a),sn=sin(a);vec3 q=v.xyz*s;q=vec3(q.x*cs-q.y*sn,q.x*sn+q.y*cs,q.z);q.xy+=sin(uTime*.9+i.w)*q.z*.012;w=vec3((p-.5)*uS,0.)+q-uEye;
 N=normalize(vec3(q.xy,q.z-s*.45)+vec3(0,0,.01));float e=i.w/255.;c=(part<.5||(part>1.5&&part<2.5))?vec3(.24,.17,.10):kd>.5?mix(vec3(.070,.125,.035),vec3(.12,.18,.055),e):mix(vec3(.05,.12,.035),vec3(.10,.19,.055),e);c*=.75+.5*v.z;gl_Position=ok&&g>0.?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+`in vec3 w,c,N;out vec4 o;void main(){vec3 n=normalize(N);vec3 k=uSolid>.5?c*(.8+.6*max(dot(n,normalize(vec3(-.45,-.62,.64))),0.)):c*(uAmb*1.1+uSunC*(.25+.75*max(dot(n,uSun),0.))*shad(w,vec3(0,0,1)))+uNight*vec3(.12,.07,.02)*c*6.;o=vec4(fin(k,w),1.);}`],
car:[COMMON+CITY+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 p;out vec3 w,N,c;out float f;void main(){float d=length(vec3(p.xy,0.)-uEye);float k=max(1.,d*uPix*.42);k=min(k,7.);vec3 s=vec3(4.8,2.1,1.6)*k;vec3 l=v*s;if(v.z>.9)l.x*=.55;float a=cos(p.z),b=sin(p.z);w=vec3(p.xy,.2)+vec3(l.x*a-l.y*b,l.x*b+l.y*a,l.z)-uEye;N=vec3(n.x*a-n.y*b,n.x*b+n.y*a,n.z);f=n.x;
 float h=h1(p.w);c=h<.45?vec3(.85):h<.62?vec3(.05):h<.78?vec3(.45):h<.88?vec3(.55,.05,.04):h<.95?vec3(.75,.6,.35):vec3(.05,.15,.4);gl_Position=uVP*vec4(w,1.);}`,
COMMON+CITY+`in vec3 w,N,c;in float f;out vec4 o;void main(){vec3 n=normalize(N);vec3 k=uSolid>.5?c*(.7+.4*n.z):c*(uAmb+uSunC*max(dot(n,uSun),0.))+(uNight>.5?(f>.5?vec3(1.6,1.4,1.05):f<-.5?vec3(1.5,.08,.03):dot(normalize(w),n)<-.0?mix(vec3(.9,.7,.4),vec3(.9,.12,.05),step(.5,h1(floor(c.x*9.))))*.35:vec3(0.)):vec3(0.));o=vec4(fin(k,w),1.);}`],
boat:[COMMON+CITY+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 p;layout(location=3)in float m;out vec3 w,N;out float M;void main(){float a=cos(p.z),b=sin(p.z);float mv=step(100.,p.w),s=p.w-mv*100.;vec3 l=v*s;if(m>2.5&&mv<.5)l=vec3(0.);l.z+=m>2.5?.15:sin(uTime*1.3+p.x)*.15;w=vec3(p.xy,0.)+vec3(l.x*a-l.y*b,l.x*b+l.y*a,l.z)-uEye;N=vec3(n.x*a-n.y*b,n.x*b+n.y*a,n.z);M=m;gl_Position=uT>.4?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+`in vec3 w,N;in float M;out vec4 o;void main(){vec3 n=normalize(N);vec3 c=M<.5?vec3(.9):M<1.5?vec3(.05,.08,.12):M<2.5?vec3(.45,.27,.14):vec3(.75,.85,.85);vec3 k=uSolid>.5?c*(.7+.35*n.z):c*(uAmb*1.1+uSunC*max(dot(n,uSun),.05))+uNight*(M<.5?vec3(.25,.2,.13):M<1.5?vec3(.9,.65,.3):vec3(0.));o=vec4(fin(k,w),1.);}`],
jet:[COMMON+CITY+`uniform vec2 uLake;uniform float uRes;out float A;out vec3 w;void main(){float i=float(gl_VertexID),r=floor(i/60.),k=mod(i,60.)/60.;float a=r*.2618*2.;vec2 c=uLake+vec2(cos(a)*62.,sin(a)*26.+cos(a)*22.);if(r>11.)c=uLake+vec2((r-15.)*17.,(r-15.)*11.);
 float H=(r>11.?46.:24.)*(.55+.45*sin(uTime*1.1+r*.55));float ph=fract(k+uTime*.55);float z=H*4.*ph*(1.-ph);vec2 sw=vec2(sin(uTime*1.3+r*.4),cos(uTime*.9+r*.4))*ph*9.;w=vec3(c+sw,z+.5)-uEye;A=(1.-ph*.7)*step(.9,uT);gl_Position=uVP*vec4(w,1.);gl_PointSize=clamp((1.6+ph*4.)/(length(w)*uPix),1.,60.);}`,
COMMON+CITY+`in float A;in vec3 w;out vec4 o;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d)*A*.42;vec3 c=uSolid>.5?vec3(.85,.95,.97):vec3(.95)*(uAmb*1.4+uSunC*.6)+uNight*vec3(1.,.78,.45)*.9;o=vec4(fin(c,w),a);}`],
depth:[``,`#version 300 es
precision mediump float;void main(){}`],
post:[FS_TRI,`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D uI,uG;uniform float uBl,uVig;void main(){vec2 u=q*.5+.5;vec3 c=texture(uI,u).rgb;if(uBl>0.){c+=texture(uG,u).rgb*uBl;}c*=1.-uVig*dot(q,q)*.13;o=vec4(c,1.);}`],
blur:[FS_TRI,`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D uI;uniform vec2 uD;uniform float uTh;void main(){vec2 u=q*.5+.5;vec3 c=vec3(0.);float W=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)/11.);vec3 s=texture(uI,u+uD*float(i)).rgb;c+=max(s-uTh,0.)*g;W+=g;}o=vec4(c/W,1.);}`]
};
