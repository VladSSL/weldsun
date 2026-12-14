// Move the actual cutout from the scene into the photo area of the dialog.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const panel=$('panel'), flight=$('flight');
let inFlight=null;
function finishFlight(){
 if(!inFlight)return;
 const previous=inFlight;
 inFlight=null;
 previous.forEach(animation=>animation.cancel());
 flight.replaceChildren();
 $('product').firstElementChild?.style.removeProperty('visibility');
 detail.classList.remove('landing','leaving');
}
function transitionPart(reverse=false){
 if(inFlight)finishFlight();
 const i=selected,art=$('product').firstElementChild;
 const complete=()=>{if(reverse){dismiss();draw()}};
 if(i<0||!art||reduceMotion.matches||document.body.classList.contains('still')||!art.animate){
  complete();return;
 }
 const [cx,cy]=data(i),bounds=world.getBoundingClientRect(),rx=bounds.width/w,ry=bounds.height/h;
 const spot=[bounds.x+rx*cx,bounds.y+ry*cy];
 if(spot[0]<0||spot[0]>W||spot[1]<0||spot[1]>H){complete();return}
 const [ax,ay]=i===4&&!real?offset():[0,0];
 const coords=data(i)[3].split('/')[0].split(' ').map(q=>q.split(',').map(Number));
 const xx=coords.map(p=>p[0]),yy=coords.map(p=>p[1]);
 const u=Math.min(...xx),t=Math.min(...yy),du=Math.max(...xx)-u,dt=Math.max(...yy)-t;
 const tw=du*rx,th=dt*ry;
 const from=[bounds.x+(u+du/2+ax)*rx,bounds.y+(t+dt/2+ay)*ry];
 const r=art.getBoundingClientRect(),to=[r.x+r.width/2,r.y+r.height/2];
 // Work in viewport coordinates so the path also follows a panned or zoomed table.
 const source=document.createElement('div'),dest=document.createElement('div');
 source.className=dest.className='airborne';
 const img=document.createElement('div');
 const file=i===4?views[v][0]:$('photo').getAttribute('src');
 img.style.cssText='width:100%;height:100%;background:url('+file+') '+(-u*rx)+'px '+(-t*ry)+'px / '+bounds.width+'px '+bounds.height+'px no-repeat;clip-path:polygon('+coords.map(([a,b])=>(a-u)*rx+'px '+(b-t)*ry+'px').join(',')+')';
 source.append(img);
 const image=art.cloneNode(true);
 image.querySelector('clipPath').id='aircut';
 image.querySelector('image').setAttribute('clip-path','url(#aircut)');
 dest.append(image);
 for(const [node,width,height] of [[source,tw,th],[dest,r.width,r.height]]){
  Object.assign(node.style,{width:width+'px',height:height+'px',left:-width/2+'px',top:-height/2+'px'});
  flight.append(node);
 }
 art.style.visibility='hidden';
 detail.classList.add(reverse?'leaving':'landing');
 const ms=reverse?510:710,animations=[];
 const add=(node,frames)=>animations.push(node.animate(frames,{duration:ms,easing:'linear',direction:reverse?'reverse':'normal',fill:'both'}));
 const dx=to[0]-from[0],dy=to[1]-from[1],lift=Math.min(104,H*.112,from[1]*.52);
 const natural=Math.max(tw,th),target=Math.max(r.width,r.height)*.8;
 // A short lift, an arcing flight, then a soft landing. Both images keep their aspect ratios.
 const curve=(isDest)=>{
  const frames=[];
  for(let k=0;k<=50;k++){
   const q=k/50,tt=clamp((q-.10)/.85,0,1),f=tt*tt*(3-2*tt),arc=Math.sin(q*Math.PI);
   const px=from[0]+dx*f+Math.min(32,W*.035)*arc*(dx<0?1:-1);
   const py=from[1]+dy*f-lift*arc;
   const mid=clamp((q-.28)/.30,0,1),blend=mid*mid*(3-2*mid);
   const size=natural+(target-natural)*f+arc*Math.min(65,target*.38);
   const s=size/(isDest?target:natural);
   frames.push({transform:'translate3d('+px+'px,'+py+'px,0) scale('+s+')',
    opacity:isDest?blend:1-blend,offset:q,
    filter:'drop-shadow(0 '+(arc*14)+'px '+(arc*13)+'px rgba(0,0,0,'+(arc*.48)+'))'});
  }
  return frames;
 };
 add(source,curve(false));add(dest,curve(true));
 add(panel,[{opacity:0,transform:'translateY(14px)',offset:0},{opacity:0,transform:'translateY(14px)',offset:.24},{opacity:1,transform:'translateY(0)',offset:.79},{opacity:1,transform:'translateY(0)'}]);
 add($('info'),[{opacity:0,offset:0},{opacity:0,offset:.52},{opacity:1,offset:.94},{opacity:1}]);
 inFlight=animations;
 animations[0].finished.then(()=>{if(inFlight===animations){finishFlight();complete()}},()=>{});
}
function returnPart(){
 if(detail.classList.contains('leaving'))return;
 if(inFlight){finishFlight();dismiss();draw();return}
 transitionPart(true);
}
