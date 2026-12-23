import{$,C,clamp,drag,finish,fit,lab,pluck,say,txt}from'./core.js';
import{randn}from'./dsp.js';
const cv=$('#bolt'),k=fit(cv),q=fit($('#fit')),MU=.095;let T=40,ang=0,pts=[],jit=0,jv=0,wob=0;
const ideal=t=>Math.sqrt(t/MU),meas=()=>ideal(T)*.93*(1+jit);
const set=t=>{const n=clamp(t,10,200);wob=Math.min(1,wob+Math.abs(n-T)*.03);ang+=(n-T)/38*2*Math.PI;T=n;cv.setAttribute('aria-valuenow',Math.round(T));cv.setAttribute('aria-valuetext',`${Math.round(T)} newtons`)};
let la;const A=p=>Math.atan2(p.y-k.h*.5,p.x-bx());const bx=()=>k.w-Math.min(108,k.w*.2);
drag(cv,(p,t)=>{const a=A(p);if(t==='move'){let d=a-la;d=Math.atan2(Math.sin(d),Math.cos(d));set(T+d/(2*Math.PI)*38)}la=a});
cv.onkeydown=e=>{const d={ArrowUp:5,ArrowRight:5,ArrowDown:-5,ArrowLeft:-5}[e.key];if(d){e.preventDefault();set(T+d)}};
const reg=()=>{const n=pts.length,X=pts.map(p=>p.t),Y=pts.map(p=>p.v**2),mx=X.reduce((a,b)=>a+b)/n,my=Y.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0,syy=0;for(let i=0;i<n;i++){sxy+=(X[i]-mx)*(Y[i]-my);sxx+=(X[i]-mx)**2;syy+=(Y[i]-my)**2}const m=sxy/(sxx||1e-9);return{m,b:my-m*mx,r2:sxy**2/((sxx*syy)||1e-9)}};
$('#rec').onclick=()=>{if(pts.some(p=>Math.abs(p.t-T)<9))return say('#strap-msg','You already have a point near here. Turn the dial more.');pts.push({t:T,v:meas()});pluck(meas());
  if(pts.length<5)say('#strap-msg',`${5-pts.length} more to go. Spread them out.`);else{const r=reg(),sp=Math.max(...pts.map(p=>p.t))-Math.min(...pts.map(p=>p.t));if(sp<100)say('#strap-msg','Good line, but all bunched up. Add a point far from the rest.');else{say('#strap-msg',`Straight line. Fit score ${r.r2.toFixed(2)} out of 1. Our pass mark is 0.90.`,r.r2>=.9);if(r.r2>=.9)finish('strap')}}};
$('#clr').onclick=()=>{pts=[];say('#strap-msg','Record five points, spread out.')};
lab(cv,(dt,t)=>{jv+=(randn()*.012-jit)*dt*9;jit=clamp(jit+jv*dt*3,-.025,.025);wob*=Math.exp(-dt*3);const{g,w,h}=k,m=h*.5,x1=bx()-52,sx=w*.13;g.clearRect(0,0,w,h);
  const sm=w<460;g.fillStyle='#1d3550';g.beginPath();g.roundRect(0,m-52,sx+34,104,10);g.fill();g.fillStyle='#d9f3e4';g.beginPath();g.roundRect(10,m-34,sx+14,48,5);g.fill();txt(g,(T/9.81).toFixed(1),(sx+34)/2,m-9,sm?20:27,C.ink,'center',800);txt(g,'kg',(sx+34)/2,m+33,16,'#fff','center',650);
  // strap with a travelling tap
  const s0=sx+46,L=x1-s0,ph=(t*.55*Math.sqrt(T/60))%1.6;g.beginPath();const y=q=>{const d=ph-q;return(d>0?Math.sin(d*34)*Math.exp(-d*9)*15:0)+wob*6*Math.sin(q*3.14159)*Math.sin(t*46)};for(let i=0;i<=80;i++)g.lineTo(s0+L*i/80,m-15+y(i/80));for(let i=80;i>=0;i--)g.lineTo(s0+L*i/80,m+15+y(i/80));g.closePath();g.save();g.shadowColor=C.s2d;g.shadowBlur=8+T*.1;g.fillStyle='#234a75';g.fill();g.restore();g.strokeStyle='#6fb4ff';g.lineWidth=2;for(const o of[-8,8]){g.beginPath();for(let i=0;i<=80;i++)g.lineTo(s0+L*i/80,m+o+y(i/80));g.stroke()}g.strokeStyle=C.hot;g.lineWidth=3;g.beginPath();for(let i=0;i<=80;i++)g.lineTo(s0+L*i/80,m+y(i/80));g.stroke();
  g.strokeStyle='#8fa6bc';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(sx+34,m);g.lineTo(s0,m);g.moveTo(x1,m);g.lineTo(x1+22,m);g.stroke();
  for(const[f,c]of[[.42,C.s1d],[.56,C.s2d]]){g.fillStyle=c;g.beginPath();g.roundRect(s0+L*f-9,m-40+y(f),18,27,4);g.fill()}g.fillStyle=C.hot;g.beginPath();g.roundRect(s0+L*.22-15,m-41+y(.22),30,27,4);g.fill();
  if(!sm)txt(g,'sensors, 20 mm apart',s0+L*.49,m-56,15,'#fff','center',650);
  // hex bolt
  g.save();g.translate(bx(),m);g.fillStyle='#1d3550';g.beginPath();g.arc(0,6,58,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,58,0,7);g.fill();g.rotate(ang);g.fillStyle=C.ink;g.beginPath();for(let i=0;i<6;i++)g.lineTo(37*Math.cos(i*Math.PI/3),37*Math.sin(i*Math.PI/3));g.fill();g.fillStyle=C.fire;g.beginPath();g.arc(24,0,5.5,0,7);g.fill();g.restore();txt(g,'add water',bx(),m+80,17,'#fff','center',750);
  txt(g,meas().toFixed(1)+' m/s',s0,h-22,sm?24:32,'#fff','left',800);txt(g,`${T.toFixed(0)} newtons`,s0,26,17,'#fff','left',650)});
lab($('#fit'),()=>{const{g,w,h}=q,l=60,b=44,X=t=>l+t/210*(w-l-16),Y=v=>h-b-v/2250*(h-b-22);g.clearRect(0,0,w,h);g.strokeStyle='#0b1626';g.lineWidth=2;g.beginPath();g.moveTo(l,14);g.lineTo(l,h-b);g.lineTo(w-12,h-b);g.stroke();
  for(const t of[50,100,150,200])txt(g,t,X(t),h-b+16,14.5,C.ink,'center',500);for(const v of[500,1000,1500,2000])txt(g,v.toLocaleString('en-US'),l-8,Y(v),13.5,C.ink,'right',500);txt(g,'tension (newtons)',w-14,h-9,14.5,C.ink,'right',650);txt(g,'speed squared',l+10,20,14.5,C.ink,'left',650);
  g.setLineDash([7,7]);g.strokeStyle='#0b162670';g.beginPath();g.moveTo(X(0),Y(0));g.lineTo(X(205),Y(205/MU));g.stroke();g.setLineDash([]);
  if(pts.length>1){const r=reg();g.strokeStyle=C.fire;g.lineWidth=5;g.beginPath();g.moveTo(X(5),Y(r.m*5+r.b));g.lineTo(X(205),Y(r.m*205+r.b));g.stroke()}
  for(const p of pts){g.fillStyle=C.s2;g.beginPath();g.arc(X(p.t),Y(p.v**2),8,0,7);g.fill()}g.strokeStyle=C.s2;g.lineWidth=3;g.beginPath();g.arc(X(T),Y(meas()**2),9,0,7);g.stroke()});
