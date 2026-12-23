import'./core.js';import'./pull.js';import'./why.js';import'./match.js';import'./percent.js';import'./circuit.js';import'./faults.js';import'./strap.js';import'./judge.js';import'./final.js';
import{$}from'./core.js';
const c=$('#cuff');new IntersectionObserver((e,o)=>{if(e.some(q=>q.isIntersecting)){o.disconnect();import('./cuff3d.js').catch(()=>{$('#load3').textContent='The 3D view needs a browser with WebGL.'})}},{rootMargin:'900px'}).observe(c);
