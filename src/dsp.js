// Teaching model of the tap and the timing maths. Not project code. noise is in g, tuned to match a fuller study of the design.
export const FS=96000;
export const wave=(t,f=1100,tau=7e-4)=>t>0?Math.sin(2*Math.PI*f*t)*Math.exp(-t/tau)*(1-Math.exp(-t/2e-4))/.55:0;
export const randn=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
export function tap({v,g=2,leak=0,late=0,fs=FS,noise=.015,n=.006,q=0}){const Q=x=>q?Math.round(x/q)*q:x;const N=Math.round(n*fs),a=new Float32Array(N),b=new Float32Array(N),t1=.015/v,t2=.025/v;
  for(let i=0;i<N;i++){const t=i/fs,c=leak?leak*g*wave(t-1e-4,1430,4.2e-4):0;a[i]=Q(g*wave(t-t1)+c+noise*randn());b[i]=Q(.8*g*wave(t-t2-late)+c+noise*randn())}return{a,b,fs}}
export function score(a,b,l){let ab=0,aa=0,bb=0;for(let i=0;i+l<b.length;i++){ab+=a[i]*b[i+l];aa+=a[i]*a[i];bb+=b[i+l]*b[i+l]}return ab/Math.sqrt(aa*bb+1e-12)}
export function measure({a,b,fs},d=.01){const lo=Math.max(0,Math.floor(d/120*fs)-1),hi=Math.ceil(d/10*fs)+1;let k=lo,m=-2;const r=[];for(let l=lo;l<=hi;l++){const s=score(a,b,l);r[l]=s;if(s>m){m=s;k=l}}
  let off=0;if(k>lo&&k<hi){const p=r[k-1],q=r[k],s=r[k+1],den=p-2*q+s;if(den)off=.5*(p-s)/den}const L=k+off;return{v:L>0?d/(L/fs):Infinity,r:m}}
export function lowpass(x,fc,fs){const al=1-Math.exp(-2*Math.PI*fc/fs);let y=0;return x.map(q=>y+=al*(q-y))}
