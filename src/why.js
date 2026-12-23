import{$,C,finish,fit,lab,say,txt}from'./core.js';
const k=fit($('#whyc')),inp=$('#wipe'),L=[46,88,71,102,38,64,95,29];let w0=.12,sh=.12;
inp.oninput=()=>{w0=inp.value/100;if(w0>.82){say('#why-msg','Same eight raises. One rep loaded the tendon over three times more than another.',1);finish('why')}};
lab($('#whyc'),dt=>{const{g,w,h}=k;sh+=(w0-sh)*Math.min(1,dt*14);const cut=w*(1-sh),bw=w/(L.length+.8),bx=i=>bw*(i+.4);
  g.fillStyle=C.skin;g.fillRect(0,0,w,h);const base=h-46;
  for(let i=0;i<8;i++){const x=bx(i)+bw*.5,s=Math.min(bw*.36,26);g.strokeStyle=C.ink;g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-s*.7,base-90);g.lineTo(x-s*.45,base-36);g.lineTo(x+s*.75,base-3);g.lineTo(x+s*1.15,base-3);g.stroke();txt(g,i+1,x,base+22,18,C.ink,'center',750)}
  txt(g,'What the therapist sees',22,34,w<460?17:20,C.ink,'left',800);txt(g,'8 reps done',22,62,w<460?16:18,C.ink,'left',550);
  g.save();g.beginPath();g.rect(cut,0,w,h);g.clip();g.fillStyle=C.ink;g.fillRect(0,0,w,h);
  const t=base-(h-150)*.68,b=base-(h-150)*.42;g.fillStyle='#ffffff1f';g.fillRect(0,t,w,b-t);
  L.forEach((v,i)=>{const H=(h-150)*v/115,x=bx(i)+bw*.12;g.fillStyle=v>78||v<48?C.fire:'#ffe9dd';g.beginPath();g.roundRect(x,base-H,bw*.76,H,[6,6,0,0]);g.fill();txt(g,v,x+bw*.38,base-H-15,w<460?15:18,'#fff','center',750);txt(g,i+1,bx(i)+bw*.5,base+22,18,'#fff','center',750)});
  txt(g,'What the tendon felt',w-22,34,w<460?17:20,'#fff','right',800);txt(g,'example loads, target band shaded',w-22,62,w<460?14.5:16,'#fff','right',500);g.restore();
  g.fillStyle=C.fire;g.fillRect(cut-3,0,6,h);g.beginPath();g.arc(cut,h*.52,25,0,7);g.fill();g.strokeStyle=C.ink;g.lineWidth=3.5;g.lineCap='round';g.beginPath();for(const s of[-1,1]){g.moveTo(cut+s*6,h*.52-7);g.lineTo(cut+s*13,h*.52);g.lineTo(cut+s*6,h*.52+7)}g.stroke()});
// slider value grows to the right but the cover opens to the left
inp.style.direction='rtl';
