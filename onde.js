const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const mode=document.querySelector('#mode'),btn=document.querySelector('#pause');
let play=!matchMedia('(prefers-reduced-motion: reduce)').matches,t=0,last=0;
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2),n=Number(mode.value);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 const x=u=>10+u*(w-20),y=(u,a)=>h/2-a*.36*h*Math.sin(Math.PI*n*u);
 ctx.lineWidth=1;ctx.strokeStyle='#253e56';ctx.beginPath();
 for(let i=0;i<=24;i++){ctx.moveTo(x(i/24),h*.08);ctx.lineTo(x(i/24),h*.92)}
 for(let j=0;j<=8;j++){ctx.moveTo(10,h*(.08+j*.105));ctx.lineTo(w-10,h*(.08+j*.105))}ctx.stroke();
 function trace(a){ctx.beginPath();for(let i=0;i<=420;i++)ctx.lineTo(x(i/420),y(i/420,a));ctx.stroke()}
 ctx.strokeStyle='#739ad05e';for(let i=-9;i<=9;i++)trace(i/9);
 ctx.lineWidth=3;ctx.strokeStyle='#f8f4eb';trace(Math.cos(t*n));
 for(let k=0;k<=n;k++){ctx.fillStyle='#9fc6ff';ctx.beginPath();ctx.arc(x(k/n),h/2,5,0,2*Math.PI);ctx.fill()}
}
function frame(now){if(play){if(last)t+=Math.min(now-last,50)*.0015;last=now;draw();requestAnimationFrame(frame)}}
function change(){const n=Number(mode.value);document.querySelector('#value').textContent='n = '+n;document.querySelector('#desc').textContent=(n+1)+' nœuds fixes, extrémités comprises. Les traits bleus montrent les positions possibles de la corde.';draw()}
btn.onclick=()=>{play=!play;btn.textContent=play?'Pause':'Animer';last=0;if(play)requestAnimationFrame(frame)};
btn.textContent=play?'Pause':'Animer';mode.oninput=change;window.addEventListener('resize',draw);change();if(play)requestAnimationFrame(frame);
if(document.getElementById('pendule')){
 const by=id=>document.getElementById(id), planet=by('planet'),len=by('length'),toggle=by('swing');
 let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,phase=0,stamp=0,period=2;
 function position(){by('rod').setAttribute('transform','rotate('+(10*Math.cos(phase))+' 200 25)')}
 function update(){
  const L=Number(len.value);
  period=2*Math.PI*Math.sqrt(L/Number(planet.value));
  by('thread').setAttribute('y2',25+94*L);by('mass').setAttribute('cy',25+94*L);
  by('meters').textContent=L.toFixed(2).replace('.',',')+' m';by('period').textContent=period.toFixed(2).replace('.',',')+' s';
  position();
 }
 function tick(now){if(!running)return;if(stamp)phase+=Math.min(now-stamp,100)*.002*Math.PI/period;stamp=now;position();requestAnimationFrame(tick)}
 toggle.onclick=()=>{running=!running;toggle.textContent=running?'Pause':'Animer';stamp=0;if(running)requestAnimationFrame(tick)};
 toggle.textContent=running?'Pause':'Animer';planet.onchange=len.oninput=update;update();if(running)requestAnimationFrame(tick);
}
