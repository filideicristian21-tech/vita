// Rilievo di Los Angeles: quote vere, terreno a cerchi attorno all'occhio, strade di collina
const Hill=(()=>{const D=DATA.meta,S=D.S,[N1,M1]=D.h1,[W2_,H2_,M2,X0,Y0]=D.h2;let A1,A2;const T={};
 const dec=async(s,w,h,q)=>{const b=await ungz(s),n=w*h,a=new Float32Array(n),r=new Uint16Array(w);let k=0;for(let j=0;j<h;j++){let c=0;for(let i=0;i<w;i++,k++){c=(c+(b[k]|b[k+n]<<8))&65535;r[i]=(r[i]+c)&65535;a[k]=r[i]/q}}return a};
 T.load=async()=>{A1=await dec(DATA.h[0],N1,N1,8);A2=await dec(DATA.h[1],W2_,H2_,8);DATA.h=null};
 const bl=(A,w,h,i,j)=>{i=i<0?0:i>w-1.001?w-1.001:i;j=j<0?0:j>h-1.001?h-1.001:j;const a=i|0,b=j|0,u=i-a,v=j-b,k=b*w+a;return(A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+w]*(1-u)+A[k+w+1]*u)*v};
 const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
 /* quota del terreno in metri; zero in pianura */
 T.at=(x,y)=>{const i=(x-X0)/M2-.5,j=(Y0-y)/M2-.5,e=Math.min(i,j,W2_-1-i,H2_-1-j),w=sm(2,18,e);let h=0;if(w<1)h=bl(A1,N1,N1,(x+S/2)/M1-.5,(S/2-y)/M1-.5);if(w>0)h=h*(1-w)+bl(A2,W2_,H2_,i,j)*w;return h<.12?0:h};
 T.raw=()=>[A1,A2];T.N=[N1,W2_,H2_];
 T.glsl=`uniform highp sampler2D uH1,uH2;
float hT(highp sampler2D t,vec2 q,vec2 n){q=clamp(q,vec2(0.),n-1.001);ivec2 i=ivec2(q);vec2 f=q-vec2(i);return mix(mix(texelFetch(t,i,0).r,texelFetch(t,i+ivec2(1,0),0).r,f.x),mix(texelFetch(t,i+ivec2(0,1),0).r,texelFetch(t,i+ivec2(1,1),0).r,f.x),f.y);}
float hH(vec2 p){vec2 q=vec2(p.x-(${X0.toFixed(1)}),${Y0.toFixed(1)}-p.y)/${M2.toFixed(3)}-.5;vec2 e=min(q,vec2(${W2_-1}.,${H2_-1}.)-q);float w=smoothstep(2.,18.,min(e.x,e.y));float h=0.;if(w<1.)h=hT(uH1,vec2(p.x+${(S/2).toFixed(1)},${(S/2).toFixed(1)}-p.y)/${M1.toFixed(5)}-.5,vec2(${N1}.));if(w>0.)h=mix(h,hT(uH2,q,vec2(${W2_}.,${H2_}.)),w);return h<.12?0.:h;}
`;
 return T})();
