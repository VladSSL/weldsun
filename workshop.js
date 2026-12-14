'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),world=$('world'),pins=$('pins'),hint=$('hint'),detail=$('detail'),list=$('list');
const movable=new URLSearchParams(location.search).get('mode')==='drag';
document.body.classList.toggle('movable',movable);
const icons={
restore:'M3 4v6h6M3 10a9 9 0 1 1 2.5 8.4',
hand:'M8 12V4a1.5 1.5 0 0 1 3 0v6-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6c0 5-3 8-7 8-3 0-5-1-7-4l-3-5c-1-2 1-3.5 3-2l2 2Z',
catalog:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
original:'M3 7h4l2-3h6l2 3h4q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
scene:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10',
visibility:'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
hide:'M3 3l18 18M9 5.5Q16 3 22 12l-3 4M5 8l-3 4q6 9 14 6M10 10a3 3 0 0 0 4 4',
full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
shrink:'M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',
reset:'M3 12h4M17 12h4M12 3v4M12 17v4M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z M12 12h.01',
close:'M6 6l12 12M6 18 18 6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
function tool(id,k=id,title=$(id).getAttribute('aria-label')){
 const b=$(id);b.innerHTML=icon(k);b.setAttribute('aria-label',title);b.title=title;
}
for(const b of document.querySelectorAll('button:not(#compare)'))tool(b.id,b.id==='dismiss'?'close':b.id);
let v=-1,W,H,w,h,sx,sy,x,y,z=1,selected=-1,real=false,markers=true,hover=-1,timer;
const clamp=(a,b,c)=>Math.max(b,Math.min(a,c)), data=i=>{
 const raw=parts[i][v+3];
 if(i!==4||real)return raw;
 const [dx,dy]=offset();
 return [raw[0]+dx,raw[1]+dy,raw[2],raw[3]];
};
const piece=$('piece'),restore=$('restore');
// Distances from the initial position to the four limits of the workbench.
const bounds=[[138,1280,82,393],[47,656,179,868]];
let left=0,down=0,hold=null;
function offset(){
 if(real)return [0,0];
 const [l,r,t,b]=bounds[v];
 return [left*(left<0?l:r),down*(down<0?t:b)]
}
function position(dx,dy){
 const [l,r,t,b]=bounds[v];
 left=clamp(dx/(dx<0?l:r),-1,1);
 down=clamp(dy/(dy<0?t:b),-1,1);
 place();
}
function place(){
 const [dx,dy]=offset();
 piece.style.transform='translate3d('+dx+'px,'+dy+'px,0)';
 restore.hidden=!(left||down)
}
function dismiss(){
 if(detail.open)finishFlight();document.body.classList.remove("cabinet-away");
 selected=-1;if(detail.open)detail.close();document.body.classList.remove('inspect');$('zoom').style.bottom='';
}
function drop(cancel=false){
 if(!hold)return;
 const old=hold;hold=null;
 document.body.classList.remove('held');
 if(cancel)position(old.dx,old.dy);
 draw();
}
restore.onclick=()=>{
 piece.classList.add('returning');
 position(0,0);
 home();
 setTimeout(()=>piece.classList.remove('returning'),400)
};
const pin=[],items=[];
parts.forEach(([name,desc,major,,,[cx,cy,width]],i)=>{
 let b=document.createElement('button');b.className='pin'+(major?'':' minor');b.dataset.id=i;b.setAttribute('aria-label',name);
 if(i===4&&movable)b.innerHTML=icon('hand');b.onfocus=()=>{if(b.matches(':focus-visible'))show(i)};b.onblur=clear;
 b.onclick=e=>{if(!e.detail)inspect(i)};pins.append(b);pin.push(b);
 let row=document.createElement('button'),thumbnail=document.createElement('span'),s=63/width;
 thumbnail.className='thumb';thumbnail.style.backgroundImage='url(original.jpeg)';
 thumbnail.style.backgroundSize=1680*s+'px auto';thumbnail.style.backgroundPosition=(31-cx*s)+'px '+(22-cy*s)+'px';
 row.append(thumbnail,name);row.onclick=()=>{list.close();inspect(i)};$('items').append(row);items.push(row)
});
function clear(){if(hover>=0)illuminate(-1);if(hover>=0)pin[hover].classList.remove('over');hover=-1;hint.hidden=true}
function show(i,px,py){
 if(i<0||selected>=0||list.open){clear();return}
 if(i===hover)return;
 clear();hover=i;illuminate(i);pin[i].classList.add('over');
 const [a,b]=data(i);let cx=x+sx*z*a,cy=y+sy*z*b;
 if(px!=null&&i!==4&&Math.hypot(cx-px,cy-py)>85){cx=px;cy=py}
 hint.textContent=i===4&&!real&&movable?'Перетащите шкаф управления':parts[i][0];hint.hidden=false;
 hint.style.left=clamp(cx-hint.offsetWidth/2,8,W-hint.offsetWidth-8)+'px';
 hint.style.top=clamp(cy>73?cy-hint.offsetHeight-24:cy+22,7,H-hint.offsetHeight-6)+'px'
}
function layout(){
 if(detail.classList.contains("leaving"))dismiss();else if(detail.open)finishFlight();drop(true);touches.clear();clear();W=stage.clientWidth;H=stage.clientHeight;
 v=real?2:W/H>1.07?0:1;
 const [,iw,ih]=views[v],file=['bench.png','bench-tall.png','original.jpeg'][v];w=iw;h=ih;
 piece.hidden=real;piece.classList.toggle('tall',v===1);place();
 pin[4].setAttribute('aria-label',real||!movable?'Шкаф управления':'Переместить шкаф управления');
 $('photo').src=file;$('back').style.backgroundImage='url('+file+')';
 document.body.classList.toggle('real',real);
 $('original').setAttribute('aria-pressed',real);
 tool('original',real?'scene':'original',real?'В мастерскую':'Исходное фото');
 $('compare').innerHTML=icon('catalog')+'Все детали';
 world.style.width=w+'px';world.style.height=h+'px';
 $('regions').setAttribute('viewBox','0 0 '+w+' '+h);
 $('regions').innerHTML=[2,9,10,0,1,3,4,5,6,7,8,11,12,13,14,15].filter(i=>!movable||i!==4||real).map(i=>data(i)[3].split('/').map(p=>'<polygon data-id="'+i+'" points="'+p+'"/>').join('')).join('');
 const ratio=W/H/(w/h);
 sx=sy=Math.min(W/w,H/h);
 if(!real){
   if(ratio<1){sx*=Math.min(1/ratio,v?1.095:1.155);sy=Math.min(H/h,sx*1.14)}
   else{sy*=Math.min(ratio,v?1.156:1.115);sx=Math.min(W/w,sy*(v?1.22:1.15))}
 }
 if(!real){const c=v?[307,518]:[434,343];pin[5].dataset.anchor=c.join(',')}else delete pin[5].dataset.anchor;setupScene();
 if(selected<0)home(false);else{z=1;x=(W-w*sx)/2;y=(H-h*sy)*(v===1 ? .105 : .5);draw()}
}
function draw(smooth=false){
 clear();clearTimeout(timer);
 let a=w*sx*z,b=h*sy*z;
 x=a<=W?(W-a)/2:clamp(x,W-a,0);
 y=b<=H?(H-b)/2:clamp(y,H-b,0);
 world.classList.toggle('move',smooth);
 world.style.transform='translate('+x+'px,'+y+'px) scale('+sx*z+','+sy*z+')';
 stage.style.cursor=z>1.01?'grab':'default';
 for(let i=0;i<parts.length;i++){
   const [u,t]=pin[i].dataset.anchor?pin[i].dataset.anchor.split(',').map(Number):data(i),px=x+sx*z*u,py=y+sy*z*t;
   pin[i].style.left=px+'px';pin[i].style.top=py+'px';
   const [ax,ay]=data(4),[hw,hh]=v?[110,167]:[120,180];
   const covered=movable&&!real&&i!==4&&Math.abs(u-ax)<hw&&Math.abs(t-ay)<hh;
   pin[i].hidden=covered||px<6||px>W-6||py<6||py>H-6;
 }
 pins.hidden=true;
 const reveal=()=>{pins.hidden=!markers||selected>=0};
 if(smooth&&selected<0)timer=setTimeout(reveal,425);else reveal();
 $('minus').disabled=z<=1.001;$('minus').style.opacity=z<=1.001?'.46':'1';
 $('plus').disabled=z>=maxZoom();$('plus').style.opacity=z>=maxZoom()?'.46':'1';

}
function home(smooth=true){
 dismiss();z=1;x=(W-w*sx)/2;y=(H-h*sy)*(v===1 ? .105 : .5);draw(smooth);
}
function maxZoom(){return Math.max(4.5,3.2/sx)}
function inspect(i){
 if(detail.classList.contains('leaving'))return;
 finishFlight();
 const opening=!detail.open;
 selected=(i+parts.length)%parts.length;
 clear();pins.hidden=true;
 $('part').textContent=parts[selected][0];$('desc').textContent=parts[selected][1];
 productImage(selected);
 document.body.classList.add('inspect');
 if(!detail.open)detail.showModal();
 panel.scrollTop=0;
 document.body.classList.toggle('cabinet-away',selected===4&&!real);
 if(opening)transitionPart();
 else if(!reduceMotion.matches&&!document.body.classList.contains('still')){
  $('product').firstElementChild.animate([{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{duration:230});
 }
}
detail.oncancel=e=>{e.preventDefault();returnPart()};
detail.onclick=e=>{if(e.target===detail)returnPart()};
function zoom(f,px=W/2,py=H/2,smooth=true){if(hold)return;
 const old=z;z=clamp(z*f,1,maxZoom());
 if(z===1&&selected>=0){home(smooth);return}
 x=px-(px-x)*z/old;y=py-(py-y)*z/old;draw(smooth);
}
$('reset').onclick=()=>home();$('close').onclick=()=>returnPart();
$('prev').onclick=()=>inspect(selected-1);$('next').onclick=()=>inspect(selected+1);
$('plus').onclick=()=>zoom(1.38);$('minus').onclick=()=>zoom(1/1.38);
$('original').onclick=()=>{real=!real;layout()};
$('catalog').onclick=()=>{
 clear();items.forEach((b,i)=>b.setAttribute('aria-current',i===selected));list.showModal();
 if(selected>=0)items[selected].scrollIntoView({block:'center'});else list.scrollTop=0;
};
$('compare').onclick=()=>{
 const index=selected;dismiss();draw();$('catalog').click();
 items[index].setAttribute('aria-current','true');
 items[index].scrollIntoView({block:'center'});
};
$('dismiss').onclick=()=>list.close();
list.onclick=e=>{if(e.target===list){let b=list.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)list.close()}};
$('visibility').onclick=()=>{
 markers=!markers;
 clear();pins.hidden=!markers||selected>=0;$('visibility').setAttribute('aria-pressed',markers);
 tool('visibility',markers?'visibility':'hide',markers?'Скрыть метки':'Показать метки')
};
function fullscreen(){
 let on=!!(document.fullscreenElement||document.webkitFullscreenElement);
 tool('full',on?'shrink':'full',on?'Выйти из полноэкранного режима':'На весь экран');
}
function hideFull(){$('full').hidden=true;$('view').querySelector('i').hidden=true}
if(!(document.fullscreenEnabled||document.webkitFullscreenEnabled))hideFull();
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
 }catch{hideFull()}
};
document.addEventListener('fullscreenchange',fullscreen);document.addEventListener('webkitfullscreenchange',fullscreen);
const touches=new Map();
let start,drag=false,pick=-1;
function gesture(){
 let [a,b]=touches.values();
 return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,1]
}
function begin(){start={g:gesture(),x,y,z}}
const target=e=>Number(e.target.dataset.id??-1);
stage.onpointerdown=e=>{
 if(e.button!==0)return;
 clear();pick=target(e);stage.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);drag=touches.size>1;
 if(drag)drop();
 if(movable&&!drag&&!real&&pick===4){
  const [dx,dy]=offset();
  hold={dx,dy,px:e.clientX,py:e.clientY};
  piece.classList.remove('returning');
  dismiss();draw();
  document.body.classList.add('held')
 }
 begin()
};
stage.onpointermove=e=>{
 if(!touches.has(e.pointerId)){if(e.pointerType==='mouse'&&!touches.size)show(target(e),e.clientX,e.clientY);return}
 touches.set(e.pointerId,[e.clientX,e.clientY]);const [a,b,d]=gesture(),[p,q,r]=start.g;
 if(!drag&&Math.hypot(a-p,b-q)<(hold?3:8))return;
 if(hold){
  drag=true;
  const [cx,cy]=parts[4][v+3];
  const dx=hold.dx+(a-hold.px)/(sx*z),dy=hold.dy+(b-hold.py)/(sy*z);
  // Keep a grip area visible even when the scene is manually magnified.
  const mx=Math.min(92,72*sx*z),my=Math.min(110,96*sy*z);
  position(clamp(dx,(mx-x)/(sx*z)-cx,(W-mx-x)/(sx*z)-cx),
           clamp(dy,(my-y)/(sy*z)-cy,(H-my-y)/(sy*z)-cy));
  return
 }
 drag=true;if(!movable&&touches.size===1&&z===1)return;z=clamp(start.z*d/r,1,maxZoom());x=a-(p-start.x)*z/start.z;y=b-(q-start.y)*z/start.z;draw();stage.style.cursor='grabbing'
};
stage.onpointerup=e=>{
 if(!touches.delete(e.pointerId))return;
 if(hold){drop();return}if(touches.size){begin();return}
 if(!drag){
   if(pick===-2)$('lampToggle').click();else if(pick>=0)inspect(pick);else if(selected>=0){dismiss();draw()}
 }else stage.style.cursor=z>1?'grab':'default';
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(touches.delete(e.pointerId)){drop(true);drag=true;if(touches.size)begin()}};
stage.onpointerleave=clear;
window.addEventListener('blur',()=>{touches.clear();drop(true)});
stage.addEventListener('wheel',e=>{
 e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-140,140)*(e.ctrlKey ? .012 : .0025)),e.clientX,e.clientY,false)
},{passive:false});
window.addEventListener('keydown',e=>{
 if(list.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(detail.open&&!['ArrowLeft','ArrowRight'].includes(e.key))return;
 if(hold){if(e.key==='Escape'){touches.clear();drop(true)}return}
 if(movable&&!real&&e.target===pin[4]&&e.key.startsWith('Arrow')){
  e.preventDefault();const [dx,dy]=offset(),step=e.shiftKey?50:14;
  position(dx+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),dy+step*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
  draw();pin[4].focus({preventScroll:true});return
 }
 switch(e.key){
 case 'Escape':case '0':home();break;
 case 'ArrowLeft':inspect(selected<0?parts.length-1:selected-1);break;
 case 'ArrowRight':inspect(selected+1);break;
 case '+':case '=':zoom(1.38);break;
 case '-':zoom(1/1.38);break;
 default:return}
 e.preventDefault()
});
window.addEventListener('resize',()=>{if(stage.clientWidth!==W||stage.clientHeight!==H)layout()});
