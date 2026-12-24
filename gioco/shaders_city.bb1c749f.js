// Citta, mare, cielo e traffico
const FS_TRI=`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,0.,1.);}`;
const MAPF=`uniform sampler2D uW,uA,uB;uniform vec3 uIA,uIB;
vec4 dec(vec4 s,float k){return vec4((s.r*255.-128.)/127.*k,(s.g*255.-128.)/127.*k*.5,min(s.b*2.,1.),smoothstep(.5,.62,s.b));}
vec4 mapS(vec2 p,float px){vec4 r;vec2 u=vec2(p.x/uS+.5,.5-p.y/uS);r=dec(textureLod(uW,u,log2(max(px/26.04,1.))),400.);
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
 vec3 rs=sky(r);if(uEnvW>.5&&uProbe<.5)rs=mix(rs,envL(normalize(r+vec3(0.,0.,.012)),1.2+2.5*smoothstep(.02,1.5,px)),smoothstep(.35,.05,r.z)*.85+.1);wat=mix(wat,rs,clamp(F,0.,.85));float gl=pow(max(dot(normalize(r+vec3(g*am*3.,0.)),uSun),0.),220.);wat+=uSunC*gl*2.2*uHalo;
 float fo=smoothstep(.55,1.,sin(off*.22+uTime*.7+ns(p*.03)*5.))*exp(-off/14.)*(1.-s.w)*smoothstep(5.,.5,px);fo*=mix(1.,smoothstep(.30,.62,fbm(p*2.3+uTime*.1)),smoothstep(.6,.05,px));fo+=smoothstep(1.4+.8*sin(uTime*.6+ns(p*.12)*6.),.0,off)*.55*smoothstep(.35,.6,ns(p*3.1+uTime*.2))*smoothstep(1.,.05,px)*(1.-s.w);
 fo=min(fo*.55+ef,1.);wat=mix(wat,vec3(.80,.84,.86)*(uAmb+uSunC*day*.6),fo*.8);
 wat*=mix(1.,mix(.55,1.,shad(w,vec3(0,0,1))),.8);
 wat+=uNight*vec3(.75,.50,.30)*(.012*s.w+.03*exp(-off/40.))*(.6+.8*ns(p*.05+uTime*.3));return wat;}
`;
const SH={
sea:[COMMON+`layout(location=0)in vec3 p;uniform vec2 uC;out vec3 w;void main(){w=vec3(uC+p.xy*41.-uEye.xy,-uEye.z);gl_Position=uVP*vec4(w,1.);}`,
COMMON+CITY+SHADOW+`in vec3 w;out vec4 o;uniform vec4 uFm[16];`+MAPF+SEAF+`
void main(){float t=length(w),px=t*uPix/max(-w.z/t,.06);vec2 p=w.xy+uEye.xy;vec3 rd=w/t;vec4 s=mapS(p,px*.6);if(s.x>-.02)discard;float off=-s.x,sh=exp(-off/(s.w>.5?160.:70.))*smoothstep(195.,90.,off);
 vec2 eg=vec2(0.);float ef=0.;for(int i=0;i<16;i++){vec4 m=uFm[i];if(m.w<=0.)continue;vec2 d=w.xy-m.xy;float r=length(d)+1e-4,a=m.z,R=.10+a*.55;float e=exp(-pow((r-R)/(.10+a*.10),2.))*exp(-a*1.5)*m.w;eg+=d/r*sin((r-R)*26.)*e*7.;float fr=.16+.30*a;ef+=smoothstep(fr,fr*.35,r)*smoothstep(.30+a*.17,.62+a*.1,ns(p*17.+float(i)*3.7)*.6+ns(p*41.)*.4)*exp(-a*1.7)*m.w;}
 float F;vec3 c=seaC(p,w,rd,px,s,off,sh,1.,eg,min(ef,1.),F);o=vec4(fin(c,w),clamp(mix(.34,1.,F*1.5)+min(ef,1.)*.7,0.,1.)*smoothstep(0.,.5,off));}`],
drop:[COMMON+`layout(location=0)in vec4 p;layout(location=1)in float a;out float A;out vec3 w;void main(){w=p.xyz-uEye;A=a;gl_Position=uVP*vec4(w,1.);gl_PointSize=clamp(p.w*2./(length(w)*uPix),1.5,40.);}`,
COMMON+`in float A;in vec3 w;out vec4 o;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;vec3 col=vec3(.62,.72,.78)*(uAmb*1.2+uSunC*.32)+uSunC*pow(max(1.-length(c-vec2(-.3,-.4)),0.),4.)*.9;o=vec4(fin(col,w),A*(1.-r*r)*.72);}`],
rain:[COMMON+`layout(location=0)in vec3 s;layout(location=1)in vec2 c;uniform vec4 uK;uniform vec3 uV;out float A;out vec2 C;out vec3 w;void main(){vec3 B=vec3(26.,26.,15.);C=c;
 if(uK.x<1.5){vec3 v=uK.x<.5?uV:vec3(uV.xy,uV.z);vec3 e=vec3(mod(uEye.xy,B.xy*64.),mod(uEye.z,B.z));vec3 p=mod(s*B+v*uTime*(.85+.3*s.x)-e,B)-B*.5;float L=length(p);vec3 d=normalize(v+vec3(0.,0.,.001));float ln=uK.x<.5?.34:.16;vec3 sd=normalize(cross(d,p));float wd=max(uK.x<.5?.0022:.0035,L*uPix*.55);w=p+d*(c.y-.5)*ln+sd*(c.x-.5)*2.*wd;A=smoothstep(uK.z,uK.z+1.5,L)*smoothstep(13.,8.,L)*(uK.x<.5?.0022:.0035)/wd;if(w.z+uEye.z<0.)A=0.;gl_Position=uVP*vec4(w,1.);}
 else{float T=uTime*4.2+s.z*7.,n=floor(T);T=fract(T);vec2 b=vec2(18.);vec2 r=fract(s.xy+vec2(n*.6180,n*.7548));vec2 p=mod(r*b-mod(uEye.xy,b*64.),b)-b*.5;vec3 q=vec3(p,.012-uEye.z);float L=length(q);vec3 rt=normalize(vec3(-q.y,q.x,0.));float z=(.009+.017*T)*(.7+.6*s.x);w=q+rt*(c.x-.5)*2.*z+vec3(0,0,1)*c.y*z*1.5;A=(1.-T)*smoothstep(uK.z,uK.z+1.,L)*smoothstep(9.,5.,L);gl_Position=uVP*vec4(w,1.);}}`,
COMMON+`in float A;in vec2 C;in vec3 w;uniform vec4 uK;out vec4 o;void main(){float a=A*uK.y;vec3 c;if(uK.x<.5){a*=smoothstep(0.,.25,C.y)*(1.-smoothstep(.8,1.,C.y))*.55;c=(uAmb*1.25+uFogC*.35+uSunC*.12)+vec3(1.,.8,.55)*uLampI*.05;}else if(uK.x<1.5){a*=.5*(1.-abs(C.y*2.-1.));c=uFogC*1.35+uSunC*.05;}else{float r=abs(length(vec2(C.x*2.-1.,C.y))-.72);a*=smoothstep(.30,.05,r)*.55;c=uAmb*1.4+uFogC*.3;}if(a<.004)discard;o=vec4(fin(c,w),a);}`],
ground:[FS_TRI,COMMON+CITY+SHADOW+LIGHTS+WETG+`in vec2 q;out vec4 o;uniform vec3 uR,uU,uF;uniform vec4 uPalm;uniform vec2 uPV;
`+MAPF+SEAF+`
void main(){vec3 rd=normalize(uF+uR*q.x+uU*q.y);
 if(rd.z>-.0006){vec3 c;if(uSolid>.5)c=uHor;else{c=sky(rd);float s=dot(rd,uSun);c+=uSunC*smoothstep(.99985,.99993,s)*6.*uHalo*(1.-uProbe);
   vec2 cp=rd.xy/(rd.z+.12);vec2 z1=cp*1.15+uTime*.003+3.;float d0=fbm(z1+fbm(z1*2.1)*.55);float cl=smoothstep(.50-.46*uCloud,.80-.42*uCloud,d0)*smoothstep(.02-.03*uCloud,.22-.18*uCloud,rd.z);float d1=fbm(z1+uSun.xy*.10+fbm(z1*2.1)*.55);float lit=clamp(.62+(d0-d1)*3.2,.15,1.25);vec3 cc=mix(uAmb*1.05+uHor*.25,uSunC*(.36+.45*pow(max(s,0.),6.))+uAmb*.9,lit);cc=mix(cc,mix(uFogC*.55,uFogC*1.25,clamp(lit*.8+.35*(d0-.4),0.,1.)),uCloud);c=mix(c,cc,cl*mix(.72,.97,uCloud));float ci=smoothstep(.45,.9,fbm(vec2(cp.x*.5+cp.y*.2,cp.y*3.2)+9.))*smoothstep(.05,.35,rd.z);c=mix(c,uSunC*.30+uAmb*1.1,ci*.20*(1.-uCloud));
   if(uNight>.5){vec2 g=floor(rd.xy/(rd.z+.3)*240.);c+=step(.9975,h2(g))*h1(g.x)*.5*smoothstep(.05,.4,rd.z)*(1.-cl)*(1.-uCloud);}
   c=mix(c,fin(c,rd)*0.+mix(uFogC,c,.35),exp(-max(rd.z,0.)*22.)*(uMist>0.?1.:.35));}
  if(uMistK>0.){float H=42.;c=mix(c,mistC(rd),1.-exp(-uMistK*exp(-max(uEye.z,0.)/H)*min(H/max(rd.z,.002),9000.)));}o=vec4(tone(c),1.);return;}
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
 if(L>0.){vec3 gn=vec3(0,0,1);float n=fbm(p*.0016),n2=ns(p*.05);vec3 sand=mix(vec3(.54,.41,.27),vec3(.63,.50,.35),n);vec3 urb=mix(vec3(.42,.35,.29),vec3(.49,.41,.34),n);
  vec3 gd=mix(sand,urb,s.z*.8);float du=(1.-s.z)*(1.-s.w)*smoothstep(160.,420.,sd)*(1.-smoothstep(-a,a,s.y));if(du>.01){float e=9.;vec2 q0=p*mat2(.86,.5,-.5,.86);vec2 k0=vec2(1./190.,1./62.);
#define DU(z) (pow(1.-abs(ns((z)*k0+ns((z)*.004)*1.6)*2.-1.),1.5)+.32*pow(1.-abs(ns((z)*k0*2.7+5.)*2.-1.),1.4))
   float h0=DU(q0),hx=DU(q0+vec2(e,0.)),hy=DU(q0+vec2(0.,e));vec2 g=vec2(hx-h0,hy-h0)/e*44.;gn=normalize(vec3(-(g*mat2(.86,-.5,.5,.86)),1.));gn=mix(vec3(0,0,1),gn,du);gd=mix(gd,mix(vec3(.50,.33,.18),vec3(.66,.47,.28),h0*.8),du*.75);gd*=1.-du*.12*smoothstep(.45,.9,sin(p.x*4.2+p.y*6.+h0*40.))*smoothstep(.10,.01,px);}if(!out_)gd=mix(gd,vec3(.70,.60,.45),smoothstep(60.,15.,sd)*(1.-s.w)*(1.-s.z*.8));gd*=.94+.1*n2*smoothstep(12.,2.,px);if(px<.12){float k=smoothstep(.12,.01,px);float a1=ns(p*2.3),a2=ns(p*11.),a3=ns(p*55.);gd*=1.+k*((a1-.5)*.14+(a2-.5)*.08);gd*=1.-k*.10*smoothstep(.55,.9,sin(p.x*5.+p.y*3.+a1*7.))*(1.-s.z);}gd*=.86+.24*fbm(p*.045+3.)*smoothstep(25.,3.,px)+.10*ns(p*.31)*smoothstep(3.,.4,px);if(px<.05){float k=smoothstep(.05,.006,px);float e=.045;vec2 bp=p*mix(5.,3.4,s.z);float b0=ns(bp)+.5*ns(bp*2.7)+.28*ns(bp*7.1);float bx=ns(bp+vec2(e*5.,0.))+.5*ns((bp+vec2(e*5.,0.))*2.7)+.28*ns((bp+vec2(e*5.,0.))*7.1),by=ns(bp+vec2(0.,e*5.))+.5*ns((bp+vec2(0.,e*5.))*2.7)+.28*ns((bp+vec2(0.,e*5.))*7.1);gn=normalize(gn+vec3(-(bx-b0),-(by-b0),0.)*k*.48);gd*=1.-k*.55*smoothstep(.80,.90,ns(p*21.+5.))*smoothstep(.02,.004,px);gd*=1.+k*.16*(b0-.9);}
  float pd_=0.;
  float dn=smoothstep(.74,.92,s.z)*(1.-s.w)*smoothstep(4.,9.,sd);if(dn>.01&&uSolid<.5){// centro: lastricati, cemento e parcheggi al posto della sabbia
   vec2 r=p*mat2(.6157,-.7880,.7880,.6157);vec2 lt=vec2(46.,34.);vec2 cl=floor(r/lt+vec2(ns(r*.004)*.0));float hk=h2(cl+17.),hv=h2(cl+3.);vec3 pv=mix(vec3(.42,.39,.355),vec3(.55,.51,.46),hv);float nr=smoothstep(.12,.02,px),md=smoothstep(.9,.15,px);
   if(hk<.42){vec2 t=r/vec2(1.2,.6);t.x+=.5*floor(mod(t.y,2.));vec2 f=abs(fract(t)-.5);pv*=mix(1.,.86+.24*h2(floor(t)),md)*(1.-.34*nr*smoothstep(.485,.497,max(f.x,f.y*.99)));if(h2(floor(r/vec2(9.6,9.6)))<.25)pv=mix(pv,pv*vec3(.72,.70,.68),md*.8);}
   else if(hk<.53){pv=mix(vec3(.105,.103,.100),vec3(.15,.147,.14),n2)*(1.+.25*(ns(p*9.)-.5)*nr);vec2 q=mod(r,lt);float ro=mod(q.y,17.);float ln=smoothstep(.09,.05,abs(fract(q.x/2.6+.5)-.5)*2.6)*step(1.2,ro)*step(ro,6.2)+smoothstep(.09,.05,abs(fract(q.x/2.6+.5)-.5)*2.6)*step(11.8,ro)*step(ro,16.8)*1.;ln*=step(2.,q.x)*step(q.x,lt.x-2.);pv=mix(pv,vec3(.62,.61,.58),ln*smoothstep(.16,.04,px)*.85);pv*=1.-.35*smoothstep(.62,.8,ns(p*.9))*md;}
   else{vec2 f=abs(fract(r/4.)-.5);pv=mix(vec3(.46,.44,.41),vec3(.55,.53,.49),hv)*(1.-.30*smoothstep(.12,.03,px)*smoothstep(.488,.496,max(f.x,f.y)))*mix(1.,.92+.14*h2(floor(r/4.)),md);}
   vec2 bq=abs(mod(r,lt)-lt*.5);float kr=max(bq.x-lt.x*.5,bq.y-lt.y*.5);pv=mix(pv,vec3(.60,.58,.54),smoothstep(-.32,-.27,kr)*smoothstep(.25,.06,px));pv*=1.-.13*smoothstep(.45,.75,fbm(p*.13))*md;gd=mix(gd,pv,dn);pd_=dn;gn=normalize(mix(gn,vec3(0,0,1),dn));}
  {float gg=smoothstep(.535,.575,fbm(p*.011+40.))*step(.3,s.z)*step(s.w,.5)*smoothstep(1.,5.,sd);gd=mix(gd,mix(vec3(.062,.092,.034),vec3(.115,.145,.058),ns(p*.35)*.6+n2*.4)*(1.+smoothstep(.1,.01,px)*(ns(p*vec2(38.,60.))-.5)*.9),gg*.92);}float gr=smoothstep(-a,a,s.y);gd=mix(gd,mix(vec3(.058,.092,.034),vec3(.110,.148,.056),ns(p*.02)*.6+ns(p*.35)*.4)*(1.+smoothstep(.1,.01,px)*(ns(p*vec2(38.,60.))-.5)*.9),gr*(uT>.3?1.:0.));
  if(px<.7){float gg_=max(gr,smoothstep(.535,.575,fbm(p*.011+40.))*step(.3,s.z)*step(s.w,.5)*smoothstep(1.,5.,sd)*.92);float L_=gg_>.5?1.:pd_>.5?2.:3.;vec3 mn;vec3 mk=mtl(p,vec2(0.),L_,L_<1.5?1.9:L_<2.5?1.7:2.6,px,L_<1.5?.010:L_<2.5?.0022:.006,mn);gd*=mix(vec3(1.),mk,smoothstep(.7,.3,px));if(L_<1.5)gd*=vec3(1.02,.98,.95);gn=normalize(vec3(gn.xy*(gg_>.5?.15:pd_>.5?.0:.45)+mn.xy,1.));}
  if(uSolid>.5)gd=gd*1.12;else{float sv=shad(w,vec3(0,0,1));gd*=irr(uAmb*(1.-.25*s.z),gn,w)+uSunC*max(dot(gn,uSun),0.)*sv;gd+=uNight*uNight*s.z*vec3(.85,.46,.18)*(.012+.10*fbm(p*.004)*smoothstep(3.,40.,px)+.018*ns(p*.02));}
  if(uWet>.01&&px<4.){if(s.z>.3)gd=wetG(gd,w,p,px,.55*smoothstep(.3,.6,s.z),1.,40.);else gd*=1.-.42*uWet;}c=mix(wat,gd,L);}
 c=mix(c,ORG,hot*L*.75);o=vec4(fin(c,w),1.);}`],
road:[COMMON+CITY+`layout(location=0)in vec2 v;layout(location=1)in vec4 ab;layout(location=2)in vec4 i;uniform float uWalk;out vec2 q;out vec4 k;out vec3 w;out float al;
void main(){vec2 a=(ab.xy-.5)*uS,b=(ab.zw-.5)*uS;vec2 d=b-a;float L=max(length(d),.01);d/=L;float W=i.x*.25;vec2 m=mix(a,b,v.y);float ds=length(vec3(m,0.)-uEye);
 float ex=uWalk>.5?(i.y>1.5?0.:W>14.?3.75:2.85):0.;if(uWalk>.5&&ds>1500.)ex=0.;float hw=max(W+ex,ds*uPix*.7);al=min(1.,(W+ex)/hw);float e=min(W,L*.5)*(i.y>1.5?0.:.6);vec2 p=mix(a-d*e,b+d*e,v.y)+vec2(-d.y,d.x)*v.x*hw;q=vec2(v.x*hw,v.y*L);k=vec4(i.y,W,i.z/255.,L);
 float g=smoothstep(k.z,k.z+.01,uT);w=vec3(p,0.)-uEye;gl_Position=g>0.?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+LIGHTS+WETG+`in vec2 q;in vec4 k;in vec3 w;in float al;uniform float uWalk;out vec4 o;void main(){float px=length(w)*uPix;vec2 p=w.xy+uEye.xy;float W=k.y;if(uWalk>.5){if(k.x>1.5)discard;float x=abs(q.x)-W;vec2 g=vec2(q.y/.6,x/.6);vec2 f=fract(g);float j=smoothstep(.045,.015,min(min(f.x,1.-f.x),min(f.y,1.-f.y)))*smoothstep(.03,.005,px);vec3 mn;vec3 c=mix(vec3(.36,.335,.30),vec3(.44,.41,.37),h2(floor(g)));if(px<.5)c*=mtl(q,floor(g)*vec2(.37,.61),2.,1.5,px,.0022,mn);c*=.90+.18*fbm(p*.55);c*=1.-.62*j;float kb=smoothstep(.02,.0,abs(x-.10)-.10);c=mix(c,vec3(.55,.53,.49)*(1.-.4*step(.965,fract(q.y))),kb);c*=mix(1.,.55,smoothstep(.10,.0,abs(x)));{float sh=shad(w,vec3(0,0,1));vec3 v=-normalize(w);float mb=smoothstep(.02,.002,px);vec3 nn=normalize(mn+vec3(0.,0.,1e-4)+vec3((h2(floor(g)+3.)-.5)*.02,(h2(floor(g)+8.)-.5)*.02,0.));c*=irr(uAmb,vec3(0,0,1),w)+uSunC*max(dot(nn,uSun),0.)*sh;c=mix(c,envL(reflect(-v,vec3(0,0,1)),4.2),(.02+.38*pow(1.-max(v.z,0.),5.))*(1.-uWet));c+=uSunC*sh*ggx(nn,v,uSun,.45,.04);}c+=uNight*vec3(1.,.62,.32)*.05;if(uWet>.01&&px<1.5)c=wetG(c,w,p,px,.45,.8,W<9.?14.:40.);o=vec4(fin(c,w),al);return;}
 vec3 c=k.x>1.5?vec3(.085):W>7.?vec3(.066,.065,.068):mix(vec3(.082,.080,.080),vec3(.15,.125,.11),smoothstep(.1,2.5,px));float aa=al;float x=abs(q.x);vec3 mn=vec3(0.,0.,1.);vec3 mc_=px<.8?mtl(p,vec2(0.),0.,3.4,px,.0042,mn):vec3(1.);
 float m=0.;if(W>6.&&px<2.5){float ln=abs(fract((x-1.8)/3.7)-.5);float da=step(.5,fract(q.y/12.));m=smoothstep(.46,.49,ln)*da*step(x,W-3.)*.55;m=max(m,smoothstep(.35,.15,abs(x-(W-1.6)))*.8);
  if(k.x>.5&&k.x<1.5)m=mix(m,.0,step(x,1.8));m*=smoothstep(2.5,.6,px);}
 if(k.x>1.5&&px<6.){m=max(m,step(x,1.2)*step(.45,fract(q.y/60.))*.9);}
 c=mix(c,vec3(.75),m);if(k.x>.5&&k.x<1.5&&x<1.8)c=vec3(.30,.27,.22);if(px<.1&&k.x<1.5){float f=smoothstep(.1,.01,px);c*=1.+f*(ns(p*3.)-.5)*.22;
   float lw=W<7.?W*.5:3.7,lx=abs(fract((x+(W<7.?0.:.1))/lw)-.5)*lw;c*=1.-f*.13*smoothstep(.34,.10,abs(lx-.78))*(.6+.6*ns(vec2(q.y*.25,x)));c*=1.-f*.10*smoothstep(.35,.0,lx)*ns(vec2(q.y*.6,3.));
   vec2 pg=vec2(floor(q.y/23.),floor((q.x+W)/lw));float ph=h2(pg+floor(k.w)*.37);vec2 pf=vec2(fract(q.y/23.)*23.-6.-9.*h1(ph*77.),fract((q.x+W)/lw)*lw-lw*.5);if(ph<.30){vec2 h=vec2(1.2+2.6*fract(ph*91.),.55+.6*fract(ph*37.));vec2 e=abs(pf)-h;float b=max(e.x,e.y);float ins=smoothstep(.02,-.02,b);c=mix(c,c*(ph<.15?.72:1.22),ins*f);c*=1.-f*.45*smoothstep(.05,.0,abs(b))*smoothstep(.03,.004,px);}
   else if(ph>.86){float rr=length(pf);float ring=smoothstep(.33,.31,rr);vec3 mc=vec3(.085,.080,.075)*(1.+.8*step(.5,fract(pf.x*9.))*step(.5,fract(pf.y*9.)));c=mix(c,mc,ring*f);c*=1.-f*.6*smoothstep(.035,.0,abs(rr-.33));}
   float cr=abs(ns(p*.55+ns(p*1.7)*.8)-.5);float cw=smoothstep(.45,.62,ns(p*.11+9.));c*=1.-f*.55*cw*smoothstep(.012,.0,cr)*smoothstep(.035,.004,px);c*=1.-f*.28*smoothstep(.55,.0,W-x)*step(x,W);}
  if(px<.1){float f=smoothstep(.1,.01,px);if(W<14.){c=mix(c,vec3(.36,.33,.29)*(1.+.2*(ns(p*30.)-.5)),smoothstep(W-.9,W-.82,x)*f);c=mix(c,vec3(.6),smoothstep(.09,.05,x)*step(.5,fract(q.y/6.))*f*.8);}}
 c*=mix(vec3(1.),mc_,1.-.45*m);if(uSolid>.5)c=c*.9+.012;else{float sh=shad(w,vec3(0,0,1));vec3 v=-normalize(w);float mb=smoothstep(.03,.003,px);vec3 nn=mn;c*=irr(uAmb,vec3(0,0,1),w)+uSunC*max(dot(nn,uSun),0.)*sh;float F=pow(1.-max(v.z,.0),5.);vec3 r=reflect(-v,vec3(0,0,1));c=mix(c,envL(normalize(r+vec3(0,0,.06)),4.6),(.015+.42*F)*(1.-uWet));c+=uSunC*sh*ggx(nn,v,uSun,.52,.04)*(1.-.5*m);
  float lamp=W>7.?.62:.24;float pool=mix(.35+.9*pow(.5+.5*cos(q.y*.157),3.),.7,smoothstep(3.,14.,px));c+=uNight*mix(vec3(1.,.66,.36)*lamp*.17,vec3(1.,.50,.16)*lamp,smoothstep(.02,2.5,px))*pool;}
 if(uWet>.01&&px<6.)c=wetG(c,w,p,px,1.,1.2,W<9.?16.:45.);float hot=1.-smoothstep(k.z+.012,k.z+.03,uT);c=mix(c,ORG,hot*.85);aa*=smoothstep(W,W-max(px,.3),x)*.0+1.;o=vec4(fin(c,w),aa*(W<7.?mix(1.,.85,smoothstep(.3,2.5,px)):1.));}`],
fac:FACS,
build:[COMMON+CITY+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec2 p;layout(location=3)in float h;layout(location=4)in vec2 s;layout(location=5)in float r;layout(location=6)in vec3 toe;
out vec3 w,N;out vec4 L;uniform vec4 uHide;flat out vec2 F2;flat out vec4 I;flat out vec3 J;void main(){float o=toe.y/255.;float g=smoothstep(o,o+.03,uT);float a=r/256.*3.14159265;float c=cos(a),sn=sin(a);vec2 l=v.xy*s;float H=h*.1;float z=v.z*H*g*(1.+.12*sin(g*3.1416));
 w=vec3((p-.5)*uS+vec2(l.x*c-l.y*sn,l.x*sn+l.y*c),z)-uEye;N=vec3(n.x*c-n.y*sn,n.x*sn+n.y*c,n.z);L=vec4(l,v.z*H,abs(n.x)>abs(n.y)?l.y+s.y*.5:l.x+s.x*.5);F2=abs(n.x)>abs(n.y)?vec2(s.y,n.x>0.?0.:1.):vec2(s.x,n.y>0.?2.:3.);I=vec4(toe.x,toe.z/255.,H,1.-smoothstep(o+.026,o+.045,uT));J=vec3(s*.5,p.x*913.+p.y*377.);
 vec2 hc=(p-.5)*uS-uHide.xy;gl_Position=dot(hc,hc)>uHide.z?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+WALLF+`in vec3 w,N;in vec4 L;flat in vec2 F2;flat in vec4 I;flat in vec3 J;uniform float uCyl,uPR;out vec4 o;
float bx(vec2 p,vec2 c,vec2 h,float a){vec2 e=h-abs(p-c);return smoothstep(-a,a,min(e.x,e.y));}
void main(){vec3 n=normalize(N),rd=normalize(w);float d=length(w),nv=max(abs(dot(n,rd)),.04),px=d*uPix/max(nv,.18);int t=int(I.x+.5);float e=I.y,e2=fract(e*7.31+J.z),e3=fract(e*23.7+J.z*3.1);
 int by=int(I.y*255.+.5);float s1=float((by*73+41)&255);float Wf=uCyl>.5?3.14159265*(J.x+J.y):F2.x,u=uCyl>.5?(atan(L.y/J.y,L.x/J.x)/6.2831853+.5)*Wf:L.w,z=L.z;bool top=n.z>.5;vec3 c,em=vec3(0.);float gls=0.,sv=1.,rgh=.6;vec3 nw=n;
 if(top){c=t==0?(e2<.22?vec3(.42,.20,.12):mix(vec3(.55,.45,.35),vec3(.70,.62,.52),e)):t==5?mix(vec3(.5,.52,.53),vec3(.72,.69,.64),e):mix(vec3(.36,.34,.32),vec3(.56,.52,.47),e);
  vec2 ed=J.xy-abs(L.xy);float b=uCyl>.5?1.:min(ed.x,ed.y);c*=mix(1.,b<.9?1.3:.92,smoothstep(2.5,.6,px));if(px<1.)c*=.88+.24*ns(L.xy*.7+e*40.);
  if(t!=0&&t!=5&&b>3.&&px<2.){vec2 g=floor(L.xy/4.5);float a=step(.72,h2(g+e*90.));vec2 f=abs(fract(L.xy/4.5)-.5);c*=1.-.45*a*step(max(f.x,f.y),.33)*smoothstep(2.,.5,px);}
  if(t==5&&px<3.)c*=.95+.05*step(.5,fract(L.x*.12));}
 else{bool G=t==2||t==3||t==7;float fh=t==0?3.3:3.7,fw=t==0?4.2:G?(s1<128.?1.55:2.4):t==4?3.0:3.2+1.2*s1/255.;fw=Wf/max(1.,floor(Wf/fw+.5));fh=I.z/max(1.,floor(I.z/fh+.5));int sy=uCyl>.5?0:fsty(t,by,I.z,J.xy);
  vec3 T1=normalize(cross(vec3(0,0,1),n));float sg=sign(dot(dFdx(w),T1)*dFdx(u)+dot(dFdy(w),T1)*dFdy(u)+1e-9);vec2 rt=vec2(dot(rd,T1)*sg,rd.z)/nv;vec2 st=vec2(dot(uSun,T1)*sg,uSun.z)/max(dot(n,uSun),.08);
  bool shp=(t==1||t==4||t==6||(G&&I.z>60.))&&z<fh&&I.z>8.&&px<.5;
  vec2 id=floor(vec2(u/fw,z/fh)),f=vec2(fract(u/fw)*fw,fract(z/fh)*fh);float aa=clamp(px*.7,.004,.6),dt=smoothstep(fh*.55,fh*.12,px),near=smoothstep(.30,.05,px);id.x+=F2.y*57.;float rn=h2(id+floor(e*255.)*3.+J.z);
  vec3 wall,glz=vec3(.018,.024,.028);
  wall=wcol(t,e,J.z);
  vec3 tint=t==2?mix(vec3(.46,.60,.66),vec3(.62,.72,.74),e2):t==3?mix(vec3(.34,.42,.48),vec3(.44,.50,.54),e2):t==7?mix(vec3(.72,.55,.36),vec3(.55,.50,.44),e2):vec3(.80,.86,.86);
  // intonaco: colature, macchie, giunti
  if(t!=5&&t!=8&&!G&&px<.6){float k=smoothstep(.6,.06,px);float sr=ns(vec2(u*2.3+e*40.,z*.13))*ns(vec2(u*7.,z*.30+5.));wall*=1.-k*.17*smoothstep(.28,.60,sr);wall*=1.-k*.20*smoothstep(1.3,.0,z)*(.5+.6*ns(vec2(u*1.6,z*2.)));wall*=1.+k*.10*(ns(vec2(u*.35,z*.35))-.5);if(px<.4){vec3 mn;vec3 mk=mtl(vec2(u,z),vec2(floor(e*37.)*.31),e3<.5?4.:2.,e3<.5?4.2:1.8,px,e3<.5?.010:.0025,mn);wall*=mix(vec3(1.),mk,smoothstep(.4,.15,px)*.85);nw=normalize(n+T1*sg*mn.x+vec3(0,0,1)*mn.y);}}
  // finestre: centro e mezza misura in metri, incasso reale
  vec2 wc=vec2(fw*.5,fh*.54),wh=vec2(fw*.27,fh*.26);float dp=.20,ok=1.,mu=1.,door=0.,stone=0.;float bay=h2(vec2(id.x*3.7+floor(e*91.),J.z));
  if(t==8)ok=0.;else if(t==5){ok=step(z,5.)*step(fw*.82,f.x);wc=vec2(fw*.91,fh*.5);wh=vec2(fw*.09,fh*.5);}
  else if(t==4){wc=vec2(fw*.5,fh*.66);wh=vec2(fw*.485,fh*.27);dp=.14;}
  else if(t==1&&e3>.62){wh=vec2(fw*.36,fh*.24);}else if(t==6){wh=vec2(fw*.17,fh*.33);wc.y=fh*.52;}
  else if(t==1&&bay<.30&&id.y>.5){wc=vec2(fw*.5,fh*.45);wh=vec2(fw*.33,fh*.40);door=1.;}
  bool bal=(sy==1||sy==2)&&id.y>.5;if(bal){wc=vec2(fw*.5,fh*.44);wh=vec2(fw*.47,fh*.42);door=0.;dp=.10;}
  if(sy==4){float nb=floor(Wf/fw+.5),pe=nb>7.?3.:2.,of=float((int(s1)>>int(F2.y))&1);float b1=mod(floor(u/fw)-of,pe);if(floor(u/fw)>=of&&b1<.5&&nb>1.5&&id.y>.5){wc=vec2(fw*.5,fh*.41);wh=vec2(min(fw*.34,1.35),fh*.39);door=0.;bal=true;}else if(door>.5){door=0.;wc=vec2(fw*.5,fh*.54);wh=vec2(fw*.27,fh*.26);}}
  else if(sy>0&&door>.5){door=0.;wc=vec2(fw*.5,fh*.54);wh=vec2(fw*.27,fh*.26);}
  if(t==0){float col=h1(id.x*1.7+e*33.);stone=step(.70,col);if(id.y<.5&&col<.45){wc=vec2(fw*.5,fh*.46);wh=vec2(fw*.44,fh*.44);mu=2.;dp=.25;}else if(col>.45&&col<.70&&id.y>.5){wc=vec2(fw*.5,fh*.43);wh=vec2(fw*.30,fh*.38);door=1.;}else if(stone>.5){ok=step(bay,.55);wh=vec2(fw*.10,fh*.38);wc.y=fh*.5;}
   vec2 g=vec2(u*1.1+floor(z*3.2)*.37,z*3.2);float jn=step(.94,fract(g.x))+step(.90,fract(g.y));vec3 sc=mix(vec3(.36,.29,.22),vec3(.52,.44,.35),h2(floor(g)+7.))*(1.-.45*min(jn,1.));wall=mix(wall,mix(vec3(.45,.37,.29),sc,near),stone);}
  if(shp){ok=1.;float su=Wf/max(1.,floor(Wf/5.+.5));id=vec2(floor(u/su)+F2.y*57.,0.);f=vec2(fract(u/su)*su,z);wc=vec2(su*.5,1.52);wh=vec2(su*.485,1.36);dp=.30;}
  float win=0.,rev=0.,fr=0.;vec2 p2=f;float av=t==8||t==5?0.:G?.90:t==4?.52:t==6?.22:.27;
  if(!top&&ok>.5){if(G&&!shp){// facciata continua: montanti, traversi, fascia del solaio
     float sp=smoothstep(-aa,aa,f.y-fh*.26);float mv=min(f.x,fw-f.x),mh=min(f.y,min(fh-f.y,abs(f.y-fh*.26)));float m1=max(1.-smoothstep(.035-aa*.3,.035+aa,mv),1.-smoothstep(.03-aa*.3,.03+aa,mh));m1*=smoothstep(1.1,.1,px);win=1.-m1;fr=m1;tint*=mix(.62,1.,mix(.85,sp,dt));rev=0.;}
    else{float o=bx(f,wc,wh,aa);float k=smoothstep(.55,.12,px);p2=f+rt*dp*k*o;float i2=bx(p2,wc,wh,aa);win=o*i2;rev=o*(1.-i2);
     vec2 sh=p2+st*dp*k;if(dot(n,uSun)>0.)sv=mix(1.,bx(sh,wc,wh,.02+aa),win*k);
     if(rev>.01){vec2 q=(p2-wc)/wh;float hor=step(abs(q.x),abs(q.y));float tp=step(0.,q.y)*hor;wall=mix(wall,wall*mix(.82,mix(1.05,.42,tp),hor),rev);}
     float ew=min(wh.x-abs(p2.x-wc.x),wh.y-abs(p2.y-wc.y));float fw2=shp?.05:.06;float fm=1.-smoothstep(fw2,fw2+aa,ew);float mm=1.-smoothstep(.028,.028+aa,abs(p2.x-wc.x)*(mu>1.5?1.:1.));if(mu>1.5)mm=1.-smoothstep(.028,.028+aa,abs(abs(p2.x-wc.x)-wh.x*.36));if(t==6||stone>.5)mm=0.;if(shp)mm=1.-smoothstep(.02,.02+aa,abs(p2.x-wc.x+.9));fr=max(fm,mm)*win*smoothstep(.5,.08,px);win*=1.-fr;
     // davanzale e ombra sotto
     if(!shp&&door<.5&&t!=4){float sl=bx(f,vec2(wc.x,wc.y-wh.y-.06),vec2(wh.x+.12,.06),aa);wall=mix(wall,wall*1.22+.03,sl*k);wall*=1.-.35*k*bx(f,vec2(wc.x,wc.y-wh.y-.20),vec2(wh.x+.10,.09),.06+aa)*(1.-sl);}
     if(door>.5){float rl=bx(f,vec2(wc.x,wc.y-wh.y+.52),vec2(wh.x+.10,.50),aa);float br=smoothstep(.40,.46,abs(fract(f.x/.11)-.5));float hr=smoothstep(.04,.02,abs(f.y-(wc.y-wh.y+1.0)));float g=rl*k*max(mix(.35,br,smoothstep(.04,.008,px)),hr)*step(1.,id.y+.5);wall=mix(wall,vec3(.06),g);win*=1.-g;fr*=1.-g;}}}
  wall=mix(wall,shp?vec3(.055,.052,.05):G?wall:(e3<.5?vec3(.10,.10,.10):vec3(.62,.60,.56)),fr);
  if(shp){float bd=smoothstep(2.90,2.94,z)*smoothstep(3.62,3.56,z);float hs=h2(vec2(floor(u/20.),e*77.));vec3 bc=hs<.30?vec3(.050,.048,.046):hs<.48?vec3(.46,.44,.40):hs<.62?vec3(.035,.060,.050):hs<.76?vec3(.035,.045,.070):hs<.90?vec3(.24,.16,.095):vec3(.17,.045,.035);wall=mix(wall,bc,bd*(1.-win));wall*=1.-.5*smoothstep(.10,.0,abs(z-2.90))*(1.-win);float dl=exp(-pow((fract(u/2.5)-.5)*5.5,2.))*exp(-(2.9-z)*1.4)*step(z,2.9);em+=wall*(1.-win)*uNight*vec3(1.,.72,.42)*(dl*2.2+bd*.5);}
  else if(!G){float fl=smoothstep(.12,.0,abs(f.y-.02))*near;wall*=1.-.13*fl;wall=mix(wall,wall*.78,step(z,I.z)*step(I.z-.45,z));}
  // stanze dietro i vetri
  float room=0.;vec3 rc=vec3(0.);if(win>.01&&px<.20&&t!=8&&t!=5){room=smoothstep(.20,.09,px);float bw=shp?Wf/max(1.,floor(Wf/5.+.5)):fw*(G?3.:1.),bd=shp?6.:3.8;float uu=u+rt.x*dp*(G?0.:1.);vec3 ro=vec3(fract(uu/bw)*bw,clamp(f.y+(G?0.:rt.y*dp),.01,fh-.01),0.),r3=vec3(rt.x*nv,rd.z,nv);r3.x=abs(r3.x)<2e-4?2e-4:r3.x;r3.y=abs(r3.y)<2e-4?2e-4:r3.y;vec3 b=(mix(vec3(0.),vec3(bw,fh,bd),step(0.,r3))-ro)/r3;float t3=min(b.x,min(b.y,b.z));vec3 h=ro+r3*t3;vec2 rid=vec2(floor(uu/bw),id.y);float k1=h2(rid+e*50.),k2=h2(rid+e*50.+9.);vec3 wc3=mix(vec3(.62,.58,.52),k1<.33?vec3(.44,.46,.46):k1<.66?vec3(.54,.44,.36):vec3(.64,.62,.58),.7);
    rc=t3==b.y?(r3.y>0.?vec3(.72,.70,.67):mix(vec3(.26,.18,.12),vec3(.40,.37,.33),step(.5,k2))):t3==b.z?wc3:wc3*.80;if(t3==b.z&&!shp){vec2 pq=h.xy-vec2(bw*(.3+.4*k2),fh*.58);if(max(abs(pq.x)/.42,abs(pq.y)/.30)<1.)rc=mix(vec3(.12,.16,.18),vec3(.44,.30,.18),step(0.,pq.x+pq.y*.6));}
    if(t3==b.y&&r3.y>0.){vec2 sp=vec2(fract(h.x/1.25)-.5,fract(h.z/1.5)-.5)*vec2(1.25,1.5);if(length(sp)<.075)rc=vec3(shp?9.:4.)*vec3(1.,.88,.72);}
    if(shp){// scaffali bassi, manichini, banco: colori veri, sobri
      for(int i=0;i<2;i++){float zf=i==0?4.6:1.15;vec3 q=ro+r3*(zf/r3.z);if(q.x<0.||q.x>bw||q.y<0.||q.y>fh)continue;if(i==0){if(q.y<2.35&&abs(q.x-2.5)<2.2){float sy=q.y/.42;float fy=fract(sy);vec2 g=vec2(floor(q.x/.17+floor(sy)*.4),floor(sy));float gk=h2(g+rid*7.),gx=abs(fract(q.x/.17+floor(sy)*.4)-.5);rc=vec3(.30,.27,.24)*.6;if(fy<.10)rc=vec3(.42,.33,.24);else if(fy<.40+.45*gk&&gx<.42&&gk>.12){float g2=h2(g*1.7+rid*3.);rc=g2<.40?vec3(.62,.58,.52):g2<.62?vec3(.10,.10,.11):g2<.74?vec3(.36,.27,.19):g2<.82?vec3(.17,.21,.17):g2<.90?vec3(.15,.19,.26):g2<.95?vec3(.42,.13,.09):vec3(.55,.42,.18);rc*=.8+.35*gx;}}}
       else{float m=h1(rid.x*3.1+e*9.);for(int j=0;j<2;j++){float cx=bw*(j==0?.24:.76)+.3*(h1(rid.x+float(j)*7.)-.5);float hh=h1(rid.x*5.+float(j)*3.+e);vec2 y=vec2(q.x-cx,q.y-.22);if(m<.55){// manichino
          float b0=1.-smoothstep(.0,.012,length(y-vec2(0.,1.62))-.095);float wd=y.y>1.42?.07:y.y>.95?mix(.13,.20,(y.y-.95)/.47):y.y>.78?.15:.16-(.78-y.y)*.07;float bd2=(1.-smoothstep(.0,.012,abs(y.x)-wd))*step(.0,y.y)*step(y.y,1.52);if(b0>.5)rc=vec3(.70,.67,.62);else if(bd2>.5)rc=(y.y>.82?mix(vec3(.62,.58,.50),vec3(.09,.10,.13),step(.5,hh)):mix(vec3(.13,.14,.18),vec3(.42,.36,.28),step(.4,fract(hh*7.))))*(.72+.5*sqrt(max(0.,1.-pow(y.x/wd,2.))));if(q.y<.22&&abs(y.x)<.42)rc=vec3(.52,.50,.47);}
         else{if(abs(y.x)<.55&&q.y<.80&&q.y>.74)rc=vec3(.42,.31,.20);else if(abs(y.x)<.50&&q.y<.74&&(abs(y.x)>.46))rc=vec3(.10);else if(q.y>.80&&q.y<.80+.12+.22*hh&&abs(fract(y.x*5.)-.5)<.32&&abs(y.x)<.45)rc=mix(vec3(.62,.60,.56),vec3(.16,.17,.18),step(.5,h1(floor(y.x*5.)+hh*9.)));}}}}}
    else{float zf=bd*.62;vec3 fq=ro+r3*(zf/r3.z);if(fq.x>0.&&fq.x<bw&&fq.y>0.&&fq.y<fh){if(fq.y<.85&&abs(fq.x-bw*.5)<bw*(.18+.18*k1))rc=mix(vec3(.14,.15,.155),vec3(.36,.27,.19),k2);else if(k2>.72&&length(fq.xy-vec2(bw*.78,1.5))<.20)rc=vec3(1.2,.85,.5);}}
    float ld=length(h-vec3(bw*.5,fh,bd*.45));float on2=step(shp?.05:.58,k2);vec3 li=uAmb*(.80-.13*h.z)*.50+uSunC*max(uSun.z,0.)*.035+vec3(1.,.78,.54)*(on2*uNight*(1.15/(1.+ld*ld*.22))+(shp?.26:.0));rc*=li;
    if(!shp){float cx=abs(fract(uu/bw)-.5)*2.,cu=step(k1*.55+.42,cx)*step(.25,k2);vec3 cc=mix(vec3(.66,.64,.59),vec3(.40,.37,.34),k1)*(.70+.30*sin(uu*46.));rc=mix(rc,cc*(uAmb*.50+uSunC*max(dot(n,uSun),0.)*sv*.22+vec3(1.,.74,.46)*uNight*on2*.36),cu*.94);if(k1>.62){float bl=fh*(1.-fract(k1*13.)*.55);if(f.y>bl)rc=mix(rc,vec3(.58,.56,.52)*(uAmb*.5+vec3(1.,.74,.46)*uNight*on2*.3)*(.85+.15*sin(f.y*90.)),.9);}}}
  // ombre e luce dei pezzi in rilievo; oltre il raggio in cui esistono restano dipinti
  float pk=uPR<1.?1.:smoothstep(uPR*.80,uPR*.97,length(w.xy)),sun=step(.02,dot(n,uSun));
  if(sy>0&&!shp){float ff=f.y,sl=0.,ao=1.;float a2=.05+aa;
   if(sy==1||sy==2||sy==3||sy==8){float D=sy==1?1.55:sy==2?1.45:sy==3?.62:.46,th=sy<3?.24:.10,y=ff+D*st.y,g=sy<3?1.:0.;float on=step(g*(I.z>60.?1.5:.5),id.y);sl=smoothstep(-a2,a2,y-(fh-th));if(sy==2)sl=max(sl,smoothstep(-a2,a2,1.05-y));if(sy==1)sl=max(sl,.30*smoothstep(-a2,a2,1.05-y));sl*=on;ao=1.-on*(sy<3?.42:.20)*smoothstep(fh-D*1.25,fh-.1,ff);
    if(pk>.01){float b=smoothstep(-aa,aa,ff-(fh-th))+smoothstep(-aa,aa,(sy<3?1.04:.02)-ff);b=min(b,1.)*on*pk;vec3 pc=sy==3||(sy==8&&(int(s1)&16)==0)?vec3(.22):mix(wall,vec3(.72,.70,.66),.5);float keep=sy==1?mix(1.,.45,step(ff,1.04)):1.;wall=mix(wall,pc,b*keep);win*=1.-b*keep;av*=1.-(sy==2?.38:sy==1?.25:.08)*pk*on;}}
   else if(sy==5||sy==7){float D=sy==5?.36:.42,hw=sy==5?.27:.065;float x=f.x+D*st.x;sl=max(smoothstep(-aa,aa,x-(fw-hw)),smoothstep(-aa,aa,hw-x));if(pk>.01){float b=max(smoothstep(-aa,aa,f.x-(fw-hw)),smoothstep(-aa,aa,hw-f.x))*pk;wall=mix(wall,sy==7?vec3(.22):mix(vec3(.70,.68,.64),wall,.45),b);win*=1.-b;}ao=1.-.18*smoothstep(.5,.0,min(f.x,fw-f.x));}
   else if(sy==6){float y=f.y+.42*st.y;sl=smoothstep(-a2,a2,y-fh*.84)*step(f.y,fh*.84)*bx(f,vec2(fw*.5,fh*.5),vec2(fw*.36,fh),a2);}
   else if(sy==4&&bal){float y=f.y+1.3*st.y;sl=max(smoothstep(-a2,a2,y-(fh-.13)),.45*smoothstep(-a2,a2,1.05-y));ao=1.-.35*smoothstep(fh*.5,fh,f.y);if(pk>.01){float b=bx(f,vec2(fw*.5,.45),vec2(fw*.40,.55),aa)*pk*.55;wall=mix(wall,vec3(.30),b);win*=1.-b;}}
   sv*=mix(1.,1.-sl,sun);wall*=ao;}
  float W=mix(av,win,dt);if(t!=0&&I.z>60.&&!shp){float rib=step(.5,e2)*step(fract(u/18.+.5),.10);W*=1.-rib*.85;}
  // riflesso: ogni pannello ha la sua piccola curvatura
  vec2 pf=G?vec2(f.x/fw-.5,f.y/fh-.5):(p2-wc)/wh*.5;vec3 wb=(vec3(h2(id+9.),h2(id+5.),h2(id+1.))-.5)*(G?.022:.012)*dt;wb+=(T1*sg*pf.x+vec3(0,0,1)*pf.y)*(G?.030:.014)*dt;
  vec3 gn=normalize(n+wb);vec3 r=reflect(rd,gn);r.z+=max(r.z,0.)*0.+clamp((z-6.)/160.,0.,.35);r=normalize(r);float F0=G?(t==7?.26:t==3?.20:.30):.07;float F=F0+(1.-F0)*pow(1.-abs(dot(rd,gn)),5.);vec3 rf=envL(r,.3+1.6*smoothstep(.1,2.,px))*mix(tint,vec3(1.),F*F);float sp=pow(max(dot(r,uSun),0.),900.)*40.*smoothstep(.9,.1,px)+pow(max(dot(r,uSun),0.),70.)*.7;
  vec3 gz=glz*tint*(uAmb*1.2+uSunC*max(dot(n,uSun),0.)*.4)*(1.-F)+rf*F+uSunC*uHalo*sp*F*2.;vec3 gr=rc*(1.-F)*(G?tint*.62:tint*.92)+rf*F+uSunC*uHalo*sp*F*2.;gz=mix(gz,gr,room);
  wall*=1.-.20*uWet*(1.-.6*smoothstep(0.,5.,z)*0.);c=wall*(1.-W);em+=gz*W;gls=W;
  if(uNight>0.&&!shp){float fl=h2(vec2(id.y,e*31.)),thr=t==4?mix(.55,.92,step(.35,fl)):G?mix(.60,.94,step(.30,fl)):.72;float on=smoothstep(thr,thr+.02,rn);float br=fract(rn*31.7+fl);br=.10+.75*br*br*br;float lit=mix(av*.055,win*on*br,dt)*(1.-room);vec3 lc=mix(vec3(1.,.66,.34),vec3(.86,.90,1.),step(t==0?.92:.72,fract(rn*17.)));float gx=G?1.:.75+.25*smoothstep(-.5,.5,pf.y);em+=uNight*uNight*lc*lit*gx*(t==0?.6:.95);
   if(I.z>150.&&t!=8){float cr=smoothstep(I.z-7.,I.z-4.,z);em+=uNight*cr*(e<.33?vec3(.3,.6,.9):e<.66?vec3(1.,.72,.4):vec3(.9,.9,1.))*.32*step(.55,e2);}}
  c*=mix(.62,1.,smoothstep(0.,min(I.z*.6,30.),z));}
 vec3 col;if(uSolid>.5){col=c;}
 else{float s=shad(w,n)*sv;float nl=max(dot(nw,uSun),0.);col=c*(irr(uAmb*(.72+.28*n.z)+(uAmb*.5+uSunC*max(uSun.z,0.)*.30)*vec3(.95,.78,.58)*.36*max(-n.z+.6,0.)*smoothstep(60.,0.,z),n,w)+uSunC*nl*s)+em;}
 col=mix(col,ORG,I.w*.8);o=vec4(fin(col,w),1.);}`],
mon:[COMMON+CITY+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 m;uniform mat4 uM;out vec3 w,N,P;out vec2 uv;flat out vec2 K;out float H;
void main(){vec4 q=uM*vec4(v,1.);w=q.xyz-uEye;P=v;N=mat3(uM)*n;K=vec2(m.x,m.y);float g=smoothstep(m.y,m.y+.075,uT);H=m.z*g*1.02-v.z;uv=vec2(m.w,v.z);gl_Position=g>0.?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+`in vec3 w,N,P;in vec2 uv;flat in vec2 K;in float H;out vec4 o;void main(){if(H<0.)discard;vec3 n=normalize(N),rd=normalize(w);if(dot(n,rd)>0.)n=-n;float px=length(w)*uPix/max(abs(dot(n,rd)),.2);int t=int(K.x+.5);vec3 c=vec3(.75),em=vec3(0.);float rf=.08;float z=uv.y,u=uv.x;
 float dt=smoothstep(3.,.7,px),fv=fract(z/3.8),fu=fract(u/1.6);bool top=n.z>.7;float rn=h2(floor(vec2(u/3.2,z/3.8)));float lit=0.;vec3 lc=vec3(1.,.8,.55);
 if(t==1){c=mix(vec3(.30,.38,.44),vec3(.62,.67,.70),mix(.42,max(step(fv,.2),step(fu,.24)),dt))*.72;{float r2=h2(floor(vec2(u/1.6,z/3.8))+7.);lit=mix(.10,step(.70,r2)*(.08+.55*pow(fract(r2*37.),3.)),dt)*1.;}rf=.5;lit*=(.75+.6*smoothstep(120.,0.,abs(mod(z+uTime*60.,828.)-414.)));float mb=step(fract(z/118.),.045);c=mix(c,vec3(.15,.18,.2),mb*.8);if(top)c=vec3(.5,.52,.53);}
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
 else{float s=shad(w,n);vec3 r=reflect(rd,n);float F=rf+(1.-rf)*.6*pow(1.-abs(dot(rd,n)),4.)*step(.05,rf);col=c*(irr(uAmb*(.78+.22*n.z),n,w)+uSunC*max(dot(n,uSun),0.)*s)*(1.-F*.7)+env(r)*F*mix(.7,1.,s)+uSunC*uHalo*pow(max(dot(r,uSun),0.),50.)*rf*2.5*s;col+=uNight*lc*lit*.85;}
 float hot=1.-smoothstep(K.y+.07,K.y+.095,uT);col=mix(col,ORG,hot*(H<14.?.95:.45));o=vec4(fin(col,w),1.);}`],
tree:[COMMON+CITY+`layout(location=0)in vec4 v;layout(location=1)in vec2 p;layout(location=2)in vec4 i;out vec3 w;out vec3 c;out vec3 N;void main(){float g=smoothstep(i.z/255.,i.z/255.+.03,uT);float kd=step(.5,i.y);float a=i.w*.0246,s=i.x*.1*g;
 float part=v.w;bool ok=kd>.5?part>1.5:part<1.5;if(length(vec3((p-.5)*uS,0.)-uEye)<105.)ok=false;float cs=cos(a),sn=sin(a);vec3 q=v.xyz*s;q=vec3(q.x*cs-q.y*sn,q.x*sn+q.y*cs,q.z);q.xy+=sin(uTime*.9+i.w)*q.z*.012;w=vec3((p-.5)*uS,0.)+q-uEye;
 N=normalize(vec3(q.xy,q.z-s*.45)+vec3(0,0,.01));float e=i.w/255.;c=(part<.5||(part>1.5&&part<2.5))?vec3(.24,.17,.10):kd>.5?mix(vec3(.070,.125,.035),vec3(.12,.18,.055),e):mix(vec3(.05,.12,.035),vec3(.10,.19,.055),e);c*=.75+.5*v.z;gl_Position=ok&&g>0.?uVP*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
COMMON+CITY+SHADOW+`in vec3 w,c,N;out vec4 o;void main(){vec3 n=normalize(N);vec3 q=w+uEye;float px=length(w)*uPix;float f1=n3(q*1.1),f2=n3(q*3.1);float lf=mix(1.,.35+.9*f1+.5*f2*smoothstep(.9,.1,px),smoothstep(2.5,.3,px));n=normalize(n+(vec3(f1,n3(q*1.1+7.),f2)-.5)*1.3*smoothstep(2.5,.3,px));vec3 k=uSolid>.5?c*(.8+.6*max(dot(n,normalize(vec3(-.45,-.62,.64))),0.)):c*lf*vec3(.86,.80,.86)*(uAmb*1.1+uSunC*(.16+.84*max(dot(n,uSun),0.))*shad(w,vec3(0,0,1)))+uNight*vec3(.12,.07,.02)*c*3.;o=vec4(fin(k,w),1.);}`],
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
