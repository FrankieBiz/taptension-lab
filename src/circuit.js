import{$,C,finish,fit,lab,say,txt,isDone}from'./core.js';
import{wave,lowpass,randn}from'./dsp.js';
// A soft 0.3 g tap through the sensor board's own 50 Hz filter, two recorders, with and without undoing the filter.
const FS=5e5,N=2000,G=.3,VG=.057,src=Array.from({length:N},(_,j)=>G*wave(j/FS-4e-4)),quiet=lowpass(src,50,FS);
const REC=[{n:'Computer board',s:'steps of about 0.8 thousandths of a volt',every:10,step:8e-4,hiss:9e-4},{n:'Audio interface',s:'over 100 times finer',every:5,step:0,hiss:6e-6}],SW=[{n:'Leave it as recorded',s:'what the wire carries'},{n:'Undo the filter',s:'one line of math in software'}];
const MSG=['Almost flat. The filter shrank the wave about 20 times, and this recorder’s steps are as big as what is left.','The wave comes back, and so does the noise, just as magnified. Try timing that.','Still tiny, but all the detail is in there. You just can’t see it yet.','There it is. Record the whisper finely, then undo the filter in software. No tiny part to swap.'];
// two-pole Butterworth low-pass at 2,200 Hz, run both ways so it adds no delay
function pass(x,fs){const w=Math.tan(Math.PI*2200/fs),q=Math.SQRT2,d=1/(1+q*w+w*w),b=w*w*d,a1=2*(w*w-1)*d,a2=(1-q*w+w*w)*d;let x1=0,x2=0,y1=0,y2=0;return x.map(v=>{const y=b*(v+2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;return y1=y})}
const smooth=(x,fs)=>pass(pass(x,fs).reverse(),fs).reverse();
function record({every,step,hiss},undo){const fs=FS/every;let x=[];for(let j=0;j<N;j+=every){let v=quiet[j]*VG+hiss*randn();if(step)v=Math.round(v/step)*step;x.push(v/VG)}
  if(undo){const a=Math.exp(-2*Math.PI*50/fs);x=smooth(x.map((v,i)=>i?(v-a*x[i-1])/(1-a):0),fs)}return Array.from({length:N},(_,j)=>x[Math.floor(j/every)]/G)}
const out=REC.flatMap(r=>SW.map((_,u)=>record(r,u)));
let r=0,u=0,cur=out[0].slice();const seen=new Set([0]),k=fit($('#capc'));
const seg=(id,list,set)=>{const b=$(id);b.innerHTML=list.map((o,j)=>`<button type="button" aria-pressed="${!j}">${o.n}<small>${o.s}</small></button>`).join('');[...b.children].forEach((e,j)=>e.onclick=()=>{set(j);[...b.children].forEach((z,q)=>z.setAttribute('aria-pressed',q===j));show()})};
function show(){const i=r*2+u;seen.add(i);const all=seen.size===4;say('#cap-msg',MSG[i]+(all||isDone('circuit')?'':` ${seen.size} of 4 combinations tried.`),i===3);if(all)finish('circuit')}
seg('#caps',REC,j=>r=j);seg('#undo',SW,j=>u=j);say('#cap-msg',MSG[0]);
lab($('#capc'),dt=>{const{g,w,h}=k,m=h*.54,A=h*.34,o=out[r*2+u];for(let j=0;j<N;j+=2)cur[j]+=(o[j]-cur[j])*Math.min(1,dt*9);g.clearRect(0,0,w,h);const L=(a,s,c,lw)=>{g.beginPath();for(let j=0;j<N;j+=2)g.lineTo(j/N*w,m-a[j]*s);g.strokeStyle=c;g.lineWidth=lw;g.lineJoin='round';g.stroke()};L(src,A/G,'#1c100d38',4);L(cur,A,C.fire,5);txt(g,'wave in the tendon',w-6,20,16,'#5b4a45','right',650);txt(g,'what we end up with',w-6,44,16,'#b5310f','right',750)});
$('#chain').innerHTML=[['Two sensors','ADXL326 boards, used exactly as sold. Three wires each.'],['Audio cable','Ready-made and shielded, so the room’s electrical hum stays out. Nothing to cut or strip.'],['Audio interface','A box musicians use to record guitars. It takes 48,000 readings a second from both sensors at the same instant.'],['Laptop','Undoes the filter, slides, scores, checks, and turns the gap into a load reading. On battery whenever someone wears the cuff.'],['Tap switch','The same audio box sends a tiny pulse back out, 100 times a second, to fire the tapper. One clock runs both, so they can’t drift apart.']].map(([a,b])=>`<div><b>${a}</b><p>${b}</p></div>`).join('');
