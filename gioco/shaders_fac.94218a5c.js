// Pezzi in rilievo delle facciate
const CITY=`#define uT 1.
#define uSolid 0.
#define uMist 0.
#define ORG vec3(1.,.36,.05)
`;
const WALLF=`// colore del muro: lo stesso per edificio e pezzi in rilievo
vec3 wcol(int t,float e,float j){float e2=fract(e*7.31+j);bool G=t==2||t==3||t==7;int k=int(e2*11.99);vec3 pst=k<2?vec3(.68,.66,.61):k==2?vec3(.63,.57,.47):k==3?vec3(.62,.51,.37):k==4?vec3(.52,.47,.38):k==5?vec3(.36,.45,.49):k==6?vec3(.40,.44,.34):k==7?vec3(.60,.41,.29):k==8?vec3(.64,.54,.32):k==9?vec3(.27,.32,.36):k==10?vec3(.50,.33,.27):vec3(.25,.26,.255);vec3 w=t==4?mix(vec3(.50,.49,.46),vec3(.62,.59,.53),e2):t==1||t==0?pst:t==9?mix(vec3(.72,.70,.66),vec3(.55,.52,.48),e2):t==5?mix(vec3(.6,.58,.54),vec3(.45,.5,.54),e2):t==8?mix(vec3(.40,.41,.42),pst,.75):G?mix(vec3(.16,.17,.18),vec3(.46,.47,.47),e2):mix(vec3(.50,.43,.36),vec3(.63,.58,.51),e2);if(!G)w*=mix(t==0||t==1||t==9?vec3(.86,.84,.81):vec3(.70,.66,.61),vec3(1.),fract(e*5.7+j*1.3));return w;}
bool matt(int t,int by,float h){return(t==1||t==4||t==6)&&h>7.&&((by*113+29)&255)<110;}
int fsty(int t,int by,float h,vec2 hs){if(h<7.||min(hs.x,hs.y)<3.5||matt(t,by,h))return 0;int s=(by*151+7)&255;return t==4?(s<120?1:s<190?2:3):t==1?(s<150?4:s<205?5:6):t==6?(s<110?5:s<200?4:6):(t==2||t==3||t==7)?(s<90?7:s<150?8:s<200?9:10):0;}
`;
const FACS=[COMMON+CITY+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 a;layout(location=3)in vec4 b;layout(location=4)in vec4 c;uniform vec4 uAn;
out vec3 w,N,P;flat out vec3 S;flat out vec4 I;flat out vec3 A;void main(){float cs=cos(a.w),sn=sin(a.w);vec2 l=v.xy*b.xy;vec3 o=vec3(a.xy,a.z)+uAn.xyz;float D=length(o.xy);float k=1.-smoothstep(c.w*.80,c.w*.97,D);
 float z=b.z*(b.z>4.?1.:k)*v.z+(b.z>4.?0.:b.z*.5*(1.-k));if(b.z>4.)l*=mix(.86,1.,k);w=o+vec3(l.x*cs-l.y*sn,l.x*sn+l.y*cs,z);N=vec3(n.x*cs-n.y*sn,n.x*sn+n.y*cs,n.z);P=vec3(l,v.z*b.z);S=b.xyz;I=vec4(b.w,c.xyz);A=n;gl_Position=k<=0.?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`,
COMMON+CITY+SHADOW+WALLF+`in vec3 w,N,P;flat in vec3 S;flat in vec4 I;flat in vec3 A;out vec4 o;
void main(){int m=int(I.x+.5),t=int(I.w+.5);vec3 n=normalize(N),rd=normalize(w);float d=length(w),px=d*uPix/max(abs(dot(n,rd)),.25);bool side=abs(A.z)<.5;float al=1.;vec3 em=vec3(0.);float gl=0.;vec3 tint=vec3(1.);
 float u=abs(A.x)>.5?P.y:P.x,L=abs(A.x)>.5?S.y:S.x,z=P.z;if(m==2||m==5||m==9||m==12||m==14){if(!side)discard;}
 if(!gl_FrontFacing)n=-n;vec3 W=wcol(t,I.z,I.y),c=W;
 if(m==1){c=mix(vec3(.70,.68,.64),W,.45);if(px<.05)c*=.93+.14*ns(P.xy*3.+z*5.);if(side)c*=1.-.16*smoothstep(.05,.0,z)*smoothstep(.06,.01,px);else if(n.z<0.){vec2 g=abs(fract(P.xy/2.6)-.5)*2.6;em=vec3(1.,.74,.44)*uNight*(smoothstep(.09,.05,length(g))*2.2+.10*exp(-dot(g,g)*2.2));}
   float dr=ns(vec2(u*2.7,1.3+I.y));c*=1.-.22*smoothstep(.55,.85,dr)*float(side);}
 else if(m==2){gl=1.;tint=vec3(.72,.84,.84);c=vec3(.05,.07,.075);al=.42;float h=smoothstep(.055,.045,abs(z-S.z+.03));float ps=smoothstep(.030,.022,abs(fract(u/1.5)-.5)*1.5);float f=max(h,ps*smoothstep(.12,.03,px));if(f>.5){gl=0.;c=vec3(.26,.27,.28);al=1.;}}
 else if(m==3){c=mix(vec3(.085,.09,.095),vec3(.42,.42,.41),step(.5,fract(I.z*3.7)));gl=.25;}
 else if(m==4){c=vec3(.56,.57,.56);if(side){float s=abs(fract(z*9.)-.5);c*=mix(.62,mix(.38,.80,smoothstep(.18,.30,s)),smoothstep(.06,.01,px))*step(.05,z);c=mix(c,vec3(.60),smoothstep(L*.5-.10,L*.5-.07,abs(u)));float r=length(vec2(u,z-S.z*.5));if(S.x<1.2&&r<S.z*.36)c=vec3(.10)*(1.+.8*step(.5,fract(r*16.)));}else{vec2 q=P.xy;float r=length(vec2(q.x-clamp(q.x,-S.x*.5+.5,S.x*.5-.5),q.y));c=r<.42?vec3(.13)*(1.+.7*step(.5,fract(atan(q.y,q.x)*1.3+r*2.))):c;}}
 else if(m==5){float bar=smoothstep(.30,.38,abs(fract(u/.115)-.5));float rl=smoothstep(.035,.02,abs(z-S.z+.03))+smoothstep(.03,.015,abs(z-.08));c=vec3(.055,.055,.058);al=max(mix(.42,bar,smoothstep(.05,.012,px)),min(rl,1.));if(al<.05)discard;}
 else if(m==6){float s=fract(u/.42+.25);c=mix(vec3(.30,.19,.11),vec3(.42,.28,.17),ns(vec2(u*4.,z*3.+P.y*8.)));if(!side){float q=fract(P.x/.34);al=q<.42?1.:0.;if(px<.12&&al<.5)discard;if(px>=.12)al=.5;}}
 else if(m==8){float k=ns(vec2(u*17.,z*17.)+I.y)*.6+ns(vec2(u*41.,z*41.))*.4;if(k<.34+.30*smoothstep(S.z*.6,S.z,z))discard;c=mix(vec3(.035,.085,.025),vec3(.13,.23,.07),k);if(z<.22)c=vec3(.40,.26,.17);}
 else if(m==9||m==0){if(px<.6){c*=1.-.16*smoothstep(.35,.7,ns(vec2(u*2.1+I.y,z*.35)));}if(m==0&&!side)c*=.80;if(m==0&&side&&S.z<6.){float lv=step(abs(u),L*.32)*step(.6,z)*step(z,S.z-.5);c=mix(c,vec3(.20)*(1.+.9*step(.5,fract(z*6.))),lv*smoothstep(.12,.03,px)+lv*.7*smoothstep(.03,.12,px));}}
 else if(m==10){c=vec3(.80,.79,.75);if(side)c*=.86+.14*smoothstep(.0,.08,abs(fract(z*3.)-.5));}
 else if(m==11){if(side){float o2=step(abs(u),L*.36)*step(1.1,z)*step(z,S.z-.55);float q=step(.07,abs(fract(u/L*4.3+.5)-.5)*L/4.3-.02);c=mix(c,vec3(.05,.045,.04),o2*q);}}
 else if(m==12){float b=step(.34,fract(z/.62));c=vec3(.33,.34,.35);al=mix(.62,b,smoothstep(.30,.07,px));float pz=smoothstep(.10,.07,abs(fract(u/3.)-.5)*3.);al=max(al,pz);if(al<.05)discard;gl=.2;em=uNight*(fract(I.z*9.1)<.5?vec3(1.,.70,.38):vec3(.55,.75,1.))*.35*step(.45,fract(I.z*5.3));}
 else if(m==13){c=vec3(.62,.62,.61);if(z>S.z-1.)em=vec3(3.5,.12,.08)*uNight*step(.5,fract(uTime*.5+I.z));}
 else if(m==14){c=mix(W,vec3(.72,.70,.66),.5);if(px<.5)c*=1.-.20*smoothstep(.45,.8,ns(vec2(u*3.+I.y,z*.8)));float cp=smoothstep(S.z-.09,S.z-.07,z);c*=1.+.18*cp;}
 else if(m==15){c=z<.42?vec3(.30,.21,.14):vec3(.62,.60,.55);if(side&&z<.40&&abs(u)<L*.36)discard;}
 if((m==0||m==1||m==9||m==11||m==14)&&px<.25){vec3 mn;vec3 mk=mtl(side?vec2(u,z+I.y*3.):P.xy,vec2(floor(I.z*37.)*.31),fract(I.z*23.7)<.5?4.:2.,fract(I.z*23.7)<.5?4.2:1.8,px,.004,mn);c*=mix(vec3(1.),mk,smoothstep(.25,.08,px)*.8);if(side)n=normalize(n+normalize(cross(vec3(0,0,1),n))*mn.x*.7+vec3(0,0,1)*mn.y*.7);}
 float s=shad(w,n),nl=max(dot(n,uSun),0.);vec3 col=c*(irr(uAmb*(.72+.28*n.z)+(uAmb*.5+uSunC*max(uSun.z,0.)*.30)*vec3(.95,.78,.58)*.36*max(-n.z+.6,0.)*smoothstep(60.,0.,w.z+uEye.z),n,w)+uSunC*nl*s+uNight*vec3(1.,.77,.52)*.055*exp(-max(w.z+uEye.z,0.)*.085))+em;
 if(side&&A.z==0.&&(m==0||m==3))col*=mix(.8,1.,smoothstep(0.,.8,w.z+uEye.z));
 if(gl>0.){vec3 r=reflect(rd,n);float F=gl*.10+(1.-gl*.10)*pow(1.-abs(dot(rd,n)),5.)*(gl>.5?1.:.35);vec3 rf=envL(r,gl>.5?.6:3.)*tint;col=col*(1.-F)+rf*F;if(m==2&&al<.9)al=clamp(al+F*.9,0.,1.);}
 o=vec4(fin(col,w),al);}`];
