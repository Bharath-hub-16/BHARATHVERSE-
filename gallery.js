(()=>{
 const byId=id=>document.getElementById(id);
 const modal=byId('showcase'),projects=[...modal.querySelectorAll('.project')];
 const motion=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
 document.querySelectorAll('.poster').forEach((poster,index)=>{
  poster.onpointermove=e=>{
   if(!motion.matches)return;
   const b=poster.getBoundingClientRect();
   const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
   poster.style.setProperty('--rx',(0.5-y)*9+'deg');
   poster.style.setProperty('--ry',(x-0.5)*12+'deg');
   poster.style.setProperty('--mx',x*100+'%');
   poster.style.setProperty('--my',y*100+'%');
  };
  poster.onclick=()=>{
   projects.forEach((p,i)=>p.hidden=index!==i);
   modal.setAttribute('aria-labelledby','title'+index);
   modal.showModal();
   modal.scrollTop=0;
   byId('close-project').focus({preventScroll:true});
  };
 });
 byId('close-project').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 let nights=2;
 function price(step){
  nights=Math.min(30,Math.max(1,nights+step));
  byId('nights').textContent=nights;
  byId('total').textContent='₹'+(nights*3200).toLocaleString('en-IN');
  byId('less').disabled=nights===1;
  byId('more').disabled=nights===30;
 }
 byId('less').onclick=()=>price(-1);
 byId('more').onclick=()=>price(1);
 const messages=byId('messages'),form=byId('ask');
 function line(value,visitor=false){
  const p=document.createElement('p');
  p.textContent=value;
  if(visitor)p.className='visitor';
  messages.append(p);
  messages.scrollTop=messages.scrollHeight;
 }
 function reply(value){
  const request=value.trim();
  if(!request)return;
  line(request,true);
  const rules=[
   [/contact|email|reach|hire/i,'You can reach Bharath at bbharath.cse.rymec@gmail.com.'],
   [/skill|stack|language|python|javascript/i,'Bharath works with Python, JavaScript, C++, React, MongoDB, Node.js, Express and SQL.'],
   [/project|built|portfolio|work/i,'Bharath built an Airbnb-inspired platform, a Python chatbot and a Simon Says memory game. You can try the game here in Selected work.'],
   [/educat|study|college|degree/i,'Bharath studied computer science and engineering in Ballari and graduated with an 8.31 CGPA.'],
   [/how.*(respond|reply|made|built|work)|chatbot/i,'I match keywords to prepared replies. This browser demo follows the same idea as the Python project.'],
   [/^(hi|hey|hello)\b/i,'Hello! What would you like to know about Bharath?']
  ];
  line(rules.find(([pattern])=>pattern.test(request))?.[1]||'I can answer questions about skills, projects, education and contact details.');
 }
 const hour=new Date().getHours();
 line('Good '+(hour<12?'morning':hour<17?'afternoon':'evening')+'! Ask me about Bharath’s projects or skills.');
 form.onsubmit=e=>{e.preventDefault();reply(form.elements[0].value);form.reset()};
 modal.querySelectorAll('.prompts button').forEach(b=>b.onclick=()=>reply(b.textContent));
 const pads=[...byId('board').children],start=byId('begin'),status=byId('status');
 let sequence=[],cursor=0,active=false,session=0;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function enable(value){active=value;pads.forEach(p=>p.disabled=!value)}
 function reset(){
  session++;sequence=[];cursor=0;enable(false);
  pads.forEach(p=>p.classList.remove('lit'));
  start.textContent='Start game';
  status.textContent='Watch the lights, then repeat the sequence.';
  byId('points').textContent='Score 0';
 }
 async function round(){
  const token=session;
  cursor=0;enable(false);
  sequence.push(Math.floor(Math.random()*4));
  status.textContent='Watch closely · Round '+sequence.length;
  await wait(620);
  for(const id of sequence){
   if(session!==token)return;
   const pad=pads[id];
   pad.classList.add('lit');
   status.textContent='Watch · '+(id+1);
   await wait(Math.max(290,600-22*sequence.length));
   if(session!==token)return;
   pad.classList.remove('lit');status.textContent='Watch closely';
   await wait(215);
  }
  if(session!==token)return;
  status.textContent='Your turn · Repeat the pattern';
  enable(true);
 }
 start.onclick=()=>{reset();start.textContent='Restart';round()};
 pads.forEach((pad,i)=>pad.onclick=()=>{
  if(!active)return;
  if(sequence[cursor++]!==i){
   enable(false);status.textContent='Game over. The sequence was '+sequence.map(n=>n+1).join(' · ')+'.';
   start.textContent='Try again';
  }else if(cursor===sequence.length){
   byId('points').textContent='Score '+sequence.length;
   round();
  }else status.textContent='Your turn · '+cursor+' of '+sequence.length;
 });
 modal.onclose=reset;
})();
