import{$,C,clamp,drag,finish,fit,lab,lerp,pluck,say,still,txt}from'./core.js';
const P=[{n:'Person A',r:15,ref:59},{n:'Person B',r:18,ref:46}],k=fit($('#legc')),q=fit($('#idx')),inp=$('#lift'),btn=$('#pset');
let who=0,tgt=0,L=0,slip=1,z=null,h=null,step=0,reps=0,hold=0,armed=true,trace=[],acc=0,ref=0;
const spd=()=>{const p=P[who],c2=p.r**2+(p.ref**2-p.r**2)*L;return Math.sqrt(Math.max(4,c2))*slip};
const idx=()=>z===null?null:h===null?null:(spd()**2-z**2)/(h**2-z**2)*100;
function steps(){[...$('#psteps').children].forEach((e,i)=>{e.className=i<step?'did':i===step?'now':''});btn.textContent=step===0?'Set zero':step===1?'Set 100':'Start over'}
function reset(m){z=h=null;step=0;reps=0;hold=0;trace=[];steps();say('#percent-msg',m)}
btn.onclick=()=>{if(step===0){if(L>.06)return say('#percent-msg','Heel down first. Zero has to be a relaxed tendon.');z=spd();step=1;say('#percent-msg','Zero is set. Now lift to the dashed line and hold.')}
  else if(step===1){if(Math.abs(L-1)>.13)return say('#percent-msg',L<1?'A little higher. Reach the dashed line.':'A little lower. Come down to the dashed line.');h=spd();step=2;pluck(60);say('#percent-msg','That is your hundred. Now raise into the band, hold a second, and lower. Four times.')}
  else reset('Keep the heel down and set zero.');steps()};
$('#pwho').onclick=()=>{who=1-who;slip=1;reset(`${P[who].n}. A different leg gives different speeds, so set zero again.`)};
$('#pslip').onclick=()=>{slip=slip===1?.84:1;say('#percent-msg',step<2?'The cuff moved.':'The cuff moved, so the same raise now reads wrong. The only honest fix is to start over.')};
inp.oninput=()=>tgt=inp.value/100;
let sy,sl;drag($('#legc'),(p,t)=>{if(t==='down'){sy=p.y;sl=tgt}else{tgt=clamp(sl+(sy-p.y)/(k.h*.42),0,1.4);inp.value=tgt*100}});
steps();
lab($('#legc'),dt=>{L+=(tgt-L)*Math.min(1,dt*(still?60:9));const{g,w,h:H}=k,S=Math.min(w/360,H/400),gy=H-26;g.clearRect(0,0,w,H);
  const px=w*.62,py=gy-9*S,th=L*24*Math.PI/180,rot=(x,y)=>[px+(x*Math.cos(th)-y*Math.sin(th))*S,py+(x*Math.sin(th)+y*Math.cos(th))*S];
  // rotate about the ball of the foot: heel is to the left and rises
  const R=(x,y)=>{const c=Math.cos(th),s=Math.sin(th);return[px+(x*c-y*s)*S,py+(x*s+y*c)*S]};
  g.fillStyle=C.ink;g.fillRect(0,gy,w,4);
  const A=R(-112,-72),heel=R(-150,-24),hb=R(-141,-46),dx=A[0],top=-20,rise=A[1];
  // dashed goal line for a two-leg raise
  if(step===1){const a=24*Math.PI/180,y=py+(-150*Math.sin(a)+ -4*Math.cos(a))*S;g.setLineDash([9,8]);g.strokeStyle=C.ink;g.lineWidth=2.5;g.beginPath();g.moveTo(8,y);g.lineTo(px-60*S,y);g.stroke();g.setLineDash([]);txt(g,'two-leg raise',8,y+18,15)}
  // leg and foot as one soft shape
  g.fillStyle='#8dbdec';g.beginPath();const c=(p,a,b)=>g.bezierCurveTo(...p,...a,...b);
  g.moveTo(dx+62*S,top);c([dx+60*S,rise-190*S],[dx+34*S,rise-110*S],[dx+31*S,rise-26*S]);c([dx+36*S,rise+2*S],R(-46,-56),R(-6,-40));c(R(24,-30),R(62,-30),[px+66*S,py-10*S]);c([px+74*S,py+8*S],[px+40*S,py+9*S],R(0,9));c(R(-40,8),R(-70,-4),R(-104,6));c(R(-140,16),R(-172,4),R(-164,-34));c(R(-158,-66),[dx-46*S,rise-60*S],[dx-50*S,rise-120*S]);c([dx-60*S,rise-190*S],[dx-86*S,rise-240*S],[dx-78*S,top]);g.fill();
  // tendon: thicker colour as load rises
  g.lineCap='round';g.strokeStyle='#fff4ec';g.lineWidth=17*S;g.beginPath();g.moveTo(...hb);g.bezierCurveTo(dx-44*S,rise-40*S,dx-42*S,rise-110*S,dx-58*S,rise-230*S);g.stroke();
  g.strokeStyle=C.fire;g.lineWidth=(3+9*Math.min(1.2,L))*S;g.stroke();
  // cuff
  g.save();g.translate(dx-8*S,rise-66*S);g.fillStyle=C.ink;g.beginPath();g.roundRect((-58-(slip<1?6:0))*S,(slip<1?16:0)*S,100*S,46*S,9*S);g.fill();g.fillStyle=C.s1d;g.fillRect(-58*S,(slip<1?16:0)*S,100*S,4*S);g.restore();
  txt(g,P[who].n,w-4,22,18,C.ink,'right',800);txt(g,spd().toFixed(0)+' m/s',w-4,46,17,C.ink,'right',550);
  if(tgt===0&&step>0&&reps===0){txt(g,'drag up',w-4,H*.52,17,C.ink,'right',750)}
  // rep logic
  const v=idx();if(step===2&&v!==null){if(v<25){armed=true;hold=0}if(armed&&v>=60&&v<=85){hold+=dt;if(hold>1){armed=false;hold=0;reps++;pluck(48+reps*6);if(reps>=4){say('#percent-msg','Four in the band. That live feedback is what the therapist gets.',1);finish('percent')}else say('#percent-msg',`${reps} of 4. Lower the heel, then go again.`)}}else if(armed&&v>85&&hold>0){hold=0}}
});
lab($('#idx'),dt=>{acc+=dt;const v=idx();while(acc>.03){acc-=.03;trace.push(v===null?null:v+(Math.random()-.5)*2.4);if(trace.length>330)trace.shift()}
  const{g,w,h:H}=q,Y=a=>H-24-clamp(a,-8,150)/150*(H-44),l=46;g.clearRect(0,0,w,H);if(v===null){txt(g,step===0?'No reading until zero and 100 are set':'Zero set. Waiting for 100',w/2,H/2,17,C.ink,'center',650);return}
  g.fillStyle='#bfeceb';g.fillRect(l,Y(85),w-l,Y(60)-Y(85));txt(g,'target',l+8,Y(72.5),14.5,C.s1,'left',700);for(const a of[0,100]){g.strokeStyle='#0b16262e';g.lineWidth=1.5;g.beginPath();g.moveTo(l,Y(a));g.lineTo(w,Y(a));g.stroke();txt(g,a,l-10,Y(a),15,C.ink,'right')}
  g.beginPath();let pen=false;trace.forEach((a,i)=>{if(a===null){pen=false;return}const x=l+(i+330-trace.length)/330*(w-l-92);pen?g.lineTo(x,Y(a)):g.moveTo(x,Y(a));pen=true});g.strokeStyle=C.s2;g.lineWidth=3.5;g.lineJoin='round';g.stroke();txt(g,Math.round(v),w-12,clamp(Y(v),26,H-26),38,C.s2,'right',800);if(hold>0){g.fillStyle=C.s1;g.fillRect(l,Y(60)+2,(w-l)*hold,5)}});
