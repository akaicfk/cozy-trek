'use strict';
const $=id=>document.getElementById(id),app=$('app'),board=$('board'),modal=$('modal'),fx=$('fx');
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 48 48"><use href="#'+k+'"/></svg>';
const sprite=(id,extra='')=>'<i aria-hidden="true" class="piece '+extra+'" style="background-position:'+(id%8*100/7)+'% '+((id>>3)*(100/11))+'%"></i>';
const btn=(label,act,on=false)=>'<button class="action '+(on?'primary':'')+'" data-act="'+act+'">'+label+'</button>';
const bar=(...children)=>'<div class="bar">'+children.join('')+'</div>';
const asset=n=>n+'.webp',post=i=>asset('post'+i),storeId='parcel-nook-save',reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let s,historyList=[],cfg={edition:20,won:[],sound:true,reduce:reduced,taught:false},map=[],mask,selection,nudgeT,tipT,glowT,finishT,ctx,lastHover,pending=false,started=0;
let incoming=null;
let demo=null,loopId=0;
function replay(){
 demo={s,cfg,historyList,cam};cfg={...cfg,won:[...cfg.won],reduce:false,taught:true};historyList=[];
 s=makeStage(s.lv,cfg.mode);scene();app.classList.add('demo');
 $('stopDemo').hidden=false;let n=0;
 function advanceDemo(){
 if(!demo)return;
 if(document.hidden){loopId=setTimeout(advanceDemo,400);return}
 let i=s.plan[n++];if(i==null){stopDemo();return}
 let m=map.find(v=>v.p.i===i&&!v.d);
 if(!m){stopDemo();return}
 reveal(m.p);mark(m.p,480);
 loopId=setTimeout(()=>{if(!demo)return;choose(m);if(done(s))clearTimeout(finishT);loopId=setTimeout(advanceDemo,done(s)?1300:720)},495)
 }
 advanceDemo()
}
function stopDemo(){
 if(!demo)return;clearTimeout(loopId);
 ({s,cfg,historyList}=demo);s.pan=demo.cam;demo=null;app.classList.remove('demo');$('stopDemo').hidden=true;scene();closeDialog()
}
$('stopDemo').onclick=stopDemo;
let perfRun=false,frames=[],lastFrame=0,cold=0;
requestAnimationFrame(t=>cold=t);
function perfLoop(t){if(!perfRun)return;if(lastFrame&&!document.hidden)frames.push(t-lastFrame);lastFrame=t;if(frames.length>72000)frames.splice(0,3000);requestAnimationFrame(perfLoop)}
function statusPanel(){
 let sorted=frames.slice().sort((a,b)=>a-b);
 show('设备自测','<p>首帧 '+Math.round(cold)+' ms · '+frames.length+' 帧</p><p>帧间隔 P95　'+(sorted.length?sorted[Math.floor(sorted.length*.95)].toFixed(1)+' ms':'等待采样')+'</p><p>第 12 关含 148 件物品。开始后回到游戏，拖动、拾取，再次打开此页查看。</p>'+bar(btn(perfRun?'结束采样':'开始采样','perfToggle'),btn('返回','close',true)))
}
let pendingWon=false;let session=Date.now().toString(36),seq=0,events=[],once=new Set();
function logEvent(kind,detail={},single=false){
 if(demo)return;if(single&&once.has(kind))return;once.add(kind);
 const event={id:session+'-'+(++seq),version:'V2.5',layout:s.layout||12,stage:s.lv+1,group:cfg.group||'-',ms:Math.round(performance.now()),kind,...detail};
 events.push(event);if(events.length>2500)events.shift()
}
function exportLog(){let link=document.createElement('a');link.download='CozyTrek-trial.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(events)]));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
function pack(){
 return JSON.stringify({format:2,levels:'2.5',assets:'1.1',cfg,s,undo:historyList.slice(-8)})
}
function valid(v){
 const t=v?.s;if(!t||(!t.layout&&t.lv>=15)||![undefined,2].includes(v.format)||!Number.isInteger(t.lv)||t.lv<0||t.lv>=LEVELS||!Array.isArray(v.cfg.won)||!v.cfg.won.every(n=>Number.isInteger(n)&&n>=0&&n<LEVELS))return false;
 const original=t.layout===15?makeStage(t.lv):t.layout===14?ground(weave(delivery(t.lv))):t.layout===13?ground(layoutBase(t.lv,t.short?t.count:112)):ground(classic(t.lv,t.short?t.count:112));
 if(t.ri!==original.ri||t.count!==original.count||t.piles.length!==original.piles.length||t.slots.length!==3||t.bag.length>LIMIT||!Array.isArray(t.bag)||!Array.isArray(t.queue))return false;
 const ids=original.order,left=[...t.bag],open=t.slots.filter(n=>n!=null).concat(t.queue);
 if(![v.cfg.taught,v.cfg.reduce,v.cfg.sound].every(x=>typeof x==='boolean'))return false;
 if(!open.every(n=>ids.includes(n))||new Set(open).size!==open.length||t.slots.some(n=>n!==null&&!ids.includes(n)))return false;
 let stamps=0;
 for(let [i,p] of t.piles.entries()){
 let base=original.piles[i];if(p.i!==base.i||!Array.isArray(p.stack)||p.stack.length>base.stack.length)return false;
 let stack=base.stack.slice(base.stack.length-p.stack.length);
 if(!stack.every((a,j)=>a.n===p.stack[j].n&&a.id===p.stack[j].id))return false;
 t.piles[i]={...base,cy:base.y-(stack[0]?.h||0),stack,stamp:!!base.stamp&&stack.length>0};if(t.piles[i].stamp)stamps++;
 left.push(...stack.map(a=>a.id))
 }
 t.layout=original.layout;t.short=!!original.short;t.plan=original.plan;t.order=ids;t.need=original.need;t.pan=Number.isFinite(t.pan)?Math.min(1,Math.max(0,t.pan)):undefined;
 return t.found===3-stamps&&Number.isInteger(t.hints)&&t.hints>=0&&t.hints<=3&&Number.isInteger(t.swaps)&&t.swaps>=0&&t.swaps<=4&&left.every(n=>ids.includes(n))&&ids.every(n=>Number.isInteger(t.got[n])&&t.got[n]>=0&&t.got[n]+left.filter(a=>a===n).length===t.need[n]&&open.includes(n)===(t.got[n]<t.need[n]))
}
function parseGame(raw){try{let v=JSON.parse(raw);return valid(v)?v:null}catch{return null}}
function applySave(v){
 s=v.s;cfg={...cfg,...v.cfg,home:v.cfg.home||(!v.cfg.edition&&v.cfg.won.length>=15),edition:20,won:[...new Set(v.cfg.won)],mode:s.lv===0?(s.short?s.count:112):v.cfg.mode||18};
 cfg.posted=Array.isArray(v.cfg.posted)?v.cfg.posted.filter(i=>Number.isInteger(i)&&i>=0&&i<5):[...new Set(cfg.won.map(n=>n%5))];
 cfg.gifts=Array.isArray(v.cfg.gifts)?v.cfg.gifts.filter(i=>Number.isInteger(i)&&i>=0&&i<LEVELS):[];
 cfg.mode=[12,18,112].includes(cfg.mode)?cfg.mode:18;
 historyList=Array.isArray(v.undo)?v.undo.slice(-8).map(raw=>parseGame(JSON.stringify({s:(()=>{try{return JSON.parse(raw)}catch{}})(),cfg}))).filter(x=>x&&x.s.lv===s.lv&&x.s.count===s.count&&!done(x.s)).map(x=>JSON.stringify(x.s)):[]
}
let timer;function save(){clearTimeout(timer);timer=setTimeout(flush,110)}
window.addEventListener('pagehide',flush);
function flush(){if(demo)return;if(incoming&&modal.querySelector("[data-act=repair]"))return;try{
 let raw=pack(),prev=localStorage.getItem(storeId);
 if(prev===raw)return;
 if(prev&&prev.includes('\"format\":2'))localStorage.setItem(storeId+'.bak',prev);
 localStorage.setItem(storeId,raw)
 }catch{toast('本机空间不足或存储受限，请导出进度')}}
function exportGame(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pack()],{type:'application/json'}));a.download='CozyTrek-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function confirmRestore(raw){
 incoming=parseGame(raw);
 if(!incoming){show('无法恢复','<p>找不到有效进度，当前局未改动。</p>'+bar(btn('返回','close')));return}
 show('确认恢复进度','<p>将替换当前进度，恢复至第 '+(incoming.s.lv+1)+' 关，已完成 '+incoming.cfg.won.length+' 关。</p>'+bar(btn('取消','close'),btn('恢复','accept',true)))
}
function importGame(){let a=document.createElement('input');a.type='file';a.accept='.json';a.onchange=async()=>{let f=a.files[0];if(f)confirmRestore(f.size<3000000?await f.text():null)};a.click()}
function fallback(raw){
 try{let v=JSON.parse(raw),lv=v.s.lv;if(!Number.isInteger(lv)||lv<0||lv>=LEVELS||!Array.isArray(v.cfg.won)||!v.cfg.won.every(n=>Number.isInteger(n)&&n>=0&&n<LEVELS))return null;
 return {cfg:{won:v.cfg.won,posted:[...new Set(v.cfg.won.map(n=>n%5))],sound:v.cfg.sound!==false,taught:!!v.cfg.taught,reduce:!!v.cfg.reduce},s:makeStage(lv)}}catch{return null}
}
function init(){let recovery;
 try{for(let k of [storeId,storeId+'.bak','parcel-nook-v1.1.0']){let raw=localStorage.getItem(k),v=parseGame(raw);if(!v&&raw&&!recovery)recovery=fallback(raw);if(v){applySave(v);if(k!==storeId)localStorage.setItem(storeId,pack());break}}}catch{}
 if(!s&&recovery){incoming=recovery;s=makeStage(0);scene();show('旧布局无法续玩','<p>保留已完成的 '+recovery.cfg.won.length+' 关和明信片，从第 '+(recovery.s.lv+1)+' 关开头继续。原存档会另存一份。</p>'+bar(btn('恢复进度','repair',true)),false);return}
 if(!s){
 if(new URLSearchParams(location.search).has('trial')){
 cfg.group=Math.random()<.5?'A':'B';cfg.mode=cfg.group==='A'?18:12;
 }
 s=makeStage(0,cfg.mode);save()
 }
 if((s.layout===13||s.layout===14)&&s.piles.reduce((a,p)=>a+p.stack.length,0)===s.count&&s.lv===0&&!cfg.won.length){s=makeStage(0);historyList=[];save()}
 if(!Array.isArray(cfg.posted))cfg.posted=[...new Set(cfg.won.map(n=>n%5))];logEvent('open');
scene();if(done(s)){if(cfg.posted.includes(s.ri))finish();else mail()}else if(s.bag.length===LIMIT)overload();
}
let lastVoice=-1;
function sound(type,id){
 if(document.hidden)return;
 if(cfg.haptic!==false&&navigator.vibrate&&!cfg.reduce&&['go','order','bag'].includes(type))try{navigator.vibrate(type==='order'?14:7)}catch{}

 if(!cfg.sound)return;
 try{
 if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
 let [a,b,t]=({go:[440,820,.115],bag:[320,184,.13],order:[730,1240,.21],oops:[190,98,.16],paper:[980,1480,.14],end:[550,1080,.38],tap:[380,520,.09]})[type]||[500,700,.1];
 let mat=atlas[id]?.material??3;
 if(type==='go')[a,b,t]=[[620,214,.063],[920,1340,.14],[308,185,.091],[450,288,.088]][mat];
 if(type==='swap')[a,b,t]=[390,920,.18];
 if(ctx.currentTime-lastVoice<.048&&type==='go')return;
 lastVoice=ctx.currentTime;
 let osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;osc.type=mat===0||mat===2?'triangle':'sine';osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+t*.83);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.042,now+.009);gain.gain.exponentialRampToValueAtTime(.0001,now+t);osc.connect(gain).connect(ctx.destination);osc.start(now);osc.stop(now+t+.01);
 }catch{}
}
function toast(msg,ms=1800){clearTimeout(tipT);$('nudge').hidden=true;$('toast').textContent=msg;$('toast').hidden=false;tipT=setTimeout(()=>$('toast').hidden=true,ms)}
function motion(el,frames,ms,delay=0,remove=false){
 if(!el)return;let a=el.animate(frames,{duration:cfg.reduce?1:ms,delay:cfg.reduce?0:delay,easing:'cubic-bezier(.22,.7,.26,1)',fill:'backwards'});if(remove)a.onfinish=()=>el.remove()
}
function bounce(el,delay=0){motion(el,[{scale:1},{scale:1.13,offset:.4},{scale:.97,offset:.75},{scale:1}],310,delay)}
function jiggle(el){motion(el,[{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'-3px'},{translate:'0'}],285)}
function center(el){
 let b=(el instanceof Element)?el.getBoundingClientRect():el,rect=app.getBoundingClientRect();return {x:b.left+b.width/2-rect.left,y:b.top+b.height/2-rect.top,w:b.width}
}
function fly(from,to,id,delay=0,card=false){
 if(!to||!from||cfg.reduce)return;
 let start=center(from),end=center(to),e=document.createElement('div');e.className='flying';e.innerHTML=card?svg('album'):sprite(id);
 e.style.cssText='width:'+start.w+'px;aspect-ratio:1;left:'+(start.x-start.w/2)+'px;top:'+(start.y-start.w/2)+'px';fx.append(e);
 let x=end.x-start.x,y=end.y-start.y;
 motion(e,[{transform:'translate(0,0) scale(1)'},{transform:'translate('+(x*.28)+'px,'+(y*.32-24)+'px) scale(1.2) rotate(-9deg)',offset:.32},{transform:'translate('+x+'px,'+y+'px) scale('+Math.min(1,end.w/start.w*.72)+')'}],390,delay,true)
}
function burst(el,n=10,delay=0){
 if(!el||cfg.reduce)return;let {x,y}=center(el);
 for(let k=0;k<n;k++){let z=document.createElement('i'),angle=k/n*Math.PI*2,rad=(.07+Math.random()*.11)*app.offsetWidth;
 z.className=k%3?'spark':'star spark';z.style.cssText='opacity:1;animation:none;left:'+x+'px;top:'+y+'px;width:'+(k%3?1.5:3.2)+'cqw;height:'+(k%3?2.4:3.2)+'cqw;border-radius:28%;background:'+['#fffcbc','#ffc33e','#ff8465','#5fe8bb'][k%4];fx.append(z);
 motion(z,[{transform:'scale(.1)'},{opacity:1,offset:.45},{opacity:0,transform:'translate('+Math.cos(angle)*rad+'px,'+(Math.sin(angle)*rad+14)+'px) rotate(194deg) scale(.4)'}],530+120*Math.random(),delay,true)}
}
const sheet=new Image();sheet.onload=()=>{try{let c=document.createElement('canvas');c.width=624;c.height=936;let g=c.getContext('2d');g.drawImage(sheet,0,0,624,936);mask=g.getImageData(0,0,624,936).data}catch{}};sheet.src=asset('pieces');app.style.setProperty('--atlas','url('+sheet.src+')');
let cam=.5,cameraAnimation=0,trackTimer=0;
const world=$('world'),roomEl=$('room'),track=$('track');
function frameSize(){return Math.max(0,world.offsetWidth-roomEl.offsetWidth)}
function setCam(value,showTrack=false){
 cam=Math.max(0,Math.min(1,value));
 let f=frameSize(),t=roomEl.offsetWidth/world.offsetWidth;
 world.style.transform='translate3d('+(-f*cam)+'px,0,0)';
 track.firstChild.style.width=t*100+'%';track.firstChild.style.left=cam*(1-t)*100+'%';
 if(showTrack){clearTimeout(trackTimer);track.classList.add('show');trackTimer=setTimeout(()=>track.classList.remove('show'),950)}
}
function inFrame(x){let px=x*world.offsetWidth-cam*frameSize();return px>25&&px<roomEl.offsetWidth-25}
function centerOn(value,ms=365){
 cancelAnimationFrame(cameraAnimation);
 if(cfg.reduce||ms===0){setCam(value);return}
 let start=performance.now(),from=cam;
 const run=now=>{let t=Math.min(1,(now-start)/ms);setCam(from+(value-from)*(1-(1-t)**3),true);if(t<1)cameraAnimation=requestAnimationFrame(run)};
 cameraAnimation=requestAnimationFrame(run);
}
function reveal(p){
 if(!p||inFrame(p.cx))return;
 centerOn(Math.min(1,Math.max(0,(p.cx*world.offsetWidth-roomEl.offsetWidth*.5)/Math.max(1,frameSize()))));
}
new ResizeObserver(()=>setCam(cam)).observe(roomEl);
function peek(id,msg){toast(msg,2100);$('toast').innerHTML=sprite(id)+'<span>'+msg+'</span>'}
function foldTools(){if(app.classList.contains("clean")){app.classList.remove("clean");return}app.classList.toggle('expanded');$('title').setAttribute('aria-expanded',app.classList.contains('expanded'))}
$('title').setAttribute('role','button');$('title').setAttribute('tabindex','0');$('title').setAttribute('aria-label','打开操作栏');
$('title').onclick=foldTools;
$('title').onkeydown=e=>{if(['Enter',' '].includes(e.key)){foldTools();e.preventDefault()}};


let locks={},press,queue=[];
function release(){app.classList.remove('moving');press?.classList.remove('pressed');press=null}
function scene(){
 release();selection=null;queue=[];locks={};
 app.classList.toggle('morning',!!s.short);
 $('bg').innerHTML='';


 clearTimeout(finishT);clearTimeout(nudgeT);clearTimeout(glowT);fx.replaceChildren();hide();pending=false;
 $('nudge').hidden=$('toast').hidden=true;let room=Rooms[s.ri];app.classList.toggle('calm',cfg.reduce);
 app.dataset.room=room.id;
 $('keepsake')?.remove();
 if(cfg.posted?.includes(s.ri)){let tag=document.createElement('div');tag.id='keepsake';tag.innerHTML='<img alt="已寄出的明信片" src="'+post(s.ri)+'">';$('bg').append(tag)}
$('sun').innerHTML='<i class="lights"></i>';
 $('bg').style.backgroundImage=$('backdrop').style.backgroundImage='url("'+asset(room.id)+'")';
 $('place').textContent=room.name;$('stage').textContent='第 '+(s.lv+1)+' 关';
 cancelAnimationFrame(cameraAnimation);setCam(s.pan??([.54,.5,.49,.45,.5][s.ri]));
 draw();hud();
 if(!demo&&!cfg.taught&&!app.classList.contains("clean")&&s.lv===0&&s.plan.length===s.piles.reduce((a,p)=>a+p.stack.length,0)){
 nudgeT=setTimeout(()=>{if(!cfg.taught&&modal.hidden&&!selection&&!app.classList.contains('clean')){
   $('nudge').hidden=false;$('nudge').textContent='先找樱桃派，左右滑动能看到更多物品';
   let a=suggest(s,50);if(a)mark(a.p,2900);nudgeT=setTimeout(()=>$('nudge').hidden=true,3000)
 }},4200)}
}

function hud(){
 let pc=Math.round(100*(1-map.length/s.count));
 $('tidy').style.setProperty('--done',pc+'%');$('tidy').setAttribute('aria-label','已收拾 '+pc+'%');
 let next=s.queue[0]; $('coming').innerHTML=next==null?'':'<span>下一篮</span>'+sprite(next);$('coming').hidden=next==null;

 $('targets').innerHTML=s.slots.map((id,k)=>id==null?'<button class="order" aria-label="订单已完成" disabled>'+svg('check')+'</button>':'<button class="order" data-k="'+k+'" aria-label="'+Names[id]+'，已收集'+s.got[id]+'件，共'+s.need[id]+'件">'+sprite(id)+'<span class="targetName" data-size="'+Names[id].length+'">'+Names[id]+'</span><span class="num" style="--pct:'+(s.got[id]/s.need[id]*100)+'%">'+s.got[id]+'/'+s.need[id]+'</span></button>').join('');

$('rack').classList.toggle('warn',s.bag.length>=4);

 for(let k in locks)$('targets').children[k].replaceWith(locks[k]);
 $('rack').innerHTML=Array.from({length:LIMIT},(_,i)=>s.bag[i]==null?'<div class="slot"></div>':'<button class="slot full" data-id="'+s.bag[i]+'" aria-label="换入'+Names[s.bag[i]]+'">'+sprite(s.bag[i])+'</button>').join('');
 $('nh').textContent=s.hints;$('ns').textContent=s.swaps;$('nf').textContent=s.found+'/3';$('back').disabled=!historyList.length;
}
function draw(part){
 let html='',items=[];
 for(let p of part?[part]:s.piles){
 if(p.stack.length){let top=p.stack[0];p.cx=top.fx??p.x;p.cy=(top.fy??p.y)-top.h;}
 if(p.route&&p.stack.length>1)html+='<b class="parcelDepth" data-owner="'+p.i+'" style="left:'+p.cx*100+'%;top:'+p.cy*100+'%">'+(p.stack.length-1)+'</b>';
 if(p.stamp&&p.stack.length)html+='<div data-owner="'+p.i+'" class="marker" style="left:'+Math.max(3,p.cx*100-1.5)+'%;top:'+(p.cy*100+1.76)+'%">'+svg('album')+'</div>';
 p.stack.forEach((v,d)=>{
 let x=Math.min(1-v.size*.464,Math.max(v.size*.464,(v.fx??p.x)+(d?v.dx:0))),y=Math.min(1,Math.max(0,(v.fy??p.y)-v.h+(d?v.dy:0))),z=10+Math.round(10000*(y+v.h*.54-d*.032))*8-d*2;
 items.push({v,p,x,y,z,d});
 })
 }
 let previous=map;map=items.sort((a,b)=>a.z-b.z||a.x-b.x);
 for(let {v,x,y,z,d,p} of map){
 const groundKind=landingZones[s.ri][v.surface??p.surface][0];
 const flat=low.has(v.id), sun=s.ri===4?-1:s.ri===1?-1:1;
 const footW=ImageDims[v.id][0]/Math.max(...ImageDims[v.id]);
 const shadowW=v.size*footW*(flat?108:91), shadowH=v.size*(flat?24:19);
 const footX=x-sun*.0015-Math.sin(v.angle)*v.h;

 if(!d||v.fx||s.layout>=14){let h=v.h;html+='<span data-owner="'+p.i+'" class="contact" style="--lean:'+sun+';left:'+footX*100+'%;top:'+(y+h-.001)*100+'%;width:'+shadowW+'%;height:'+shadowH+'%;z-index:'+(z-1)+'"></span>'}
 html+='<div role="button" tabindex="'+(d?-1:0)+'" aria-label="'+Names[v.id]+'" data-p="'+p.i+'" data-id="'+v.id+'" id="it'+v.n+'" data-on="'+groundKind+'" class="item piece '+(d?'under':'')+'" style="background-position:'+(v.id%8*100/7)+'% '+((v.id>>3)*(100/11))+'%;left:'+x*100+'%;top:'+y*100+'%;z-index:'+z+';--lx:'+(sun*.42)+'cqw;width:'+v.size*100+'%;--a:'+v.angle+'rad"></div>'
 }
 
 if(part){
 board.querySelectorAll('[data-owner="'+part.i+'"],[data-p="'+part.i+'"]').forEach(e=>e.remove());
 board.insertAdjacentHTML('beforeend',html)
 }else board.innerHTML=html;
 for(let m of map)m.el=$('it'+m.v.n);
 if(part)map=previous.filter(m=>m.p!==part).concat(map).sort((a,b)=>a.z-b.z||a.x-b.x);
}

function hit(cx,cy){
 let b=board.getBoundingClientRect(),best=null,dist=1e6;
 for(let i=map.length-1;i>=0;i--){
 let m=map[i],{id,size,angle}=m.v,w=size*b.width,dx=cx-b.left-m.x*b.width,dy=cy-b.top-m.y*b.height;
 if(Math.abs(dx)>w*.78||Math.abs(dy)>w*.78)continue;
 let u=(dx*Math.cos(angle)+dy*Math.sin(angle))/w+.5,v=(dy*Math.cos(angle)-dx*Math.sin(angle))/w+.5,dd=Math.hypot(dx,dy);
 if(u>=0&&u<1&&v>=0&&v<1&&(!mask||mask[4*((Math.floor(v*78)+atlas[id].row*78)*624+Math.floor(u*78)+atlas[id].column*78)+3]>65))return m;
 if(!m.d&&dd<Math.max(21,w*.52)&&dd<dist){best=m;dist=dd}
 }
 return best
}
function clearGlow(){board.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));clearTimeout(glowT)}
function mark(p,ms=2600){reveal(p);clearGlow();if(!p?.stack.length)return;let el=$('it'+p.stack[0].n);el.classList.add('focus');glowT=setTimeout(clearGlow,ms)}
function remember(){historyList.push(JSON.stringify(s));if(historyList.length>80)historyList.shift()}
function undo(){if(demo)return;logEvent('undo');
 if(!historyList.length)return;if(pendingWon&&done(s)&&pending){cfg.won=cfg.won.filter(v=>v!==s.lv);pendingWon=false;if(cfg.won.length<20)cfg.home=false}let remaining=s.hints;s=JSON.parse(historyList.pop());s.hints=Math.min(s.hints,remaining);scene();save();sound('tap')
}
function eventFX(r,oldBag,from){
 if(r.k<0)logEvent('store',{id:r.a.id,occupied:s.bag.length});
 if(r.sent.length)logEvent('sent',{amount:r.sent.length});
 if(r.wins.length)logEvent('order',{count:r.wins.length});
 if(r.stamp)logEvent('fragment',{index:s.found});if(done(s))logEvent('complete');
 let targets=$('targets').children,tray=$('rack').children;
 let dest=r.k<0?tray[s.bag.length-1]:targets[r.k];
 if(from){fly(from,r.k<0?dest:dest.querySelector('.piece')||dest,r.a.id);bounce(dest,220)}
 let used=new Set();
 for(let [n,v] of r.sent.entries()){
 let index=oldBag.findIndex((b,j)=>!used.has(j)&&b.id===v.id);
 if(index<0)continue;used.add(index);
 fly(oldBag[index].rect,targets[v.k].querySelector('.piece')||targets[v.k],v.id,n*65+(r.wins.length?620:90));bounce(targets[v.k],(r.wins.length?960:300)+n*65)
 }
 if(s.short&&s.layout&&r.wins.some(w=>w.id===50)&&s.piles.some(p=>p.stack.length>1))toast('纸箱后面还有一罐果酱，先挪开纸箱',2550);
 if(r.sent.length)toast('自动装单 · 腾出 '+r.sent.length+' 格',1350);
 if(r.stamp){fly(from,$('albumBtn').offsetWidth&&app.classList.contains('expanded')?$('albumBtn').querySelector('i'):$('title'),0,75,true);bounce($('albumBtn'),275);toast('明信片碎片 '+s.found+'/3  ·  换单 +1',1650)}

 sound(!from?'swap':r.wins.length?'order':r.stamp?'paper':r.k<0?'bag':'go',r.a?.id);
 if(done(s)){
 pendingWon=!cfg.won.includes(s.lv);if(pendingWon)cfg.won.push(s.lv);if(cfg.won.length>=20)cfg.home=true;pending=true;finishT=setTimeout(()=>{if(!cfg.posted?.includes(s.ri))mail();else finish()},cfg.reduce?40:Math.max(970,r.sent.length*65+1150))
 }else if(s.bag.length===LIMIT){pending=true;finishT=setTimeout(()=>{pending=false;overload()},cfg.reduce?20:405)}
 save();
}
function oldSlots(){return s.bag.map((id,i)=>({id,rect:$('rack').children[i].getBoundingClientRect()}))}
function choose(m){
 if(!m||pending||!modal.hidden||done(s))return;
 clearTimeout(nudgeT);$('nudge').hidden=true;$('toast').hidden=true;clearGlow();
 if(Object.keys(locks).length){if(!queue.includes(m.v.n))queue.push(m.v.n);return}
 if(m.d){logEvent('blocked',{id:m.v.id,pile:m.p.i},true);mark(m.p,1300);sound('oops');toast('先拿开上面的'+Names[m.p.stack[0].id]);jiggle($('it'+m.p.stack[0].n));return}
 if(s.bag.length===LIMIT&&!s.slots.includes(m.v.id)){overload();return}
 let oldBag=oldSlots(),from=m.el.getBoundingClientRect();s.pan=cam;remember();let result=take(s,m.p.i);
 if(!result){historyList.pop();return}
 
 logEvent('pickup',{id:m.v.id,pile:m.p.i},true);logEvent('move',{n:m.v.n,pile:m.p.i});cfg.taught=true;
 if(result.wins.length&&!cfg.reduce){
 const batch=locks;
 for(let {k,id} of result.wins){
 if(batch[k])continue;
 let el=batch[k]=$('targets').children[k];el.disabled=true;
 setTimeout(()=>{if(locks!==batch)return;el.classList.add('fulfilled');el.innerHTML=svg('check');burst(el,12)},395);
 }
 setTimeout(()=>{if(locks!==batch)return;locks={};hud();if(!modal.hidden)queue=[];
 for(let {k} of result.wins)bounce($('targets').children[k]);
 while(queue.length&&!Object.keys(locks).length&&!pending){let n=queue.shift();choose(map.find(m=>m.v.n===n))}
 },605)
 }
 draw(m.p);hud();
 if(m.p.stack.length){let a=m.p.stack[0];motion($('it'+a.n),[{translate:(a.dx*board.clientWidth)+'px '+(a.dy*board.clientHeight)+'px',scale:.99},{scale:1.026,offset:.74},{translate:'0px 0px',scale:1}],240)}
 if(!done(s)&&!map.some(v=>!v.d&&inFrame(v.x)))reveal(suggest(s)?.p);if(result.k<0){let n=s.bag.length;
 if(n===1)toast(Names[m.v.id]+'先暂存，轮到时自动入篮',1600);
 if(n>=4&&n<LIMIT)toast('只剩 '+(LIMIT-n)+' 格，可以点暂存物换单',1800)}
 eventFX(result,oldBag,from)
}
board.addEventListener('pointerdown',e=>{
 if(demo||!e.isPrimary||e.button!==0)return;
 clearTimeout(nudgeT);$('nudge').hidden=true;cancelAnimationFrame(cameraAnimation);
 try{board.setPointerCapture(e.pointerId)}catch{}
 press=hit(e.clientX,e.clientY)?.el;press?.classList.add('pressed');selection={x:e.clientX,y:e.clientY,id:e.pointerId,from:cam,drag:false,v:0,t:e.timeStamp,lastX:e.clientX}
});
board.addEventListener('pointerup',e=>{
 if(selection?.id!==e.pointerId)return;
 release();let v=selection;selection=null;
 if(!v.drag&&Math.hypot(v.x-e.clientX,v.y-e.clientY)<11){let target=hit(e.clientX,e.clientY);if(!target)logEvent('miss',{x:Math.round(e.clientX),y:Math.round(e.clientY)});choose(target)}
 else if(v.drag&&e.timeStamp-v.t<80)centerOn(Math.max(0,Math.min(1,cam-v.v*75/Math.max(1,frameSize()))),260);
});
board.addEventListener('pointercancel',()=>{release();selection=null});
board.addEventListener('pointermove',e=>{
 if(selection?.id===e.pointerId){
 let v=selection,dx=e.clientX-v.x;
 if(!v.drag&&Math.hypot(dx,e.clientY-v.y)>7){release();app.classList.add('moving');v.drag=true;lastHover?.el.classList.remove('over');lastHover=null;board.style.cursor='grabbing'}
 if(v.drag){setCam(v.from-dx/Math.max(1,frameSize()),true);v.v=v.v*.55+.45*(e.clientX-v.lastX)/Math.max(8,e.timeStamp-v.t);v.lastX=e.clientX;v.t=e.timeStamp}
 return}
 if(e.pointerType!=='mouse')return;
 let m=hit(e.clientX,e.clientY);
 if(lastHover!==m){lastHover?.el.classList.remove('over');if(!m?.d)m?.el.classList.add('over');lastHover=m}board.style.cursor=m?'pointer':'grab'
});
board.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(cameraAnimation);setCam(cam+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/Math.max(1,frameSize()),true)},{passive:false});
board.addEventListener('focusin',e=>{let m=map.find(v=>v.el===e.target);if(m)reveal(m.p)});
document.addEventListener('keydown',e=>{if(demo||!modal.hidden)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();centerOn(Math.min(1,Math.max(0,cam+(e.key==='ArrowLeft'?-.34:.34))),250)}});

board.addEventListener('pointerleave',()=>{lastHover?.el.classList.remove('over');lastHover=null});
board.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(map.find(m=>m.el===e.target))}});
function hint(id=null){
 if(!s.hints&&!cfg.gifts?.includes(s.lv)){show('邮差的提示','<p>本关可免费领取一次额外提示。无需联网。</p>'+bar(btn('暂时不用','close'),btn('领取提示','gift',true)));return}
 if(!s.hints){toast('本关提示已用完，试试换单');return}
 let b=suggest(s,id);if(!b)return;
 mark(b.p,4100);s.hints--;hud();save();sound('tap');toast(b.d?'先拿开'+Names[b.p.stack[0].id]+'，下面藏着'+Names[b.id]:'找到了，点发光的'+Names[b.id],2300)
}
function swap(id){logEvent('swap',{id});
 let oldBag=oldSlots();s.pan=cam;remember();let r=exchange(s,id);if(!r){historyList.pop();return}hide();hud();eventFX(r,oldBag,null)
}
function exchangeDialog(id){if(Object.keys(locks).length)return;
 if(!s.bag.length){toast('暂存区有物品时，可以把它换进订单');return}
 if(!s.swaps){toast('找出明信片碎片，补充换单次数');return}
 let list=id==null?[...new Set(s.bag)]:[id];
 show('优先收这件', '<p>选一件暂存物，用 1 次换单把它调到前面。<br>原订单的进度会保留。</p><div class="pick">'+list.map(i=>'<button class="tile" data-act="swap:'+i+'">'+sprite(i)+Names[i]+' ×'+s.bag.filter(b=>b===i).length+'</button>').join('')+'</div><small>本关还可换单 '+s.swaps+' 次</small>')
}
function overload(){
 let list=[...new Set(s.bag)];
 show('暂存格满了','<p>'+(s.swaps?'选一件提前装单，或撤回刚才的操作。':'撤回一步，先收集订单里的物品。')+'</p>'+(s.swaps?'<div class="pick">'+list.map(i=>'<button class="tile" data-act="swap:'+i+'">'+sprite(i)+Names[i]+' ×'+s.bag.filter(b=>b===i).length+'</button>').join('')+'</div><small>换单剩余 '+s.swaps+' 次</small>':'')+bar(btn('重玩本关','reset'),btn('撤回一步','undo',true)),false)
}
function hide(){modal.hidden=true;modal.innerHTML='';app.inert=false;for(let c of [$('head'),$('room'),document.querySelector('footer')])c.inert=false}
function show(title,body,close=true){
 modal.hidden=false;modal.innerHTML='<section class="panel" role="dialog" aria-modal="true" aria-label="'+title+'">'+(close?'<button class="x" aria-label="关闭" data-act="close">'+svg('close')+'</button>':'')+'<h2>'+title+'</h2>'+body+'</section>';
 for(let c of [$('head'),$('room'),document.querySelector('footer')])c.inert=true;
 modal.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
function settings(){
 show('COZY TREK','<div class="info"><p><b>① 按图找物</b>　左右拖动画面找物，点与上方订单相符的物品。按住订单可放大图样。点顶部关卡名可展开换单与明信片按钮。被挡住时，先拿开最上面的一件。</p><p><b>② 留出空格</b>　其他物品先放进下方六格，等新订单出现就会自动装入。也可以点暂存物，消耗一次换单优先收它。</p><p><b>③ 收集明信片</b>　清空藏着相片的物品堆，每片奖励一次换单。清空房间，收下这站的明信片。</p></div>'+''+ bar(btn('路线回放','demo'),btn('设备自测','perf'),btn('说明与反馈','about'))+bar(btn('导出进度','export'),btn('导入','import'),btn('上次存档','restore'))+bar(btn('触感 '+(cfg.haptic===false?'关':'开'),'haptic'),btn('音效 '+(cfg.sound?'开':'关'),'sound'),btn('动态 '+(cfg.reduce?'简化':'标准'),'reduce'))+bar(btn('重玩本关','reset'),btn('精简画面','clean'),btn('继续整理','close',true))+'<p><small>COZY TREK　·　V2.5</small></p>')
}
function levels(){
 let rows=Rooms.map((r,i)=>'<div class="chapter"><img src="'+asset(r.id)+'" alt=""><div><b>'+r.name+'</b><div>'+[i,5+i,10+i,15+i].map(l=>'<button aria-label="第 '+(l+1)+' 关" class="level '+(l===s.lv?'current':cfg.won.includes(l)?'won':'')+'" data-act="stage:'+l+'">'+(l+1)+(cfg.won.includes(l)?svg('check'):'')+'</button>').join('')+'</div></div></div>').join('');
 show('小铺地图','<small>轻松 · 进阶 · 挑战 · 特快<br>已完成 '+cfg.won.length+'/20</small>'+rows+bar(btn('查看明信片','album'),btn(done(s)?'查看结算':'回到本关','close',true)))
}
function collected(i){return i===5?cfg.home||cfg.won.length===LEVELS:cfg.won.some(n=>n%5===i)}
function album(){
 show('旅行明信片','<small>本关碎片 '+s.found+'/3　·　每找到一片，换单 +1</small><div class="gallery">'+[0,1,2,3,4,5].map(i=>'<button data-act="card:'+i+'" class="'+(collected(i)?'':'locked')+'"><img src="'+post(i)+'" alt="">'+(collected(i)?'':svg('lock'))+(Rooms[i]?.card||'回家的路')+'</button>').join('')+'</div>'+bar(btn('回到地图','levels'),btn('继续','close',true)))
}
function card(i){
 let yes=collected(i);
 show(Rooms[i]?.card||'回家的路','<div class="post '+(yes?'':'locked')+'"><img src="'+post(i)+'" alt="">'+(yes?'':svg('lock'))+'</div><p>'+(yes?['留一只热牛角包，给早起送信的你。','海风有点咸，信里藏着夏天。','今天，向日葵比我还高了一点。','带上小熊，去阁楼坐一趟小火车。','雪落了一夜，炉火还在等你。','走遍小镇，最喜欢的依旧是回家的路。'][i]:i===5?'完成全部 20 关后解锁':'完成「'+Rooms[i].name+'」任意一关后解锁')+'</p>'+bar(btn('返回相册','album',true)))
}
function mail(){
 pending=false;
 show('邮差小猫来收信啦','<div class="post mailing"><img src="'+post(s.ri)+'" alt="旅行明信片"></div><b>'+Rooms[s.ri].card+'</b><p>已集齐 3 枚碎片。寄出后，房间会留下一枚纪念章。</p>'+bar(btn('寄出明信片','mail',true)),false);sound('paper')
}
function finish(){
 pending=false;let final=cfg.won.length===LEVELS;
 show(final?'小镇全部整理好了':'小铺焕然一新','<small>第 '+(s.lv+1)+' 关　·　'+Rooms[s.ri].name+'　·　收好 '+s.count+' 件</small><div class="post"><img src="'+post(final?5:s.ri)+'" alt="小猫旅行明信片"></div><b>'+ (final?'回家的路':Rooms[s.ri].card)+'</b><p>明信片碎片 3/3　 ·　 已完成 '+cfg.won.length+'/20 关</p>'+bar(btn('地图','levels'),btn('相册','album'),btn(final?'再玩一次':'下一关',final?'replay':'next',true)),false);
 burst(modal.querySelector('.post'),26);sound('end')
}
function begin(n){let last=s.lv;once.clear();app.classList.remove('expanded');$('title').setAttribute('aria-expanded','false');s=makeStage(n,cfg.mode);logEvent(n===last?"retry":"start",{from:last+1});historyList=[];scene();save();if(n>0)toast(n<2?'先装满一篮，下一篮会自动补上':n<5?'移开前面的物品，就能拿到后面那件':n<10?'点暂存格里的物品，可以换到当前篮子':n<15?'看清露出的边角，再决定从哪一堆开始':'留意下一篮，暂存的物品会自动装入',2400)}
function change(n){
 if(s.lv===n){if(done(s))begin(n);else closeDialog();return}
 if(!done(s)&&historyList.length){show('切换关卡','<p>将从头开始第 '+(n+1)+' 关。当前这一局的进度会重置，获得的明信片会保留。</p>'+bar(btn('留在本关','close'),btn('去第 '+(n+1)+' 关','go:'+n,true)));return}
 begin(n)
}
function closeDialog(){if(done(s)){if(!cfg.posted?.includes(s.ri))mail();else finish()}else if(s.bag.length===LIMIT)overload();else hide()}
modal.onclick=e=>{
 let a=e.target.closest('button')?.dataset.act;if(!a){if(e.target===modal&&modal.querySelector('.x'))closeDialog();return}
 let [k,num]=a.split(':'),i=Number(num);
 switch(k){
 
 case 'mode':show('重新布置面包房','<p>开始 '+(i===112?'经典密集版':i+' 件版')+'，替换当前局。已获得的明信片会保留。</p>'+bar(btn('取消','close'),btn('开始','new:'+i,true)));break;
 case 'new':cfg.mode=i;begin(0);break;
 case 'export':exportGame();break;case 'import':importGame();break;
 case 'restore':try{confirmRestore(localStorage.getItem(storeId+'.bak'))}catch{confirmRestore(null)}break;
 case 'repair':try{localStorage.setItem(storeId+'.previous',localStorage.getItem(storeId)||'')}catch{} 
 case 'accept':if(incoming){applySave(incoming);incoming=null;scene();save();closeDialog()}break;
 case 'mail':cfg.posted=[...new Set([...(cfg.posted||[]),s.ri])];logEvent('post');save();finish();break;
 case 'about':show('试玩与反馈','<p>COZY TREK · V2.5 中文测试版</p><p>游戏进度保存在当前浏览器。本次操作记录只留在页面内存，刷新后清除。导出的文件由你保管，游戏不会发送试玩记录。</p><p>发现问题时可导出记录，在原试玩渠道说明关卡、机型和操作步骤。切换设备前请导出进度。</p>'+bar(btn('本次记录','log'),btn('返回','close',true)));break;
 case 'demo':replay();break;
 case 'gift':if(!cfg.gifts?.includes(s.lv)){cfg.gifts=[...(cfg.gifts||[]),s.lv];s.hints++;logEvent('gift');hide();hint()}break;
 case 'perf':statusPanel();break;
 case 'perfToggle':perfRun=!perfRun;if(perfRun){frames=[];lastFrame=0;requestAnimationFrame(perfLoop);hide()}else statusPanel();break;
 case 'log':exportLog();break;
 case 'close':closeDialog();break;case 'stage':change(i);break;case 'go':begin(i);break;
 case 'levels':levels();break;case 'album':album();break;case 'card':card(i);break;
 case 'reset':show('重新整理','<p>要从头开始本关吗？</p>'+bar(btn('取消','close'),btn('重新开始','replay',true)));break;
 case 'replay':begin(s.lv);break;case 'undo':undo();break;case 'swap':swap(i);break;
 case 'clean':hide();app.classList.remove('expanded');app.classList.add('clean');toast('轻点顶部空白处，恢复工具栏',2000);break;case 'haptic':cfg.haptic=cfg.haptic===false;save();settings();break;case 'sound':cfg.sound=!cfg.sound;save();settings();sound('tap');break;
 case 'reduce':cfg.reduce=!cfg.reduce;app.classList.toggle('calm',cfg.reduce);save();settings();break;
 case 'next':{let n=(s.lv+1)%LEVELS;while(cfg.won.includes(n)&&cfg.won.length<LEVELS)n=(n+1)%LEVELS;begin(n);break}
 }
};
$('levels').onclick=()=>{if(!pending)levels()};
$('settingsBtn').onclick=()=>{if(!pending)settings()};
$('back').onclick=()=>{if(!pending||done(s))undo()};
$('hintBtn').onclick=()=>{if(!pending)hint()};
$('swapBtn').onclick=()=>{if(!pending)exchangeDialog()};
$('albumBtn').onclick=()=>{if(!pending)album()};
$('rack').onclick=e=>{let t=e.target.closest('button');if(t&&!pending)exchangeDialog(+t.dataset.id)};
$('targets').onclick=e=>{let t=e.target.closest('button');if(t&&!pending&&!t.disabled){let id=s.slots[+t.dataset.k];if(id!=null){let b=suggest(s,id);peek(id,Names[id]+'还差 '+(s.need[id]-s.got[id])+' 件'+(b?.d?'，都被压住了':''));bounce(t)}}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden&&modal.querySelector('.x'))closeDialog()});

$('targets').addEventListener('pointerdown',e=>{let t=e.target.closest('[data-k]');if(t&&!t.disabled){let id=s.slots[t.dataset.k];if(id!=null)peek(id,Names[id]+' · 还差 '+(s.need[id]-s.got[id])+' 件')}});
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(document.hidden){ctx?.suspend().catch(()=>{});release();selection=null;flush()}});
let resumeCozy=false;try{resumeCozy=!!localStorage.getItem(storeId)}catch{}
init();
const enterCozy=document.getElementById('enterGame');
enterCozy.textContent=resumeCozy?'继续游戏':'开始游戏';enterCozy.disabled=false;
enterCozy.onclick=()=>{document.getElementById('welcome').hidden=true;if(!cfg.taught&&s.lv===0&&modal.hidden){clearTimeout(nudgeT);let a=suggest(s,50);if(a)mark(a.p,1750)}window.dispatchEvent(new Event('resize'))};

if(location.protocol!=='file:'&&typeof offlineData==='undefined'){
 let l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./worker.js').catch(()=>toast('未开启离线缓存，可使用单文件版'))
}
