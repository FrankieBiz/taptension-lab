import{$,C,fit,lab,onProgress,pluck,still}from'./core.js';
const cv=$('#final'),k=fit(cv);let ps=[],p=0,lx=null,auto=2;onProgress((n,t)=>p=n/t);
const hit=(x,a)=>{ps.push({x,s:0,a});if(ps.length>9)ps.shift()};
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,m=b.height/2;if(lx!==null&&(lx.y-m)*(y-m)<=0&&lx.y!==y||e.pointerType==='touch'&&lx&&Math.abs(x-lx.x)>60){hit(x,Math.min(1,.35+Math.abs(y-(lx?.y??y))/40));pluck(16+66*p,.2);lx={x,y};return}if(e.pointerType!=='touch'||!lx)lx={x,y}});
cv.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect();hit(e.clientX-b.left,1);pluck(16+66*p)});cv.addEventListener('pointerleave',()=>lx=null);
lab(cv,dt=>{const{g,w,h}=k,c=w*(.18+.8*p),m=h/2;if(!still&&(auto-=dt)<0){auto=3.4;hit(w*(.15+.7*Math.random()),.6)}for(const q of ps)q.s+=dt*c;ps=ps.filter(q=>q.s<w*1.6);g.clearRect(0,0,w,h);
  for(let f=-3;f<=3;f++){g.beginPath();for(let x=0;x<=w;x+=4){let u=(1-p)*5*Math.sin(x*.045+f*.7);for(const q of ps){const d=q.s-Math.abs(x-q.x);if(d>0)u+=q.a*h*.3*Math.sin(d*.05)*Math.exp(-d/95)*Math.exp(-q.s/w*1.1)}g.lineTo(x,m+f*7+u)}g.strokeStyle=f%2?'#ffc9b1':C.fire;g.lineWidth=f%2?2.5:4.5;g.lineJoin='round';g.stroke()}});
