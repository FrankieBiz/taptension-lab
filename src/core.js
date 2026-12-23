// Shared helpers, state, sound and the tendon-string progress rail.
export const $=s=>document.querySelector(s), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const C={ink:'#0b1626',fire:'#f2632f',hot:'#ff8a4c',s1:'#0b7480',s2:'#1f4fc4',s1d:'#3fe0d0',s2d:'#6fb4ff',skin:'#dfeaf5'};
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const state={v:25};
export const FONT='Archivo,"Helvetica Neue",Arial,sans-serif';
// one loop; each lab only draws while on screen
const live=new Set(); let last=0;
function tick(t){const dt=Math.min(.05,(t-last)/1000||.016);last=t;for(const f of live)f(dt,t/1000);requestAnimationFrame(tick)}
requestAnimationFrame(tick);
export function lab(el,draw){new IntersectionObserver(e=>{e.at(-1).isIntersecting?live.add(draw):live.delete(draw)},{rootMargin:'80px'}).observe(el);live.add(draw)}
export function fit(cv){const g=cv.getContext('2d'),o={g,w:1,h:1};const r=()=>{const d=Math.min(2,devicePixelRatio||1),b=cv.getBoundingClientRect();o.w=b.width||1;o.h=b.height||1;cv.width=Math.round(o.w*d);cv.height=Math.round(o.h*d);g.setTransform(d,0,0,d,0,0);o.dirty=true};new ResizeObserver(r).observe(cv);r();return o}
export const txt=(g,s,x,y,z=15,c=C.ink,a='left',w=650)=>{g.font=`${w} ${z}px ${FONT}`;g.fillStyle=c;g.textAlign=a;g.textBaseline='middle';g.fillText(s,x,y)};
export function drag(cv,on,end){let id=null;cv.addEventListener('pointerdown',e=>{id=e.pointerId;cv.setPointerCapture(id);on(pos(cv,e),'down',e)});cv.addEventListener('pointermove',e=>{if(e.pointerId===id)on(pos(cv,e),'move',e)});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===id){id=null;end&&end(pos(cv,e),n)}})}
const pos=(cv,e)=>{const b=cv.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
export const say=(id,s,ok)=>{const n=$(id);n.textContent=s;n.classList.toggle('ok',!!ok)};
// ---- sound
let ac,on=false;const sb=$('#snd');
sb.onclick=()=>{on=!on;sb.textContent=on?'Sound on':'Sound off';sb.setAttribute('aria-pressed',on);if(on){ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();pluck(state.v)}};
export function pluck(v,gain=.22){if(!on||!ac)return;const f=70+v*5.2,t=ac.currentTime,sr=ac.sampleRate,N=Math.round(sr/f),len=Math.round(sr*1.3),b=ac.createBuffer(1,len,sr),d=b.getChannelData(0);
  const r=new Float32Array(N).map(()=>Math.random()*2-1);for(let i=0;i<len;i++){const j=i%N;d[i]=r[j];r[j]=.4975*(r[j]+r[(j+1)%N])}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+1.25);s.connect(g).connect(ac.destination);s.start()}
export function chord(){[24,38,52,76].forEach((v,i)=>setTimeout(()=>pluck(v,.16),i*95))}
// ---- rail: a tendon string whose tension is your progress
const labs=[...document.querySelectorAll('[data-lab]')],KEY='taptension-lab';let done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch{}
$('#stops').innerHTML=labs.map(s=>`<li><a href="#${s.id}" aria-label="${s.dataset.lab}"><i></i><span>${s.dataset.lab}</span></a></li>`).join('');
const links=[...document.querySelectorAll('#stops a')],rv=()=>16+66*done.size/labs.length,pulses=[];
export const pulseRail=()=>{pulses.push({s:0,v:rv()});pluck(rv(),.14)};
links.forEach(a=>a.addEventListener('click',pulseRail));
const ends=[];export const onProgress=f=>{ends.push(f);f(done.size,labs.length)};
function paint(){links.forEach((a,i)=>a.classList.toggle('done',done.has(labs[i].id)));ends.forEach(f=>f(done.size,labs.length))}
export function finish(id){if(done.has(id))return;done.add(id);try{localStorage.setItem(KEY,JSON.stringify([...done]))}catch{}paint();pulses.push({s:0,v:rv()});chord()}
export const isDone=id=>done.has(id);
const spy=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)links.forEach((a,i)=>{const h=labs[i]===e.target;a.classList.toggle('on',h);h?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})},{rootMargin:'-45% 0px -50% 0px'});labs.forEach(l=>spy.observe(l));
paint();
const rc=fit($('#railc'));
lab($('#rail'),dt=>{const{g,w,h}=rc,ver=h>w,L=ver?h:w,mid=ver?w/2:h/2,k=done.size/labs.length;g.clearRect(0,0,w,h);
  for(const p of pulses)p.s+=dt*L*(.35+1.5*k);while(pulses[0]&&pulses[0].s>L*1.3)pulses.shift();
  g.beginPath();g.lineWidth=3.5;g.strokeStyle=C.fire;g.lineJoin='round';
  for(let q=0;q<=L;q+=3){let u=(1-k)*3.2*Math.sin(q*.085);for(const p of pulses){const d=p.s-q;if(d>0)u+=13*Math.sin(d*.085)*Math.exp(-d/46)}ver?g.lineTo(mid+u,q):g.lineTo(q,mid+u)}g.stroke()});
