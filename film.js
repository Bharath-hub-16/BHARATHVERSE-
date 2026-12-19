const $=s=>document.querySelector(s),dlg=$('dialog'),cv=$('canvas'),c=cv.getContext('2d'),title=$('h1'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const filmFiles=['comic.png','walk.png','typing.png','turn.png'];
const images=filmFiles.map(()=>new Image());
const gate=$('#film-gate'),statusText=$('#film-status'),launch=$('#start-film');
let session=0,playing=false,returnSection='',hiddenAt=null;
function fadeToSection(){
 const target=returnSection;
 returnSection='';
 if(target&&target===location.hash)document.getElementById(target.slice(1))?.scrollIntoView({behavior:'instant'});
}
function loadFrame(img,index){
 if(img.complete&&img.naturalWidth&&img.src)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(Error('Load timed out')),20000);
  img.onload=()=>{clearTimeout(timeout);resolve()};
  img.onerror=()=>{clearTimeout(timeout);reject(Error(filmFiles[index]))};
  img.src=filmFiles[index];
  if(img.decode)img.decode().then(img.onload,()=>{if(img.complete&&img.naturalWidth)img.onload()});
 });
}
const quiet=$('#quiet-film');
let waitingForSound=false,mutedIntro=false;
function showGate(message,label){
 quiet.hidden=true;
 if(!dlg.open)dlg.showModal();
 dlg.style.opacity=1;gate.hidden=false;
 statusText.textContent=message;
 launch.hidden=!label;
 if(label)launch.textContent=label;
}
let W,H,S,start,run=0;
function size(){

 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 const compact=Math.min(w,h)<800;
 const limit=compact?1800000:4147200;
 S=Math.min(devicePixelRatio||1,3840/Math.max(w,h),Math.sqrt(limit/(w*h)));
 W=Math.round(w*S);H=Math.round(h*S);
 if(cv.width!==W)cv.width=W;
 if(cv.height!==H)cv.height=H;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality=compact?'medium':'high';
}
size();addEventListener('resize',size);

const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
function box(color,x=0,y=0,w=W,h=H){c.fillStyle=color;c.fillRect(x,y,w,h)}
const shots=[0,1,2,4,3,5],rows=[4,345,674,1020];
function panel(n,x,y,w,h,zoom=1,focus=.5){
 if(n===3){
  const img=images[2],iw=img.naturalWidth,ih=img.naturalHeight;
  const scale=Math.max(w/iw,h/ih)*(1+(zoom-1)*.18);
  const sw=w/scale,sh=h/scale;
  c.drawImage(img,(iw-sw)*.36,(ih-sh)*.1,sw,sh,x,y,w,h);
  return
 }
 let k=shots[n],r=k>>1,a=758,b=rows[r+1]-rows[r]-8,q=Math.max(w/a,h/b)*zoom;
 c.drawImage(images[0],k%2*768+5+(a-w/q)*focus,rows[r]+(b-h/q)*.5,w/q,h/q,x,y,w,h)
}
function drawComicFrame(n,p){
 const portrait=W<H, tile=portrait?H/3:H;
 for(let i=0;i<(portrait?3:1);i++){
  const pic=portrait?(n+i+4)%5:n;
  const side=pic===3;
  const zoom=1+(side?.36:portrait?.2:.42)*(1-smooth(p));
  if(side&&!portrait){
   // Overscan the cinema bars while filling the full viewport width.
   panel(pic,0,H*.06,W,H*.88,zoom);
  }else panel(pic,0,i*tile,W,tile,zoom);
  if(portrait){
   if(i!==1)box('rgba(20,0,0,.55)',0,i*tile,W,tile);
   box('#120606',0,i*tile,W,5*S);
  }
 }
}
function comic(t){
 const beat=t<2.88?t/.96:t<4.98?3+(t-2.88)/2.1:4+(t-4.98)/.96;
 let n=Math.min(4,Math.floor(beat)),p=beat-n;
 const edge=t<3.93?2.88:4.98;
 const d=t-edge, blend=Math.abs(d)<.24;
 if(blend){
  const first=edge===2.88?2:3;
  drawComicFrame(first,clamp(1+d/(first===2?.96:2.1)));
  c.save();c.globalAlpha=smooth((d+.24)/.48);
  drawComicFrame(first+1,clamp(d/(first===2?2.1:.96)));c.restore();
 }else drawComicFrame(n,p);
 if(n<4){
 c.save();if(blend)c.globalAlpha=smooth(Math.abs(d)/.22);c.translate(W*(n===3?(W<H?.73:.72):(W<H?.49:.33)),H*(n===3?(W<H?.62:.73):(W<H?.63:.7)));c.rotate(-.13);c.scale(.6+.4*smooth(p*5),.6+.4*smooth(p*5));c.font='italic 1000 '+Math.min(H*.19,W*(n===3?.115:.14))+'px Arial';c.textAlign='center';c.strokeStyle='#120800';c.lineWidth=W*.012;c.lineJoin='round';let word=['CLACK!','THUD!','ZAP!','SHIP!'][n];c.strokeText(word,0,0);c.fillStyle='#ffda28';c.fillText(word,0,0);c.restore()}
 let glow=blend?.56*(1-smooth(Math.abs(d)/.24)):Math.pow(Math.abs(p-.5)*2,5);
 box('rgba(83,0,0,'+(.45*clamp(1-t/2))+')');
 if(t>.5)box('rgba(255,195,54,'+glow+')')
}
function corridor(t){
 box('#090604');let a=H*.42+W*.11,depth=4.3-t*1.32;
 let end=a/Math.max(1,depth),x=W/2,y=H/2;
 let light=c.createRadialGradient(x,y,0,x,y,end*2);light.addColorStop(0,'#fff7c5');light.addColorStop(.45,'#dc7922');light.addColorStop(1,'#0d0807');box(light);
 panel(3,x-end,y-end,end*2,end*2);
 box('rgba(255,194,67,'+clamp(1.7-t*.54)+')',x-end,y-end,end*2,end*2);
 for(let side of [-1,1]){
 for(let j=0;j<5;j++){
 let far=depth-j*.9;if(far<=0)break;
 let u=a/far,v=Math.min(W,a/Math.max(.03,far-.9));if(u>W/2)break;
 let dir=side===1?0:1;
 for(let i=0;i<120;i++){
 let f=i/120,m=u+(v-u)*f,b=(v-u)/120+1,l=x+side*m-dir*b;
 box('#201814',l,0,b,H);
 let k=(j*2+(side+1)/2)%6,r=k>>1;
 let s=(1/u-1/m)/(1/u-1/v);
 if(k===4){
  const img=images[2],strip=img.naturalWidth/120;
  c.drawImage(img,(img.naturalWidth-strip)*(side>0?s:1-s),0,strip,img.naturalHeight,l,y-m*.91,b,m*1.82)
 }else c.drawImage(images[0],(k%2)*768+6+748*(side>0?s:1-s),rows[r]+6,7,310,l,y-m*.91,b,m*1.82);
 box('rgba(10,2,2,.43)',l,y-m,b,m*2);
 for(let z of [-1,1])box('#f79a32',l,y+z*m,b,2*S)
 }
 }}
}
function monitor(t){
 let z=1+Math.pow(t/2.6,3)*11,w=Math.max(W,H*2.22)*z,h=w*.45;
 let x=W/2-w*(.5+.145*smooth(t/2.4)),y=H/2-h*(.52-.10*smooth(t/2.4));
 panel(5,x,y,w,h);
 c.save();c.beginPath();c.rect(x+.60*w,y+.183*h,w*.185,h*.45);c.clip();
 c.globalAlpha=smooth((t-1.3)/1.1);corridor((t-2.6)*.5);c.restore();
 box('rgba(255,193,55,'+clamp(1-t*4)+')')
}
function steel(word,x,y,width,height,flip,shine){
 c.save();c.translate(x,y);c.font='1000 100px Arial';c.scale(width/c.measureText(word).width,height/72);c.textBaseline='alphabetic';
 let grad=c.createLinearGradient(0,-36,0,36);['#77716a','#fffbee','#ddcfb8','#65564d','#e9dccc','#fff'].forEach((col,i)=>grad.addColorStop(i/5,col));
 let off=-c.measureText(word).width/2;
 for(let i=0;i<word.length;i++){
 let ch=word[i],sz=c.measureText(ch).width;
 c.save();c.translate(off+sz/2,0);c.scale(1,flip(i));c.textAlign='center';
 for(let j=7;j>0;j--){c.fillStyle=j>5?'#22100d':'#51352b';c.fillText(ch,0,36+j)}
 c.fillStyle=grad;c.fillText(ch,0,36);
 c.fillStyle='rgba(255,255,255,'+clamp(1-Math.abs(shine-i)*.7)+')';c.fillText(ch,0,36);c.restore();off+=sz
 }c.restore()
}
function reveal(t){
 let rise=smooth(t/1.25),walk=clamp((t-1.55)/2.85),fly=smooth((t-2.4)/1.55);
 let bg=c.createRadialGradient(W*.53,H*.48,0,W*.53,H*.48,W*.81);bg.addColorStop(0,'#f3321d');bg.addColorStop(1,'#540706');box(bg);
 if(rise<1){c.save();c.globalAlpha=1-rise;corridor(2.4+t);c.restore()}
 c.save();c.globalAlpha=rise;
 let height=Math.min(W*.16,H*.24);
 steel('B BHARATH',W*(.5-.38*fly),H*(.44-.33*fly),W*(.85-.71*fly)*(1+3*(1-rise)),height*(1-.82*fly)*(1+2*(1-rise)),()=>1,t*6-6);
 let phase=i=>smooth((walk-.13-i*.045)*5);
 steel('PORTFOLIO',W*.5,H*.66,W*.51,height*.39,i=>1-phase(i),-3);
 steel('FULL-STACK DEVELOPER',W*(W<H?.5:.39),H*(W<H?.15:.55),W*(W<H?.89:.65),height*.46,i=>phase(i*.54),walk*28-5);
 c.restore();
 // Use the measured hip and sole anchors in each pose to keep the floor stable.
 const hip=[193,188,185,189,194,195,195,198], sole=[482,482,483,481,486,488,489,490];
 const crown=[10,10,10,10,9,10,9,9];
 const mobile=W<H, heightOnScreen=H*(mobile?.745:.927);
 const end=W*(mobile?.50:.82),start=-.4*heightOnScreen, distance=end-start;
 const steps=Math.max(2,Math.round(distance/(heightOnScreen*.50)));
 const progress=walk<.84?walk/.92:1-(1-walk)**2/.2944;
 const stride=progress*steps;
 const turning=t>=4.40;
 const turnFrame=Math.min(7,Math.floor(clamp((t-4.40)/.78)*8));
 const frame=turning?turnFrame:walk>=.955?7:[0,1,2,3,4,5,6,3][Math.floor((stride+.5)*4)%8];
 const px=start+distance*progress,base=H*(mobile?.955:.966);
 const foot=turning?[502,502,502,502,504,504,503,502][frame]:sole[frame];
 const top=turning?[8,8,7,7,6,6,6,6][frame]:crown[frame];
 const center=turning?[194,193,193,193,193,193,196,195][frame]:hip[frame];
 const unit=heightOnScreen/(foot-top), h=512*unit;
 c.save();
 const shadow=c.createRadialGradient(px,base,0,px,base,h*.29);
 shadow.addColorStop(0,'rgba(26,0,0,.63)');shadow.addColorStop(1,'rgba(26,0,0,0)');
 c.save();c.translate(px,base);c.scale(1,.095);c.translate(-px,-base);
 box(shadow,px-h*.30,base-h*.3,h*.6,h*.6);c.restore();
 c.shadowColor='#27090085';c.shadowBlur=14*S;c.shadowOffsetX=10*S;c.shadowOffsetY=5*S;
 c.drawImage(images[turning?3:1],384*(frame%4),512*(frame>>2),384,512,px-center*unit,base-foot*unit,384*unit,h);
 c.restore();

}
function loop(now){
 if(!dlg.open||!playing||hiddenAt!==null)return;
 try{renderFilm(now)}catch(error){
  console.error('Intro rendering failed',error);
  playing=false;silence();
  showGate('Unable to draw the intro.','Try again');
 }
}
function renderFilm(now){
 if(!dlg.open)return;
 let t=(now-start)/1000;
 if(t>=18.2)return stopFilm();
 if(t<5.94)comic(t);else if(t<8.54)monitor(t-5.94);else if(t<10.94)corridor(t-8.54);else reveal(t-10.94);
 if(t>17.4)box('rgba(0,0,0,'+smooth((t-17.4)/.38)+')');
 let bar=H*.065*(1-smooth(t-11.14));box('black',0,0,W,bar);box('black',0,H-bar,W,bar);
 dlg.style.opacity=smooth((18.2-t)/.42);$('#progress').style.width=t/18.2*100+'%';run=requestAnimationFrame(loop)
}
const score=$('#score'),audioOffset=1;
score.volume=.46;
let ctx,decoded,voices=[],mix,attempt=0;
const Context=window.AudioContext||window.webkitAudioContext;
if(Context && location.protocol!=='file:'){
 try{
  ctx=new Context();
  decoded=fetch(score.src).then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data)).catch(()=>null);
 }catch{ctx=null}
}
function silence(){
 attempt++;
 score.pause();
 for(const voice of voices){try{voice.stop()}catch{}voice.disconnect()}
 voices=[];
 if(mix){mix.disconnect();mix=null}
}
function soundPrompt(token,error){
 if(token!==attempt||!playing||!dlg.open||voices.length||hiddenAt!==null)return;
 cancelAnimationFrame(run);
 playing=false;waitingForSound=true;
 silence();
 const denied=error?.name==='NotAllowedError';
 showGate(denied?'Tap to start the film with music.':'Music could not start.','Play with sound');
 quiet.hidden=false;
 launch.focus?.({preventScroll:true});
}
function playTrack(){
 if(!dlg.open||mutedIntro)return;
 silence();
 const token=attempt;
 const fallback=()=>{
  if(!dlg.open||token!==attempt)return;
  try{
   score.currentTime=audioOffset;
   score.play()?.catch(error=>{
    if(token!==attempt||voices.length)return;
    if(ctx?.state==='running'&&decoded){
     decoded.then(buffer=>{if(!buffer||!voices.length)soundPrompt(token,error)});
    }else soundPrompt(token,error);
   });
  }catch(error){soundPrompt(token,error)}
 };
 if(!ctx||!decoded)return fallback();
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 // Native playback covers loading and browsers which restrict the audio context.
 fallback();
 decoded.then(buffer=>{
  if(!buffer||!dlg.open||token!==attempt||ctx.state!=='running')return;
  const elapsed=Math.max(0,(performance.now()-start)/1000);
  const span=Math.min(10.8,buffer.duration-audioOffset-.08);
  if(span<2||elapsed>=18.2)return;
  const overlap=.65,period=span-overlap,now=ctx.currentTime;
  mix=ctx.createGain();mix.connect(ctx.destination);
  mix.gain.setValueAtTime(.46,now);
  mix.gain.setValueAtTime(.46,now+Math.max(0,17.72-elapsed));
  mix.gain.linearRampToValueAtTime(0,now+18.2-elapsed);
  for(let at=0;at<18.2;at+=period){
   const offset=Math.max(0,elapsed-at);
   if(offset>=span)continue;
   const pos=now+Math.max(0,at-elapsed),end=pos+span-offset;
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=buffer;src.connect(gain);gain.connect(mix);
   const fadeIn=at>0&&offset<overlap;
   gain.gain.setValueAtTime(fadeIn?offset/overlap:Math.min(1,(span-offset)/overlap),pos);
   if(fadeIn)gain.gain.linearRampToValueAtTime(1,pos+overlap-offset);
   if(end-overlap>pos)gain.gain.setValueAtTime(1,end-overlap);
   gain.gain.linearRampToValueAtTime(0,end);
   src.start(pos,audioOffset+offset,span-offset);
   voices.push(src);
  }
  score.pause();
 });
}
function stopFilm(){
 session++;playing=false;hiddenAt=null;waitingForSound=false;mutedIntro=false;
 cancelAnimationFrame(run);silence();
 if(dlg.open)dlg.close();
 fadeToSection();
}
score.addEventListener('ended',()=>{if(playing&&dlg.open&&!voices.length)playTrack()});
dlg.oncancel=event=>{event.preventDefault();stopFilm()};
dlg.onclose=()=>{if(!dlg.open)silence()};
dlg.onclick=e=>{if(playing&&e.target===cv&&score.paused&&!voices.length)playTrack()};
addEventListener('pagehide',stopFilm);
async function play(){
 if(location.hash==='#resume')return;
 const id=++session;
 mutedIntro=false;waitingForSound=false;
 hiddenAt=null;
 $('#progress').style.width='0%';
 cancelAnimationFrame(run);
 playing=false;
 window.scrollTo({top:0,behavior:'instant'});
 if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
 showGate('Loading intro…');
 try{await Promise.all(images.map(loadFrame))}
 catch{
  if(session===id&&dlg.open)showGate('The intro could not load. Check your connection.','Try again');
  return;
 }
 if(session!==id||!dlg.open)return;
 beginFilm(false);
}
function beginFilm(quietMode){
 if(!dlg.open)return;
 waitingForSound=false;mutedIntro=quietMode;hiddenAt=null;
 size();gate.hidden=true;playing=true;
 start=performance.now();
 // Call both audio APIs in the tap handler before rendering or awaiting anything.
 if(!quietMode)playTrack();
 if(playing)loop(start);
}
quiet.onclick=()=>beginFilm(true);
launch.onclick=()=>waitingForSound?beginFilm(false):play();
$('#skip').onclick=stopFilm;addEventListener('keydown',e=>{if(!document.querySelector('#showcase[open]')&&!e.target?.isContentEditable&&!['INPUT','TEXTAREA'].includes(e.target?.tagName)&&location.hash!=='#resume'&&e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat)play()});
const resumeView=$('#resume'), home=$('#home'), content=$('main'), backLink=$('#return-home');
function renderRoute(){
 const open=location.hash==='#resume';
 if(location.hash && dlg.open)stopFilm();
 if(!open && resumeView.hidden)return;
 if(open && dlg.open)stopFilm();
 resumeView.hidden=!open;
 home.inert=content.inert=open;
 if(open){
  const reader=resumeView.querySelector('iframe');
  if(reader.contentDocument)reader.contentDocument.documentElement.scrollTop=0;
  backLink.focus({preventScroll:true});
 }else{
  window.scrollTo({top:0,behavior:'instant'});
  $('.resume-link').focus({preventScroll:true});
 }
}
addEventListener('hashchange',renderRoute);
backLink.onclick=e=>{
 e.preventDefault();
 history.replaceState(null,'','#home');
 renderRoute()
};
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!resumeView.hidden)backLink.click()
});
renderRoute();
function enterPortfolio(){
 if(location.hash==='#resume'||dlg.dataset?.skipped)return;
 if(dlg.dataset)dlg.dataset.started='1';
 returnSection=['#projects','#contact','#about'].includes(location.hash)?location.hash:'';
 if(reduced.matches)showGate('Cinematic intro · 18 seconds','Play intro');
 else play();
}
addEventListener('pageshow',event=>{
 if(event.persisted&&!dlg.open&&!document.querySelector('#showcase[open]'))enterPortfolio();
});
document.addEventListener?.('visibilitychange',()=>{
 if(!playing||!dlg.open)return;
 if(document.hidden){
  if(hiddenAt!==null)return;
  hiddenAt=performance.now();cancelAnimationFrame(run);silence();
 }else if(hiddenAt!==null){
  const now=performance.now();
  start+=now-hiddenAt;hiddenAt=null;
  loop(now);if(playing)playTrack();
 }
});
enterPortfolio();
