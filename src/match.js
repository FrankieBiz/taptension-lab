import{$,C,clamp,drag,finish,fit,lab,pluck,say,txt}from'./core.js';
import{tap,score,FS}from'./dsp.js';
const cv=$('#matchc'),k=fit(cv),q=fit($('#corr')),MAX=80,R=[{v:22,g:2,noise:.02},{v:41,g:1,noise:.12},{v:63,g:.8,noise:.11}];
let n=0,s=0,sg,best,seen,locked=false,moved=false;
function load(){const r=R[n];sg=tap({...r,n:.0036,q:0});seen=[];best=0;let m=-2;for(let l=0;l<=MAX;l++){const c=score(sg.a,sg.b,l);if(c>m){m=c;best=l}}s=0;locked=false;see(0);$('#lock').textContent='Lock it in';show()}
const see=l=>{seen[l]=score(sg.a,sg.b,l)};
function show(){const c=Math.max(0,score(sg.a,sg.b,Math.round(s)));$('#mbar').style.width=c*100+'%';$('#mval').textContent=c.toFixed(2);cv.setAttribute('aria-valuenow',Math.round(s));cv.setAttribute('aria-valuemax',MAX);cv.setAttribute('aria-valuetext',`moved ${(s/FS*1000).toFixed(2)} milliseconds, match ${c.toFixed(2)}`)}
function to(x){if(locked)return;const a=Math.round(s);s=clamp(x,0,MAX);const b=Math.round(s);for(let i=Math.min(a,b);i<=Math.max(a,b);i++)see(i);moved=true;show()}
let sx,ss;const ppx=()=>(k.w-20)/346;
drag(cv,(p,t)=>{if(t==='down'){sx=p.x;ss=s}else to(ss-(p.x-sx)/ppx())});
cv.onkeydown=e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(d){e.preventDefault();to(Math.round(s)+d*(e.shiftKey?10:2))}};
$('#lock').onclick=()=>{if(locked){n=(n+1)%R.length;load();say('#match-msg',n?(n===1?'Noisier now. Trust the shape, then trust the score.':'Weak tap, lots of noise, fast wave. This is what a bad fit looks like.'):'Clean signal first. Then it gets noisy.');return}
  const l=Math.round(s);if(Math.abs(l-best)>2){say('#match-msg',l===0?'Drag the blue signal left first.':seen[best]!==undefined?'Close, but you passed a better spot. Look for the tallest point on the score line.':'Not the best match yet. Keep hunting for a higher score.');return}
  locked=true;s=best;show();const ms=best/FS*1000,v=10/ms,off=Math.abs(v-R[n].v)/R[n].v;pluck(v);say('#match-msg',`You moved it ${ms.toFixed(2)} ms. 10 mm ÷ ${ms.toFixed(2)} ms = ${v.toFixed(0)} m/s. The true speed was ${R[n].v}. ${off<.06?'Spot on.':'Right spot, but one step here is 10 millionths of a second, and noise adds a wobble. The real software reads between the steps and smooths many taps.'}`,1);
  $('#lock').textContent=n<2?'Next signal':'Play again';if(n===2)finish('match')};
load();
lab(cv,(dt,t)=>{const{g,w,h}=k,p=ppx(),m=h/2,A=h*.3/R[n].g;g.clearRect(0,0,w,h);
  g.strokeStyle='#1c100d1f';g.lineWidth=2;g.beginPath();g.moveTo(0,m);g.lineTo(w,m);g.stroke();
  const line=(a,c,o,lw)=>{g.beginPath();for(let i=0;i<a.length;i++){const x=10+(i-o)*p;if(x>-20&&x<w+20)g.lineTo(x,m-a[i]*A)}g.strokeStyle=c;g.lineWidth=lw;g.lineJoin='round';g.stroke()};
  line(sg.a,C.s1,0,6);line(sg.b,C.s2,s,4);
  txt(g,'Sensor 1',12,20,17,C.s1,'left',750);txt(g,'Sensor 2',w-12,20,17,C.s2,'right',750);
  if(!moved){const x=w*.55+Math.sin(t*3)*7;txt(g,'drag left',x+18,h-24,18,C.ink,'left',750);g.strokeStyle=C.ink;g.lineWidth=3.5;g.lineCap='round';g.beginPath();g.moveTo(x+8,h-24);g.lineTo(x-28,h-24);g.lineTo(x-18,h-33);g.moveTo(x-28,h-24);g.lineTo(x-18,h-15);g.stroke()}
});
lab($('#corr'),()=>{const{g,w,h}=q,X=l=>w-14-l/MAX*(w-28),Y=c=>h-22-Math.max(-.25,c)*(h-40)*.9-6;g.clearRect(0,0,w,h);g.strokeStyle='#1c100d33';g.lineWidth=2;g.beginPath();g.moveTo(14,h-16);g.lineTo(w-14,h-16);g.stroke();
  g.beginPath();let pen=false;for(let l=0;l<=MAX;l++){if(seen[l]===undefined){pen=false;continue}pen?g.lineTo(X(l),Y(seen[l])):g.moveTo(X(l),Y(seen[l]));pen=true}g.strokeStyle=C.fire;g.lineWidth=4;g.lineJoin='round';g.stroke();
  const l=Math.round(s);g.fillStyle=C.ink;g.beginPath();g.arc(X(l),Y(seen[l]??0),8,0,7);g.fill();txt(g,'score at every position you tried',14,12,15,C.ink,'left',600)});
