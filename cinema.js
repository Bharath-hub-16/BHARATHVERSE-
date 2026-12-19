(()=>{
 const one=s=>document.querySelector(s);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const progress=document.createElement('div');
 progress.className='scroll-line';
 document.body.append(progress);
 const homeEl=one('#home'),heading=one('#contact h2'),hill=one('.horizon'),work=one('#projects');
 const copy=one('#copy'),notice=one('#copied');
 let clear;
 copy.onclick=async()=>{
  const address=one('.mail');
  try{
   await navigator.clipboard.writeText(address.textContent);
   notice.textContent='Email copied';
  }catch{
   const range=document.createRange();range.selectNodeContents(address);
   const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
   notice.textContent='Email selected. Use Copy to save it.';
  }
  clearTimeout(clear);clear=setTimeout(()=>notice.textContent='',2600);
 };
 const phone=matchMedia('(max-width:860px)');
 const reel=one('#reel'),count=one('.reel-controls output');
 const [prev,next]=document.querySelectorAll('.reel-controls button');
 const records=[...document.querySelectorAll('.record')];
 const portrait=one('.portrait img');
 const posters=[...document.querySelectorAll('.poster')];
 posters.forEach((poster,i)=>{
  const bar=document.createElement('span');bar.className='spark';poster.append(bar);
  function light(){
   if(phone.matches)return;
   work.style.setProperty('--lamp',[17,50,83][i]+'%');
   work.style.setProperty('--aura',['#61250f','#073c40','#46112f'][i]);
  }
  poster.addEventListener('pointerenter',light);
  poster.addEventListener('focus',light);
 });
 let selected=-1;
 function updateReel(){
  if(!phone.matches){
   selected=-1;
   posters.forEach(p=>p.classList.remove('current'));
   return;
  }
  const stride=posters[1].offsetLeft-posters[0].offsetLeft;
  if(!stride)return;
  const i=Math.max(0,Math.min(posters.length-1,Math.round(reel.scrollLeft/stride)));
  if(i===selected)return;
  selected=i;
  posters.forEach((p,j)=>p.classList.toggle('current',i===j));
  prev.disabled=i===0;
  next.disabled=i===posters.length-1;
  const number=n=>String(n).padStart(2,'0');
  count.textContent=number(i+1)+' / '+number(posters.length);
  work.style.setProperty('--step',i*100+'%');
  work.style.setProperty('--tone',getComputedStyle(posters[i]).getPropertyValue('--tone'));
 }
 function stepBy(delta){
  const target=posters[selected+delta];
  if(target)reel.scrollTo({left:target.offsetLeft-posters[0].offsetLeft,behavior:motion.matches?'instant':'smooth'});
 }
 prev.onclick=()=>stepBy(-1);
 next.onclick=()=>stepBy(1);
 reel.addEventListener('scroll',updateReel,{passive:true});
 addEventListener('resize',updateReel);
 updateReel();
 const nameTitle=one('.lead h1');
 function fitName(){
  const width=nameTitle.parentElement.clientWidth;
  if(width && nameTitle.offsetWidth)nameTitle.style.transform='scaleX('+width/nameTitle.offsetWidth+')';
 }
 fitName();
 window.addEventListener('resize',fitName);
 document.fonts?.ready.then(fitName);

 function entrance(){
  if(motion.matches||scrollY>innerHeight*.3||location.hash==='#resume')return;
  const timing={duration:900,easing:'cubic-bezier(.18,.8,.25,1)',fill:'backwards'};
  if(phone.matches){
   nameTitle.animate([{backgroundPosition:'110% 50%'},{backgroundPosition:'-30% 50%'}],{duration:1500,easing:'ease-out'});
   portrait.animate([{transform:'scale(1.07)'},{transform:'scale(1)'}],{duration:1350,easing:timing.easing});
  }
  [one('.lead .tag'),one('.lead p'),one('.lead .actions'),one('header .base')].forEach((e,i)=>{
   e.animate([{opacity:0,translate:'0 15px'},{opacity:1,translate:'0 0'}],{...timing,delay:100+i*90});
  });
 }
 one('dialog').addEventListener('close',entrance);
 homeEl.addEventListener('pointermove',e=>{
  if(motion.matches||e.pointerType!=='mouse')return;
  nameTitle.style.setProperty('--shine',100-e.clientX/innerWidth*160+'%');
 });
 homeEl.addEventListener('pointerleave',()=>nameTitle.style.removeProperty('--shine'));
 const clamp01=v=>Math.min(1,Math.max(0,v));
 let pending=false;
 function scrollScene(){
  pending=false;
  progress.style.transform='scaleX('+clamp01(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
  if(motion.matches)return;
  if(phone.matches){
   const t=clamp01(scrollY/innerHeight);
   nameTitle.style.setProperty('--shine',(50-t*145)+'%');
   portrait.style.transform='translateY('+t*4+'%) scale('+(1+t*.09)+')';
   for(const row of records)row.style.setProperty('--line',clamp01((innerHeight-row.getBoundingClientRect().top)/(innerHeight*.48)));
  }else if(portrait.style.transform){
   portrait.style.removeProperty('transform');
   nameTitle.style.removeProperty('--shine');
  }
  const rect=hill.getBoundingClientRect();
  const offset=clamp01((innerHeight-rect.top)/(innerHeight+rect.height));
  hill.style.setProperty('--drift',(offset*12-6)+'%');
  for(const poster of posters){
   const b=poster.getBoundingClientRect();
   poster.style.setProperty('--pan',(26+clamp01((innerHeight-b.top)/(innerHeight+b.height))*31)+'%');
  }
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(scrollScene)}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();
 if(!motion.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    const e=entry.target;
    observer.unobserve(e);
    const index=e.matches('.poster,.record')&&innerWidth>860?[...e.parentElement.children].indexOf(e):0;
    e.animate([{opacity:0,translate:'0 38px',clipPath:'inset(0 0 55% 0)'},{opacity:1,translate:'0 0',clipPath:'inset(0)'}],
     {duration:830,delay:index*100,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
   }
  },{threshold:.08});
  document.querySelectorAll('.work-head,.poster,.bio,.record,.address').forEach(e=>observer.observe(e));
 }
 // Sample the title into a field of independent embers. The real heading stays accessible.
 if(matchMedia('(forced-colors:active)').matches)return;
 const canvas=document.createElement('canvas'),pen=canvas.getContext('2d');
 if(!pen)return;
 canvas.setAttribute('aria-hidden','true');
 heading.append(canvas);
 const ignite=one('#ignite');
 let optedIn=!motion.matches;
 if(phone.matches||motion.matches)ignite.hidden=false;
 ignite.textContent=optedIn?'Replay sparks':'Play sparks';
 let points=[],w,h,active=false,frame=0,epoch=0,mouse=null,last=0;
 function build(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);pen.setTransform(ratio,0,0,ratio,0,0);
  const stamp=document.createElement('canvas');
  stamp.width=960;stamp.height=230;
  const ink=stamp.getContext('2d');
  ink.font='1000 162px Arial, sans-serif';ink.textAlign='center';ink.textBaseline='middle';
  ink.fillText("LET’S TALK",480,124,840);
  const pixels=ink.getImageData(0,0,960,230).data;
  points=[];
  for(let y=0;y<230;y+=3)for(let x=0;x<960;x+=3){
   if(pixels[4*(y*960+x)+3]<110)continue;
   const tx=x*w/960,ty=y*h/230;
   points.push({tx,ty,x:tx,y:ty,vx:0,vy:0,dx:(Math.random()-.5)*w*.5,dy:(Math.random()-.5)*h,
    lag:Math.random()*.26+x/2500,color:Math.random()<.065?'#ff8457':(y>151?'#e8bea1':'#fff5df')});
  }
  if(!points.length)return;
  heading.classList.add('formed');wake();
 }
 function wake(){if(active&&!frame)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0;
  if(!active)return;
  if(!epoch)epoch=now;
  const t=(now-epoch)/1000,dt=Math.min(2,Math.max(.25,(now-last)/16.67));last=now;
  const radius=Math.min(110,w*.16),size=Math.max(1.05,w/960*2.68);
  pen.clearRect(0,0,w,h);
  let moving=false;
  for(const p of points){
   const scatter=(1-clamp01((t-p.lag)/1.05))**3;
   let fx=0,fy=0;
   if(mouse){
    const dx=p.tx-mouse.x,dy=p.ty-mouse.y,d=Math.hypot(dx,dy)||1;
    const force=radius*.48*Math.max(0,1-d/radius)**2;
    fx=force*dx/d;fy=force*dy/d;
   }
   p.vx=(p.vx+(p.tx+fx-p.x)*.095*dt)*(.77**dt);
   p.vy=(p.vy+(p.ty+fy-p.y)*.095*dt)*(.77**dt);
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(Math.abs(p.vx)+Math.abs(p.vy)>.015)moving=true;
   pen.fillStyle=Math.abs(fx)+Math.abs(fy)>1?'#ff492a':p.color;
   pen.fillRect(p.x+p.dx*scatter,p.y+p.dy*scatter,size,size);
  }
  if(t<1.6||moving)wake();
 }
 function release(){mouse=null;wake()}
 canvas.onpointermove=canvas.onpointerdown=e=>{
  const r=canvas.getBoundingClientRect();mouse={x:e.clientX-r.left,y:e.clientY-r.top};wake();
 };
 canvas.onpointerleave=canvas.onpointercancel=release;
 canvas.onpointerup=e=>{if(e.pointerType!=='mouse')release()};
 function replay(){
  optedIn=true;epoch=last=0;mouse=null;active=true;
  ignite.textContent='Replay sparks';
  if(!points.length)build();
  wake();
 }
 ignite.onclick=replay;
 heading.addEventListener('click',replay);
 function inView(visible){
  if(visible&&!active&&optedIn){
   if(phone.matches&&!motion.matches)epoch=last=0;
   active=true;
   if(!points.length)build();
   wake();
  }else if(!visible){
   active=false;mouse=null;last=0;
  }
 }
 if(window.IntersectionObserver){
  new IntersectionObserver(([e])=>inView(e.isIntersecting),{threshold:.35}).observe(heading);
 }else{
  const check=()=>{const r=heading.getBoundingClientRect();inView(r.top<innerHeight&&r.bottom>0)};
  addEventListener('scroll',check,{passive:true});check();
 }
 addEventListener('resize',()=>{if(points.length&&(w!==canvas.clientWidth||h!==canvas.clientHeight))build()});
})();
