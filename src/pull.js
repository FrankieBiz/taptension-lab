import{$,C,clamp,drag,finish,fit,lab,lerp,pluck,say,state,still,txt,isDone}from'./core.js';
import{wave}from'./dsp.js';
// Everything on this canvas runs 600x slower than real life.
const SLOW=600,VIEW=.060,X0=.010,S1=.025,S2=.035,cv=$('#tendon'),k=fit(cv),sc=fit($('#scope')),inp=$('#load'),h1=$('#h1');
let load=.18,taps=[],lo=false,hi=false,idle=0,touched=false,tr=[],now=0,hits=[-9,-9];
const speed=l=>15+65*l;
function set(l){load=clamp(l,0,1);inp.value=Math.round(load*100);state.v=speed(load);h1.style.fontStretch=lerp(70,100,load)+'%';h1.style.fontWeight=Math.round(lerp(880,640,load));
  $('#n-v').textContent=state.v.toFixed(0)+' m/s';$('#n-gap').textContent=(10/state.v).toFixed(2)+' ms'}
function tap(user,x=X0){taps.push({x:Math.min(x,.022),s:0,a:user?1:.75});if(taps.length>5)taps.shift();if(user){touched=true;pluck(state.v);
  if(state.v<20)lo=true;if(state.v>70)hi=true;
  if(lo&&hi){say('#pull-msg','You found both ends. Same tap, same distance, and a gap over four times shorter when loaded.',1);finish('pull')}
  else if(lo||hi)say('#pull-msg',lo?'Slow and lazy. Now pull it tight, past 70 m/s, and tap again.':'Quick as a flash. Now let it go slack, under 20 m/s, and tap again.')}}
inp.oninput=()=>{touched=true;set(inp.value/100)};$('#tap').onclick=()=>tap(true);
let sx=0,sl=0,mv=0,px=0;
drag(cv,(p,t)=>{if(t==='down'){sx=p.x;sl=load;mv=0;px=p.x}else{mv=Math.max(mv,Math.abs(p.x-sx));if(mv>5){touched=true;set(sl+(p.x-sx)/(k.w*.55))}}},(p,n)=>{if(mv<=5&&n==='pointerup')tap(true,px/k.w*VIEW)});
const u=(x,o)=>{let y=0;for(const t of taps){const d=t.s-Math.abs(x-t.x);if(d>0)y+=t.a*wave(d/state.v)*Math.exp(-Math.abs(x-t.x)*9)}return y*o};
if(isDone('pull'))say('#pull-msg','You already found both ends. Play as long as you like.',1);
set(load);
lab(cv,dt=>{now+=dt;for(const t of taps)t.s+=dt/SLOW*state.v;taps=taps.filter(t=>t.s/state.v<.009);
  if(!touched&&!still){idle-=dt;if(idle<0){idle=3.2;tap(false)}}
  const{g,w,h}=k,m=h*.56,H=h*.25,X=x=>x/VIEW*w;g.clearRect(0,0,w,h);
  const amp=h*.17,N=22,pull=load*w*.02;
  // band shadow, body, fibres
  const edge=(s,ex)=>{for(let i=0;i<=w;i+=6){const q=i/w,th=H*(1.02-.16*load)*(1+.5*Math.pow(Math.abs(q-.52)*1.75,3));const yy=m+s*th+u(q*VIEW,amp)+ex;i&&s<0||s>0?g.lineTo(s<0?i:w-i,s<0?yy:0):g.moveTo(i,yy)}};
  const th=q=>H*(1.02-.16*load)*(1+.5*Math.pow(Math.abs(q-.52)*1.75,3));
  const path=o=>{g.beginPath();for(let i=0;i<=w+6;i+=6)g.lineTo(i,m-th(i/w)+u(i/w*VIEW,amp)+o);for(let i=w+6;i>=0;i-=6)g.lineTo(i,m+th(i/w)+u(i/w*VIEW,amp)+o);g.closePath()};
  path(0);g.save();g.shadowColor=C.hot;g.shadowBlur=(14+34*load)*(w<600?.7:1);g.fillStyle='#6b2a0e';g.fill();g.restore();g.save();g.clip();
  const crimp=(1-load)**1.6*h*.022;
  for(let f=0;f<N;f++){const q=(f+.5)/N*2-1;g.beginPath();for(let i=-10;i<=w+10;i+=5){const x=i/w,c=crimp*Math.sin((i-pull*8)*.052+f*.55);g.lineTo(i,m+q*th(x)+u(x*VIEW,amp)+c)}
    g.strokeStyle=f%3===0?'#ff8a4c':f%3===1?'#ffc9a4':'#e2581f';g.lineWidth=f%3===1?3.4:2;g.stroke()}
  g.restore();
  // tapper and sensors ride on the band
  const top=x=>m-th(x/VIEW)+u(x,amp);
  const vib=taps.some(t=>t.s/state.v<3e-4)?4:0;box(X(X0),top(X0)+vib,'Tapper',C.hot,C.ink);
  [[S1,'Sensor 1',C.s1d],[S2,'Sensor 2',C.s2d]].forEach(([x,n,c],i)=>{const e=Math.abs(u(x,1));if(e>.14)hits[i]=now;box(X(x),top(x),n,c,C.ink,Math.max(0,1-(now-hits[i])*3))});
  g.strokeStyle='#fff';g.lineWidth=2;const yb=m+th(.5)+26;g.beginPath();g.moveTo(X(S1),yb-7);g.lineTo(X(S1),yb+7);g.moveTo(X(S1),yb);g.lineTo(X(S2),yb);g.moveTo(X(S2),yb-7);g.lineTo(X(S2),yb+7);g.stroke();txt(g,'10 mm',(X(S1)+X(S2))/2,yb+17,w<600?14:16,'#fff','center',750);
  txt(g,'heel',14,h-14,16,'#fff');txt(g,w<600?'pull':'pull this way',w-44,h-14,16,'#fff','right');g.lineWidth=3;g.beginPath();const ax=w-14;g.moveTo(ax-20,h-14);g.lineTo(ax,h-14);g.lineTo(ax-7,h-21);g.moveTo(ax,h-14);g.lineTo(ax-7,h-7);g.stroke();
  function box(x,y,n,c,t,glow=0){const W=w<600?Math.min(66,w*.158):100,Hh=w<600?28:34;if(glow){g.fillStyle='#fff';g.globalAlpha=glow*.75;g.beginPath();g.roundRect(x-W/2-9,y-Hh-15,W+18,Hh+18,14);g.fill();g.globalAlpha=1}g.fillStyle=c;g.beginPath();g.roundRect(x-W/2,y-Hh-6,W,Hh,6);g.fill();g.beginPath();g.moveTo(x-8,y-7);g.lineTo(x+8,y-7);g.lineTo(x,y+3);g.fill();txt(g,n,x,y-Hh/2-6,w<600?12:17,t,'center',700)}
});
// scope: newest complete tap, true shape against true time
lab($('#scope'),()=>{const{g,w,h}=sc;g.clearRect(0,0,w,h);const T=.0034,X=t=>74+t/T*(w-84),v=state.v,t1=(S1-X0)/v,t2=(S2-X0)/v,cur=taps.length?taps.at(-1).s/v:1;
  [[h*.27,t1,C.s1,'Sensor 1'],[h*.66,t2,C.s2,'Sensor 2']].forEach(([y,a,c,n])=>{txt(g,n,0,y,15,c,'left',750);for(const[al,lim]of[[.22,T],[1,Math.min(T,cur)]]){g.beginPath();g.globalAlpha=al;for(let t=0;t<=lim;t+=T/320)g.lineTo(X(t),y-wave(t-a)*h*.2);g.strokeStyle=c;g.lineWidth=3;g.lineJoin='round';g.stroke()}g.globalAlpha=1});
  const y=h-11;g.fillStyle=C.fire;g.fillRect(X(t1),y-5,Math.max(2,X(t2)-X(t1)),10);g.strokeStyle='#0b162655';g.lineWidth=1.5;g.setLineDash([4,4]);g.beginPath();g.moveTo(X(t1),h*.2);g.lineTo(X(t1),y);g.moveTo(X(t2),h*.6);g.lineTo(X(t2),y);g.stroke();g.setLineDash([]);txt(g,'gap',X(t2)+8,y,15,C.ink,'left',700)});
