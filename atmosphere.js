'use strict';
const body=document.body, ns='http://www.w3.org/2000/svg';
const make=(tag,id,parent,before=null)=>{
 const e=document.createElement(tag);e.id=id;parent.insertBefore(e,before);return e;
};
const sky=make('div','sky',world,$('regions')),outdoors=make('div','outdoors',sky);
const field=make('canvas','particles',world,$('regions')),ctx=field.getContext('2d');
const lightBeam=make('div','daylight',world,$('regions'));
const lamp=make('div','lighting',world,$('regions'));
const hmi=make('div','monitor',world,$('regions'));
[sky,field,lamp,hmi].forEach(e=>e.setAttribute('aria-hidden','true'));
const atmosphere=make('div','atmosphere',document.querySelector('main'),detail);
atmosphere.className='tools glass';
atmosphere.innerHTML='<button id="lampToggle"></button><i></i><button id="sound"></button><i></i><button id="motion"></button>';
Object.assign(icons,{
 bulb:'M9 17h6M10 21h4M9 17c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9M12 17v-6M10 9l2 2 2-2',
 night:'M9 17h6M10 21h4M9 17c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9M2 2l20 20',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
 pause:'M6 5h4v14H6zM14 5h4v14h-4z',play:'M7 4l12 8-12 8Z'
});
function toggleButton(id,state,a,b,titleOn,titleOff){
 tool(id,state?a:b,state?titleOn:titleOff);$(id).setAttribute('aria-pressed',String(state));
}
let lit=true,playing=!reduceMotion.matches,audible=false;
function setLighting(next){
 lit=next;
 body.classList.toggle('unlit',!lit);
 toggleButton('lampToggle',lit,'bulb','night','Выключить лампу','Включить лампу');
}
$('lampToggle').onclick=()=>{setLighting(!lit);switchSound()};
function updateMotion(){
 body.classList.toggle('still',!playing);
 toggleButton('motion',playing,'pause','play','Остановить анимацию','Включить анимацию');
 if(!playing)resetParallax();
 requestFrame()
}
$('motion').onclick=()=>{playing=!playing;updateMotion()};
reduceMotion.addEventListener?.('change',()=>{playing=!reduceMotion.matches;updateMotion()});
function soundButton(){
 toggleButton('sound',audible,'sound','mute','Выключить звук цеха','Включить звук цеха');
}
// The screen is a small, animated illustration in the same plane as the existing glass.
hmi.innerHTML=`<div id="readout"><svg viewBox="0 0 240 100">
<defs><linearGradient id="lcd"><stop stop-color="#19495a"/><stop offset="1" stop-color="#102d40"/></linearGradient>
<linearGradient id="screen-glint"><stop stop-color="white" stop-opacity="0"/><stop offset=".52" stop-color="white" stop-opacity=".11"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs>
<rect width="240" height="100" fill="url(#lcd)"/>
<g class="boot">
<rect width="240" height="17" fill="#0d222e"/><rect x="7" y="5" width="38" height="6" rx="2" fill="#ff8c38"/>
<circle cx="227" cy="8" r="4" fill="#64ffba" class="index"/>
<path d="M10 73a32 32 0 1 1 64 0M93 73a32 32 0 1 1 64 0" fill="none" stroke="#356578" stroke-width="6"/>
<path d="M10 73a32 32 0 0 1 47-28M93 73a32 32 0 0 1 54-23" fill="none" stroke="#54e1e8" stroke-width="6"/>
<g font-family="Arial,sans-serif" font-weight="bold" font-size="22" text-anchor="middle" fill="#dbfcff"><text x="42" y="75">120</text><text x="125" y="75">0.4</text></g>
<g fill="#3894a9"><rect x="176" y="28" width="54" height="10" rx="3"/><rect x="176" y="45" width="54" height="10" rx="3"/></g>
<rect x="176" y="62" width="54" height="14" rx="4" fill="#fc883b"/>
<rect x="10" y="87" width="220" height="5" fill="#336174"/><g transform="translate(10,87)"><rect class="meter" width="220" height="5" fill="#62e1ed"/></g>
<path class="sweep" d="M0 0h100l60 100H60z" fill="url(#screen-glint)"/></g></svg></div>`;
function lampGraphic(){
 const [lx,ly,tilt,sw,lh,bx,by]=v?[750,89,17,34,8,790,184]:[1390,81,14,38,8,1442,175];
 const [ex,ey]=v?[750,421]:[1380,411];
 const rim=v?'M717 79Q729 37 754 43Q785 47 783 99Q754 95 717 79Z':'M1354 71Q1366 28 1392 36Q1424 40 1427 91Q1399 85 1354 71Z';
 lamp.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%">
 <defs>
 <radialGradient id="warm"><stop stop-color="#ffe3ae" stop-opacity=".48"/><stop offset=".41" stop-color="#ffb447" stop-opacity=".24"/><stop offset="1" stop-color="#ff8b16" stop-opacity="0"/></radialGradient>
 <radialGradient id="shade"><stop stop-color="#151e2a" stop-opacity=".84"/><stop offset=".48" stop-color="#101b2a" stop-opacity=".68"/><stop offset="1" stop-color="#0a1624" stop-opacity="0"/></radialGradient>
 <radialGradient id="inside"><stop stop-color="#3e4041"/><stop offset=".72" stop-color="#242524"/><stop offset="1" stop-color="#101212"/></radialGradient>
 <filter id="soft"><feGaussianBlur stdDeviation="1.3"/></filter>
 </defs>
 <g id="lampOn">
 <ellipse cx="${lx}" cy="${ly}" rx="98" ry="59" fill="url(#warm)" opacity=".54"/>
 <ellipse cx="${bx-38}" cy="${by-6}" rx="202" ry="86" fill="url(#warm)" opacity=".46"/>
 <ellipse cx="${ex}" cy="${ey}" rx="334" ry="183" fill="url(#warm)" opacity=".29"/>
 </g>
 <g id="lampOff">
 <rect width="100%" height="100%" fill="#061432" opacity=".11"/>
 <ellipse cx="${bx-47}" cy="${by-17}" rx="243" ry="133" fill="url(#shade)" />
 <ellipse cx="${ex}" cy="${ey}" rx="425" ry="286" fill="url(#shade)" opacity=".57"/>
 </g>
 <g id="shadeOff" filter="url(#soft)">
 <path d="${rim}" fill="#131618" opacity=".8"/>
 <g transform="translate(${lx} ${ly}) rotate(${tilt})">
 <ellipse cy="1" rx="${sw+2}" ry="${lh+2}" fill="url(#inside)"/>
 <ellipse cy="4" rx="12" ry="7.5" fill="#5b5c5a"/>
 <ellipse cy="0" rx="${sw+1}" ry="${lh+1}" fill="none" stroke="#121414" stroke-width="2"/>
 </g></g>
 <ellipse class="switch-face" cx="${lx}" cy="${ly-14}" rx="53" ry="44" data-id="-2"><title>Настольная лампа</title></ellipse></svg>`;
}
const dust=Array.from({length:112},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
let scaleField=1;
function setupScene(){
 resetParallax();body.classList.toggle('tall-mode',v===1);
 if(real){requestFrame();return}
 const windowShape=v?'M0 0H251V116L0 271Z':'M0 0H443V126L0 205Z';
 sky.style.clipPath="path('"+windowShape+"')";
 outdoors.style.backgroundImage=v?'url(bench-tall.png)':'url(bench.png)';
 lampGraphic();
 $('readout').style.transform=v?'matrix(.465,-.149,.268,.34,331,514)':'matrix(.452,-.075,.325,.40,469,342)';
 pin[5].style.marginLeft='0';
 scaleField=Math.min(1.45,Math.max(.85,window.devicePixelRatio*W/w));
 field.width=w*scaleField;field.height=h*scaleField;
 ctx.setTransform(scaleField,0,0,scaleField,0,0);
 requestFrame()
}
let mx=0,my=0,tx=0,ty=0,frame=0,last=0,time=0;
function resetParallax(){
 tx=ty=mx=my=0;stage.style.transform='';outdoors.style.transform=''
}
stage.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||real||!playing||hold||z>1.001||touches.size)return;
 tx=event.clientX/W*2-1;ty=event.clientY/H*2-1
});
stage.addEventListener('pointerleave',()=>{tx=ty=0});
function requestFrame(){
 if(!frame&&!real&&!document.hidden) frame=requestAnimationFrame(renderScene);
}
function renderScene(now){
 frame=0;if(real||document.hidden)return;
 if(playing&&now-last<30){requestFrame();return}
 const delta=Math.min(.06,(now-last)*.001);last=now;
 if(playing&&!detail.open&&!list.open){
  time+=delta;
  if(z>1.001||hold)tx=ty=0;
  const k=1-Math.exp(-delta*6);
  mx+=(tx-mx)*k;my+=(ty-my)*k;
  // Three depth planes: the window, workbench and foreground particles.
  const depth=Math.min(1,W/900);
  stage.style.transform='perspective(1800px) translate3d('+(-mx*4*depth)+'px,'+(-my*3*depth)+'px,0) rotateY('+(mx*.46)+'deg) rotateX('+(-my*.36)+'deg) scale(1.016)';
  outdoors.style.transform='translate3d('+(mx*3.5)+'px,'+(my*2.4)+'px,0)';
 }
 if((detail.open||list.open)&&playing){requestFrame();return}
 ctx.clearRect(0,0,w,h);
 // Window light and floating motes sit above the surface, not on the window.
 for(const [a,b,c,d] of dust){
  const py=70+b*(v?1010:667)+22*Math.sin(.31*time+d)+9*Math.cos(.48*time+a*9)-my*c*19;
  const px=(v?18:72)+a*(v?504:724)+b*(v?220:437)+17*Math.sin(time*.24+d*1.6)-mx*c*24;
  if(px<(v?257:449)&&py<(v?286-.62*px:220-.18*px))continue;
  const alpha=(.29+.25*Math.sin(time*.88+d))*(1-.52*b);
  const size=.55+c*1.33;
  ctx.fillStyle='rgba(255,238,189,'+alpha+')';
  ctx.beginPath();ctx.arc(px,py,size,0,2*Math.PI);ctx.fill();
  if(c>.73){ctx.fillStyle='rgba(255,223,145,'+alpha*.19+')';ctx.beginPath();ctx.arc(px,py,size*2.6,0,2*Math.PI);ctx.fill()}
 }
 if(playing)requestFrame()
}
// Procedural room tone: low motor harmonics, ventilation and occasional distant metal sounds.
let audio,master,room,noise,metalTimer,muteTimer;
function level(node,to,seconds){
 const param=node.gain,now=audio.currentTime;
 param.cancelScheduledValues(now);param.setTargetAtTime(to,now,seconds)
}
function setupAudio(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!AudioEngine)throw new Error('AudioContext');
 audio=new AudioEngine();
 master=audio.createGain();master.gain.value=0;
 const limit=audio.createDynamicsCompressor();limit.threshold.value=-14;limit.ratio.value=5;
 master.connect(limit).connect(audio.destination);
 const impulse=audio.createBuffer(2,audio.sampleRate*1.2,audio.sampleRate);
 for(let ch=0;ch<2;ch++){
  const a=impulse.getChannelData(ch);
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-6*i/a.length)
 }
 room=audio.createConvolver();room.buffer=impulse;
 const distance=audio.createGain();distance.gain.value=.43;room.connect(distance).connect(master);
 noise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate);
 const samples=noise.getChannelData(0);
 for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
 function modulate(param,amount,f){
  const l=audio.createOscillator(),g=audio.createGain();l.frequency.value=f;g.gain.value=amount;l.connect(g).connect(param);l.start()
 }
 for(const [f,amp] of [[49.9,.06],[99.8,.044],[147.6,.025],[151.6,.012],[249.4,.009],[469,.004]]){
  const o=audio.createOscillator(),g=audio.createGain();
  o.frequency.value=f;g.gain.value=amp;modulate(o.frequency,.002*f,.04+f*.0003);modulate(g.gain,amp*.22,.093+f*.00027);
  o.connect(g).connect(master);o.start()
 }
 for(const [freq,q,vol,speed] of [[175,.68,.65,.054],[480,1.8,.21,.097],[1340,1.2,.059,.14],[2860,.84,.017,.21]]){
  const n=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();
  n.buffer=noise;n.loop=true;n.playbackRate.value=.85+speed;
  filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;g.gain.value=vol;
  modulate(g.gain,vol*.22,speed);n.connect(filter).connect(g).connect(master);n.start()
 }
}
function chime(freq,vol,decay,delay=0){
 if(!audible||!audio||audio.state!=='running')return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.value=freq;g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.00001,t+decay);
 o.connect(g);g.connect(room);g.connect(master);o.start(t);o.stop(t+decay+.02)
}
function metal(){
 if(!audible||document.hidden)return;
 const pitch=.68+Math.random()*.38;
 for(const delay of [0,.31])for(const [f,a,t] of [[431,.016,.53],[829,.015,.47],[1311,.014,.29],[2261,.009,.12]])chime(f*pitch,a,t,delay);
 metalTimer=setTimeout(metal,8000+Math.random()*13500);
}
function switchSound(){chime(1200,.058,.049);chime(723,.04,.045,.018)}
async function syncSound(){
 clearTimeout(metalTimer);clearTimeout(muteTimer);
 if(audible&&!document.hidden){
  try{
   if(!audio)setupAudio();
   await audio.resume();
   if(!audible||document.hidden)return;
   level(master,.52,.22);
   metalTimer=setTimeout(metal,4500)
  }catch{audible=false;soundButton();$('sound').title='Звук недоступен в этом браузере'}
 }else if(audio){
  level(master,0,.04);
  if(document.hidden)audio.suspend();
  else muteTimer=setTimeout(()=>{if(!audible)audio.suspend()},240)
 }
}
$('sound').onclick=()=>{audible=!audible;soundButton();syncSound()};
document.addEventListener('visibilitychange',()=>{syncSound();requestFrame()});
soundButton();setLighting(true);updateMotion();layout();
