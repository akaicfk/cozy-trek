'use strict';
const Rooms=[
 {id:'bakery',name:'晨光面包房',card:'出炉的香气',ids:[50,6,51,49,52,55,1,47,9,2,53,0,4,54,8,48,57,58,3,46,56,7,22,5,59,60,34,10,12,13]},
 {id:'harbor',name:'海风邮局',card:'写给灯塔的信',ids:[12,17,63,15,18,19,14,16,44,13,42,45,40,10,43,59,56,68,65,60,61,62,69,49,24,34,67,54,58]},
 {id:'garden',name:'玻璃花房',card:'向阳而开',ids:[20,21,23,22,47,8,1,41,2,46,7,43,6,12,19,62,71,60,56,57,49,53,58,70,40,54,65,68,69]},
 {id:'toys',name:'阁楼玩具店',card:'会飞的玩具',ids:[24,25,27,26,28,29,30,31,11,13,45,10,18,40,43,14,32,4,67,66,63,70,59,56,68,15,16,17,61]},
 {id:'cabin',name:'雪山木屋',card:'壁炉边的晚安',ids:[32,34,39,33,35,36,37,38,11,43,47,13,7,2,40,10,19,14,61,64,65,69,70,60,57,53,71,49,58]}
];
const bigProps=[[72,75,73,74,77,76,78,79],[80,81,82,83,77,71,62,74],[84,85,86,87,77,78,72,73],[88,89,90,91,81,77,83,80],[92,93,94,95,77,78,81,83]], accents=[[[23,58],[30,67],[67,68],[49,56],[51,88],[72,88],[79,92],[61,96],[38,86],[57,94],[45,96],[49,93],[94,68],[28,96]],[[54,92],[56,81],[31,83],[49,86],[50,40],[35,26],[41,25],[65,32],[65,86],[69,93],[80,71],[23,70],[38,93],[60,81]],[[34,92],[43,85],[46,89],[29,80],[60,91],[72,72],[57,89],[80,62],[27,65],[9,46],[37,77],[75,89],[30,89],[51,95]],[[63,75],[49,81],[51,93],[36,84],[68,73],[43,86],[73,74],[63,85],[27,79],[18,73],[57,81],[77,78],[74,86],[73,93]],[[39,89],[43,92],[27,80],[12,84],[69,92],[69,78],[58,95],[82,65],[58,58],[65,62],[49,67],[53,71],[32,96],[76,73]]];
for(let [i,room] of Rooms.entries())room.ids=[...new Set([...room.ids.slice(0,3),...bigProps[i],...room.ids.slice(3)])];
const Names='牛角包 草莓篮 茶壶 纸杯蛋糕 甜甜圈 牛奶瓶 果酱 饼干 柠檬 烤箱手套 闹钟 小熊 信封 礼盒 旅行箱 贝壳 望远镜 救生圈 纸船 钥匙 向日葵 洒水壶 盆花 蝴蝶 小黄鸭 小火车 皮球 兔子 火箭 赛车 鼓 木马 毛线帽 手套 热可可 提灯 松果 袜子 吉他 雪人 相机 蘑菇 漂流瓶 手账本 海星 蓝鲸 苹果 蜂蜜 牛奶盒 藤篮 樱桃派 三明治 橄榄油 瓷碗 茶叶罐 草莓蛋糕 购物袋 花瓷壶 方巾 纸箱 保温杯 野餐垫 草帽 帆船 毛衣 相框 小吉他 机器人 双筒镜 报纸 靠垫 鸟屋 食材袋 苹果箱 餐盘 砧板 面包箱 食谱 水果篮 厨房秤 包裹 木箱 信件 蓝背包 花箱 陶盆 蕨盆栽 花束 玩具箱 积木 娃娃屋 小隧道 毛毯 毛线篮 雪靴 柴火'.split(' ');
const LIMIT=6,LEVELS=20;
const ImageDims=[[207,188],[203,207],[207,190],[183,207],[207,191],[119,207],[200,207],[207,184],[200,207],[188,207],[169,207],[178,207],[207,171],[207,204],[207,198],[207,185],[207,196],[207,179],[207,156],[207,187],[198,207],[207,166],[193,207],[207,189],[207,195],[204,207],[207,203],[207,205],[182,207],[207,157],[207,206],[207,183],[173,207],[192,207],[207,205],[148,207],[178,207],[192,207],[204,207],[176,207],[206,207],[207,202],[178,207],[207,193],[207,202],[207,182],[186,207],[205,207],[131,207],[204,207],[207,181],[207,147],[95,207],[207,149],[182,207],[191,207],[169,207],[196,207],[207,164],[207,189],[100,207],[207,161],[207,175],[187,207],[207,190],[196,207],[189,207],[180,207],[207,184],[207,177],[207,191],[192,207],[182,207],[207,196],[207,172],[207,187],[207,204],[207,207],[207,200],[182,207],[195,207],[207,203],[207,168],[198,207],[206,207],[194,207],[207,199],[203,207],[207,204],[188,207],[197,207],[207,205],[207,200],[207,207],[207,204],[207,179]];
// Physical spans in the same scale as the furniture. The center-to-base offset
// depends on the sprite silhouette, so flat things really rest on the surface.
const spans=[
 7.4,7.5,8.9,6.2,5.8,8.6,6.8,5.1,6.2,8,6.7,9.3,
 6.4,7.4,10.7,6.4,9.3,10.3,6.9,5.7,8.5,10.0,9.5,5.6,
 6.5,9.3,8.8,9.3,8.7,8.7,7.5,11,8.9,7.6,7.4,8.8,
 5.4,9.1,13,8.2,7.2,5.8,9.1,8,6.6,8.6,5.3,6.7,
 9.2,11.9,9.1,9.9,10.4,8.4,7.2,7.3,10.6,9.8,9.2,11.2,
 9.5,10.8,10.8,9.8,10.8,8.6,11.6,8.2,8,9.3,10.6,9.1,
 12.8,11.9,8.3,11.6,12.1,10.6,11.6,9.4,11.7,11.9,9.1,12.2,12.5,10,12.3,12.2,12.5,10.3,11.3,12.0,12.4,11.8,11.6,11.3
];
const low=new Set([75,82,0,4,7,9,12,16,17,18,19,20,23,28,29,32,33,37,38,42,43,44,50,51,58,61,62,64,66,68,69,70]);
const standing=new Set([72,73,74,76,77,78,79,80,81,83,84,85,86,87,88,89,90,91,92,93,94,95,3,5,6,10,11,13,14,21,22,25,27,31,35,39,47,48,49,52,54,56,57,59,60,63,65,67,71]);
function photoGeometry(id,size){let [w,h]=ImageDims[id];return size*h/Math.max(w,h)*(low.has(id)?.19:standing.has(id)?.375:.30)}
// Each polygon is traced on the actual artwork. Its quota describes a surface,
// not a regular row of sprites. Points represent the feet of the objects.
const surfaces=[
 [
 [9,.95,49,26.5, 64,27, 96,37, 96,41, 71,34],
 [27,1,21,61, 46,47, 79,61, 58,75],
 [2,.9,29,53,35,49,39,51,33,55],
 [3,.95,74,76,79,72,86,76,81,79],
 [6,1,14,81,20,78,43,87,37,91],
 [8,.99,4,74,16,68,18,76,10,83,7,92,4,94],
 [10,1,89,70,96,65,96,97,82,96,76,92,90,83],
 [10,1.02,7,93,15,89,28,92,46,95,56,92,74,89,85,96,65,97,6,97],
 [4,1.04,45,83,56,86,66,82,70,85,59,92,45,89]
 ],
 [
 [6,.96,4,32,26,27,40,26,33,29,4,36],
 [8,.99,57,28,66,28,96,39,96,42,69,33],
 [22,1.02,15,45,32,38,77,58,61,66],
 [2,.88,20,59,23,58,26,60,21,61],
 [2,.9,42,69,45,67,49,70,44,71],
 [8,1,4,49,13,52,15,64,32,72,19,76,4,69],
 [11,1,81,52,96,59,96,86,87,78,77,82,69,78,83,71],
 [15,1.04,4,95,11,91,25,90,31,79,43,81,55,87,66,82,73,88,89,92,95,97,4,97],
 [3,.94,6,81,13,77,24,82,16,86],
 [3,.99,74,83,88,79,92,83,80,87]
 ],
 [
 [7,.94,11,42,35,30,43,31,15,45],
 [7,.94,57,26,67,27,86,35,82,37],
 [25,1.02,16,56,42,43,82,63,56,76],
 [5,.95,36,39,49,33,60,39,54,44,43,41],
 [10,.97,4,51,11,48,12,63,20,70,10,79,4,82],
 [8,1,84,54,96,59,96,76,76,86,67,86,86,72],
 [12,1.02,4,84,33,74,53,91,67,89,72,96,4,97],
 [5,1,74,91,95,82,96,96,82,97]
 ],
 [
 [7,.95,4,32,29,26,34,26,5,39],
 [7,.94,61,27,69,27,96,34,96,40],
 [28,1,15,54,59,43,84,57,36,70],
 [4,.93,40,39,50,31,59,36,47,42],
 [8,1,4,58,13,53,16,72,29,82,23,86,8,76],
 [11,.99,64,78,87,63,96,60,96,75,81,76,77,89,64,90],
 [10,1,17,96,25,84,37,88,58,80,66,91,82,95,84,97],
 [3,.91,4,83,12,79,20,82,10,87],
 [2,.87,86,80,91,78,96,80,91,83]
 ],
 [
 [5,.96,4,28,17,27,23,28,9,32,4,32],
 [7,.92,61,40,69,37,95,49,92,53],
 [2,.85,35,32,43,28,46,29,37,33],
 [15,1,6,69,39,55,47,59,17,74],
 [15,.99,30,76,55,64,71,72,47,84],
 [4,.94,50,55,55,50,60,59,57,62,51,61],
 [10,1.02,69,69,82,64,96,71,96,89,84,93,78,87],
 [10,1.03,4,83,19,85,29,94,47,92,62,93,78,96,6,97],
 [3,.9,24,86,30,83,35,87,29,90],
 [3,.9,62,85,67,82,72,84,68,88]
 ]
];
function arrange(ri,r){
 const loc=[];
 for(let [row,[number,k,...pts]] of surfaces[ri].entries()){
  let xs=pts.filter((_,i)=>!(i%2)),ys=pts.filter((_,i)=>i%2);
  function inside(x,y){let a=false;for(let i=0,j=xs.length-1;i<xs.length;j=i++)
   if((ys[i]>y)!==(ys[j]>y)&&x<(xs[j]-xs[i])*(y-ys[i])/(ys[j]-ys[i])+xs[i])a=!a;
   return a}
  for(let i=0;i<number;i++){
   let best,score=-1;
   for(let t=0;t<65;t++){
    let x=Math.min(...xs)+r()*(Math.max(...xs)-Math.min(...xs)),y=Math.min(...ys)+r()*(Math.max(...ys)-Math.min(...ys));
    if(!inside(x,y))continue;
    let d=100;for(let p of loc)d=Math.min(d,Math.hypot(x-p.x,(y-p.y)*1.14));
    d*=.85+r()*.3;
    if(d>score){best={x,y,row,k};score=d}
   }
   if(best&&score>3.7)loc.push(best)
  }
 }
 return loc.map(p=>({...p,x:p.x/100,y:p.y/100}))
}

function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function mix(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function breakfast(count){
 const order=[50,6,51,0,1,59],need={},got={},piles=[],plan=[];
 const coords=[
 [[.433,.506],[.585,.615],[.407,.624]],
 [[.505,.565],[.338,.564],[.632,.57]],
 [[.498,.661],[.542,.493],[.70,.615]],
 [[.263,.585],[.585,.69],[.755,.282]],
 [[.367,.829],[.864,.329],[.219,.779]],
 [[.486,.949],[.785,.714]]];
 let n=0;
 for(let [j,id] of order.entries()){
 let num=need[id]=count===12?[3,2,3,1,1,2][j]:3;got[id]=0;
 for(let [x,y] of coords[j].slice(0,num-(id===59?1:0))){
 const i=piles.length,stack=[],piece=(id,size,dx=0,dy=0)=>({id,n:n++,size,h:size*.274,dx,dy,angle:Math.sin(n*4)*.061});
 if(id===6&&plan.length===need[id]+2){stack.push(piece(59,.098));plan.push(i)}
 stack.push(piece(id,[.105,.082,.10,.098,.095,.112][j],.015,-.042));plan.push(i);
 piles.push({i,x,y:y+stack[0].h,cx:x,cy:y,stack,stamp:[8,count-2,count].includes(n)});
 }}
 return {lv:0,ri:0,short:true,count,order,need,got,piles,plan,slots:order.slice(0,3),queue:order.slice(3),bag:[],found:0,swaps:1,hints:3,pan:.50};
}
function classic(lv,mode=18){
 if(!lv&&mode!==112)return breakfast(mode===12?12:18);

 let r=rng((lv===0?8135:36731)+lv*919),ri=lv%5,tier=Math.floor(lv/5),room=Rooms[ri],list=room.ids,orderN=28+tier*2+(ri%2),
order=tier?mix(list.slice(0,orderN+1),r).slice(0,orderN):list.slice(0,3).concat(mix(list.slice(3,orderN),r)),need={},got={};
 for(let [i,id] of order.entries()){need[id]=4+Number((i+ri)%4===2)+Number(tier===2&&i%4===1)-Number(!tier&&i%4===3);got[id]=0}
 let pileLoc=arrange(ri,r);
 for(let [x,y] of accents[ri]){
  if(pileLoc.every(p=>Math.hypot(x-p.x*100,y-p.y*100)>3.38))
    pileLoc.push({x:x/100,y:y/100,k:1.02,row:50});
 }
let seq=[],ids=order.slice(),active=ids.splice(0,3),left={...need};
 // Build a solvable order. A blocker can be parked just before its own request opens.
 let blockSteps=new Set();
 while(active.length){
 let current=active[0],extra=ids.length?Math.min(1+Number(lv>=4)+Number(tier===2),left[ids[0]]-1):0;
 if(ids.length&&(seq.length===0?lv>=2:r()<.25+.23*tier)){
  for(let b=0;b<extra;b++){blockSteps.add(seq.length);seq.push(ids[0]);left[ids[0]]--}
 }
 let chunk=Array(left[current]).fill(current);left[current]=0;
 for(let a of active.slice(1)){let take=Math.min(left[a]-1,1+Math.floor(r()*2));for(let j=0;j<take;j++){chunk.push(a);left[a]--}}
 let tail=chunk.splice(chunk.indexOf(current),1);seq.push(...mix(chunk,r),...tail);active.shift();if(ids.length)active.push(ids.shift());
 }
 let count=seq.length;
 let piles=pileLoc.map((p,i)=>({...p,i,stack:[],stamp:false}));
 let plan=[],forced=null,placed={};
 for(let [j,id] of seq.entries()){
 let near=piles.filter(p=>p.stack.length<3&&!p.stack.some(v=>v.id===id));
 let open=near.filter(p=>p.stack.length===0);
 let work=near.filter(p=>p.stack.length>0);
 let pick=(arr)=>arr[Math.floor(r()*arr.length)];
 let a=forced||((count-j>open.length && j>2 && r()<.105+.08*tier)?pick(work):null)||pick(open)||pick(near)||pick(piles);
 // The first few targets are distributed in the first field of view.
 if(id>=72&&!forced&&open.length){
 let opts=open.filter(a=>a.y>.46&&a.x>.14&&a.x<.86);
 if(j%3===1&&opts.length)opts=opts.filter(a=>a.y>.77);
 if(opts.length)a=pick(opts)
 }
 if(j<4&&!forced){
 let front=open.filter(p=>p.x>.315&&p.x<.686&&p.y>.35&&p.y<.89);
 a=pick(j===0?front.filter(p=>p.y>.44&&p.y<.68):front)||a
 }
 let prior=placed[id]||(placed[id]=[]);
 // Keep repeated silhouettes spread across the room rather than touching.
 let far=b=>prior.every(q=>Math.hypot(q.x-b.x,q.y-b.y)>.16);
 if(!forced&&prior.length&&!far(a)){
   let alternatives=(a.stack.length?work:open).filter(far);
   let visible=alternatives.filter(b=>b.x>.3&&b.x<.7);
   if(j<6&&visible.length)a=pick(visible);
   else if(alternatives.length)a=pick(alternatives);
 }
 prior.push(a);
 forced=blockSteps.has(j)&&!blockSteps.has(j+1)&&a.stack.length<3?a:null;
 let d=a.stack.length;
 let size=spans[id]*.0105*(.93+.14*r())*a.k;
 let angle=(r()-.5)*(standing.has(id)?.09:low.has(id)?.94:.31);
 if([5,52,60,48,47,54,6,35,57,56,10,40,14].includes(id)&&r()<.22)angle=(.98+r()*.59)*(r()<.5?-1:1);
 let h=photoGeometry(id,size);
 let adjY=Math.abs(angle)>.86&&standing.has(id)?.55:1;
 let dir=(a.x>.76?-1:a.x<.28?1:r()<.5?-1:1);
 let piece={id,n:j,angle,dx:d?dir*(.025+r()*.012):0,dy:d?-d*(.013+r()*.014):0,size,h:h*adjY};
 a.stack.push(piece);plan.push(a.i);
 }
 const groups=mix(piles.filter(p=>p.stack.length>1),r);
 for(let p of piles)if(p.stack.length&&!groups.includes(p))groups.push(p);
 for(let p of groups.slice(0,3))p.stamp=true;
 // Separate clickable centers while preserving each support surface.
 for(let pass=0;pass<4;pass++)for(let p of piles){
   if(!p.stack.length)continue;
   let h=p.stack[0].h;
   for(let q of piles){
    if(q===p||!q.stack.length)continue;
    let dx=p.x-q.x,dy=(p.y-h)-(q.y-q.stack[0].h),d=Math.hypot(dx,dy)||.001;
    let delta=(.046-d)*.48;
    if(delta>0){p.x+=dx*delta/d;p.y+=dy*delta/d;q.x-=dx*delta/d;q.y-=dy*delta/d}
   }
   p.x=Math.min(.96,Math.max(.04,p.x));p.y=Math.min(.958,Math.max(.271,p.y))
 }

// Align props with the edge of each built-in wall counter.
 for(let p of piles){
  if(ri===1&&p.y<.38&&p.x<.45)p.y=Math.min(p.y,.376-.28*p.x);
  if(ri===1&&p.y<.47&&p.x>.55)p.y=Math.min(p.y,.048+.39*p.x);
  if(ri===2&&p.row===1)p.y=Math.min(p.y,.025+.39*p.x);
  if(ri===2&&p.row===0)p.y=Math.min(p.y,.491-.445*p.x);
  if(ri===0&&p.row===0)p.y=Math.min(p.y,.055+.376*p.x);
  if(ri===0&&p.row===0&&p.x<.6)p.y=.274;
  if(ri===0&&p.row===7)p.y=Math.min(.96,p.y+.04);
  if(ri===4&&p.row===1)p.y=Math.min(p.y,.137+.428*p.x);
  if(ri===4&&p.row===0)p.y=Math.max(.274,.337-.38*p.x);
  if(ri===4&&p.row===3)p.y=Math.min(p.y,.771-.47*p.x);
 }
 
 // A revealed piece settles into the footprint of the item that was covering it.
 // Leave a distinct contact region even for narrow objects behind larger ones.
 let used=piles.filter(p=>p.stack.length);
 for(let p of used){
  p.cy=p.y-p.stack[0].h;p.cx=p.x;
  p.clear=Math.max(...p.stack.map(v=>v.size));
 }
 for(let pass=0;pass<22;pass++){
 for(let [i,p] of used.entries()){
  for(let j=0;j<i;j++){
   let q=used[j], dx=p.cx-q.cx,dy=p.cy-q.cy,dd=Math.max(.00001,Math.hypot(dx,dy));
   let delta=Math.min(.062,Math.max(.049,Math.max(p.clear,q.clear)*.49))-dd;
   if(delta>0){let k=delta*.47/dd;p.cx+=dx*k;p.cy+=dy*k;q.cx-=dx*k;q.cy-=dy*k}
  }
  p.cx=Math.max(.045,Math.min(.955,p.cx));p.cy=Math.max(.242+.255*p.clear,Math.min(.958,p.cy))
 }}
 return {lv,ri,need,got,order,slots:order.slice(0,3),queue:order.slice(3),piles,bag:[],found:0,swaps:1,hints:3,count,plan};
}
// Per-room delivery briefs. The last piece in each opening line shares a blocking type.
const routes=[
[50,6,51,59,0,1],[12,63,17,80,15,19],[20,23,21,85,8,22],[25,27,24,89,26,29],[34,32,39,92,35,37],
[50,55,0,54,6,48],[63,18,12,81,16,17],[21,22,20,84,23,41],[27,31,29,88,28,24],[35,34,32,95,36,33],
[6,51,50,49,55,0],[17,16,15,80,42,12],[23,41,22,86,21,20],[29,24,25,91,27,26],[39,35,33,93,32,34],
[0,1,55,76,50,6],[42,19,18,83,63,17],[22,8,20,87,23,21],[28,31,27,90,29,25],[36,37,34,94,39,35]];
const briefs=['找齐三只派，纸箱可以留到最后','先沿码头找信封，给帆船留出空位','先拿向日葵，蝴蝶藏在花间','先收小火车，再找车身下的玩具','从热可可开始，找齐窗边的冬装','先移茶叶罐，取出最后一只樱桃派','移开木箱，在船帆与信封之间选一单','移走花箱，先找水壶或盆花','挪开玩具箱，找出压住的兔子','先搬柴火，让提灯露出来','从藤篮下找果酱，或从另一侧找三明治','隔着两层包裹，先取救生圈或望远镜','从蕨盆栽下放出蝴蝶，或去采蘑菇','穿过小隧道找赛车，另一侧藏着小火车','先挪毛线篮，挑雪人或手套优先','面包箱分两侧，先收牛角包可少占一格','蓝背包下的钥匙比漂流瓶更容易取出','花束压住盆花，先收柠檬少腾一格','娃娃屋后有火箭，先收木马更省位置','雪靴下找松果，先装袜子能少占一格'];
function makeStage(lv,mode=18){return ground(weave(delivery(lv,true),true))}
function layoutBase(lv,mode=18){
 if(lv===0&&mode!==112){
 let a=classic(0,mode);a.layout=13;
 // Reserving the box until the third delivery now gives a zero-storage solution.
 a.queue=[59,0,1];a.order=a.slots.concat(a.queue);
 const t=a.piles.find(p=>p.stack.length>1);
 a.plan=a.plan.filter(i=>i!==t.i);a.plan.splice(3,0,t.i,t.i);return a
 }
 if(!lv)return classic(lv,mode);
 return delivery(lv)
}
function delivery(lv,updated=false){
 const ri=lv%5,tier=Math.floor(lv/5),base=classic(ri+5,112),pool=base.piles.filter(p=>p.stack.length&&p.cy>.272&&p.cy<.939);
 const order=[...new Set([...routes[lv],...Rooms[ri].ids])].slice(0,[9+ri,15+ri,25,18+ri][tier]);
 const need={},got={},piles=[],plan=[];let count=0;
 const depth=tier===3?[[1,2,2],[2,1,2],[2,1,1],[2,1,2],[2,1,2]][ri]:[tier,tier,tier],g=depth.reduce((a,b)=>a+b);
 const total=updated?[44,52,58,66,72,80,88,92,98,104,112,125,130,136,142,112,119,124,131,138][lv]:[30+ri*5,68+ri*4,ri===1?148:116+ri*4,85+ri*5][tier];
 let seed=(lv*345678+37)>>>0;let rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let anchors=tier===3?[
 [[.27,.56],[.74,.63],[.5,.84]],
 [[.28,.43],[.81,.64],[.52,.89]],
 [[.68,.6],[.26,.55],[.73,.88]],
 [[.81,.64],[.23,.56],[.6,.32]],
 [[.27,.63],[.57,.75],[.87,.67]]][ri]:[[.43,.53],[.64,.6],[.32,.62],[.59,.76],[.8,.35]];
 let spaces=[];
 while(pool.length){
 let best=-Infinity,pick=0;
 for(let [j,p] of pool.entries()){
 let [x,y]=anchors[(tier===3?spaces.length:spaces.length+ri)%anchors.length];
 let d=spaces.length<3?-Math.hypot(p.cx-x,p.cy-y):Math.min(...spaces.map(q=>Math.hypot(p.cx-q.cx,p.cy-q.cy)))+rnd()*.01;
 if(d>best){pick=j;best=d}
 }
 spaces.push(pool.splice(pick,1)[0])
 }
 let free=spaces.slice(3,Math.min(spaces.length,[45,60,74,64][tier]));
 free.sort((a,b)=>a.cx-b.cx);for(let i=free.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[free[i],free[j]]=[free[j],free[i]]}
 function place(source,ids,stamp){
 let p={i:piles.length,cx:source.cx,cy:source.cy,x:source.cx,y:source.y,stack:[],stamp};piles.push(p);
 ids.forEach((id,d)=>{
 let size=Math.min(tier===0?.112:.105,Math.max(.071,spans[id]*.01*(tier===0?1.22:1)));
 let v={id,n:count++,size,h:photoGeometry(id,size),angle:(rnd()-.5)*.16,dx:d?(d%2?1:-1)*.031:0,dy:-.022*d};
 if(!d){
 let fy=Math.min(.956,Math.max(.28,source.y));
 p.cy=Math.max(.272,source.cy+Math.max(-.016,Math.min(.016,fy-v.h-source.cy)));
 p.y=p.cy+v.h;
 }
 p.stack.push(v);need[id]=(need[id]||0)+1;got[id]=0;plan.push(p.i)
 })
 }
 for(let j=0;j<3;j++)place(spaces[j],[...Array(depth[j]).fill(order[3]),order[j]],j===0);
 let ids=[];
 for(let j=0;j<order.length;j++)for(let k=0;k<(j<3?2:j===3&&g?0:2);k++)ids.push(order[j]);
 let delta=total-count-ids.length;
 for(let k=0;k<delta;k++)ids.push(order[k%order.length]);
 ids.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
 let num=Math.min(ids.length,free.length);
 for(let j=0;j<num;j++){
 let takeN=Math.ceil(ids.length/(num-j));let portion=ids.splice(0,takeN);
 if(tier===3&&j%3===ri%3&&j>Math.ceil(num*.45)&&portion.length===2)portion.reverse();
 place(free[j],portion,j===Math.floor(num*.36)||j===num-1)
 }
 if(tier===3){
 let focus=depth.indexOf(1);spaces[0]=piles[focus];
 for(let i=0;i<3;i++)piles[i].route=true;
 }
 let s={lv,ri,layout:13,count,order,need,got,piles,plan:[],slots:order.slice(0,3),queue:order.slice(3),bag:[],found:0,swaps:1,hints:3,pan:spaces[0].cx};
 let copy=JSON.parse(JSON.stringify(s));
 while(!done(copy)&&s.plan.length<count){let a=suggest(copy);if(!a||!take(copy,a.p.i))throw Error('plan '+lv);s.plan.push(a.p.i)}
 return s
}

function advance(s){
 let wins=[],sent=[],again=true;
 while(again){again=false;
 for(let k=0;k<3;k++){
 let id=s.slots[k];if(id==null)continue;
 s.bag=s.bag.filter((v,i)=>{if(v!==id)return true;s.got[id]++;sent.push({i,id,k});return false});
 if(s.got[id]===s.need[id]){wins.push({id,k});s.slots[k]=s.queue.shift()??null;again=true}
 }}
 return {wins,sent}
}
function take(s,i){
 let p=s.piles[i],a=p.stack[0];if(!a)return;
 let k=s.slots.indexOf(a.id);
 if(k<0&&s.bag.length===LIMIT)return;
 p.stack.shift();
 if(k<0)s.bag.push(a.id);else s.got[a.id]++;
 let stamp=p.stack.length===0&&p.stamp;if(stamp){p.stamp=false;s.found++;s.swaps++}
 return {...advance(s),stamp,k,a}
}
function exchange(s,id){
 if(s.swaps<1||!s.bag.includes(id))return;
 let k=s.slots.reduce((b,t,j)=>t!=null&&(b<0||s.got[t]/s.need[t]<s.got[s.slots[b]]/s.need[s.slots[b]])?j:b,-1);
 let i=s.queue.indexOf(id);if(i===-1||k<0)return;
 s.queue.splice(i,1);s.queue.unshift(s.slots[k]);s.slots[k]=id;s.swaps--;
 return {...advance(s),k}
}
function done(s){return s.slots.every(x=>x==null)}
function suggest(s,req=null){
 
 if(s.short)for(let i of s.plan){
 let p=s.piles[i],d=p.stack.findIndex(a=>req==null?s.slots.includes(a.id):req===a.id);
 if(d>=0)return {p,d,id:p.stack[d].id}
 }
 let best=null,score=-Infinity;
 for(let p of s.piles){
 for(let [d,piece] of p.stack.entries()){
 let id=piece.id;if(req!=null?id!==req:!s.slots.includes(id))continue;
 let v= -d*100 + (s.need[id]-s.got[id]===1?12:0)+(p.stamp?4:0)+s.got[id]-piece.n*.007;
 if(v>score){score=v;best={p,d,id}}
 }}
 return best
}
if(typeof module!=='undefined')module.exports={makeStage,take,exchange,done,suggest,LEVELS,Rooms,Names,classic,surfaces,briefs};

const atlas=Names.map((name,id)=>({name,id,column:id%8,row:id>>3,material:[12,13,43,59,68,77,80,82].includes(id)?0:[2,5,6,34,47,53,57,74,85].includes(id)?1:[9,32,33,37,58,64,69,92].includes(id)?2:3}));if(typeof module!=="undefined")module.exports.atlas=atlas;
const footRatio=[0.3877,0.4324,0.3966,0.4324,0.4011,0.4368,0.4368,0.3788,0.4324,0.4368,0.4324,0.4368,0.352,0.4234,0.41,0.3832,0.4056,0.3743,0.3163,0.3788,0.4324,0.3431,0.4368,0.3922,0.41,0.4368,0.4279,0.4324,0.4279,0.3252,0.4324,0.3832,0.4368,0.4324,0.4324,0.4368,0.4324,0.4368,0.4368,0.4368,0.4368,0.4234,0.4324,0.4056,0.4234,0.3788,0.4324,0.4368,0.4324,0.4368,0.3743,0.2984,0.4368,0.3074,0.4368,0.4324,0.4324,0.4368,0.3341,0.3877,0.4368,0.3297,0.3341,0.4368,0.3922,0.4324,0.4368,0.4368,0.3788,0.3699,0.3966,0.4324,0.4279,0.4011,0.3565,0.3877,0.4234,0.4324,0.419,0.4368,0.4324,0.4234,0.3431,0.4324,0.4324,0.4368,0.4145,0.4279,0.419,0.4324,0.4324,0.4234,0.4145,0.4368,0.4279,0.3743];
// Normalized support footprints traced inside each piece of furniture.
// Coordinates are percentages of the original square scene. No vertical faces.
const landingZones=[[["table",21,61,40,49,79,61,58,75],["counter",64,31,70,27.6,99,36.5,99,43],["bench",14,81,20,78,44,87,38,90],["floor",1,74,18.4,64.5,18.7,73.5,1,85],["floor",1,85,11.5,79.5,12,98,1,98],["floor",89.5,71,99,66,99,98,91,98],["floor",61.5,95,75.5,88,82,94.5,88,98.5,61.5,98.5],["floor",13.5,95,17.5,94,29,99,13,99],["floor",44.8,92,55,96,55,99,44,99],["floor",31,95,35,97,35,99,27,99],["seat",74,75,78.5,71,80,72,80,77,77.5,77.7],["seat",30,52.8,36,50,38,50.5,32,54]],[["table",16,48,32,42.5,77,60,61,67.7],["counter",2,37,41,27.3,45,28.6,2,40.5],["counter",56,32.1,62,30,99,41.3,99,46],["floor",1,52,13.6,48,13.8,64,1,73],["floor",2,72,15.5,64.5,17,76,13,74],["floor",28.8,71,32,70,38,74,38,81,30,85],["floor",28,84,43,82,54,79.4,63,85,71,81,71,99,28,99],["floor",80,60,86,56,99,63,99,76,91,74,80,76],["floor",65,83.5,77,76,79,78.8,72,81.7,71,89],["floor",95.8,79,99,78,99,98,94,98],["seat",19,61.5,22,59.5,26,61,23,63],["seat",41,71,45,68.5,50,71,45,73],["basket",6,80,13.6,76.6,23,81.5,17,84.9],["basket",75,83,89,78.6,92,82,80,86.3]],[["table",16,55.7,42.1,42.9,81.5,62.7,56,76.6],["counter",13,42,38,30,43,32,14,45],["counter",53,27.5,58,24.8,82,34,82,39.5],["floor",2,57,12,51,14,53,14,73,1,79],["floor",2,80,15.8,74,18,75.2,29,70.2,36.5,74.8,24,88,12,88,2,82],["floor",2,83,31,78,51,89,52,98,1,98],["floor",37,80,48,84,52,82.5,52,93,44,95],["floor",59,92,71.5,86,69,98,59,98],["floor",86,56,98,61,99,75,82,83,82,80,86,78],["floor",65,83,78,76,78,81,68,86],["bench",72.5,92.5,98.8,77.8,99,99,83,99]],[["table",16,54,57,43,83,57,36,69],["counter",1,35.6,36,21,40,22.5,1,40.5],["counter",61,23.5,65,21,99,34,99,39.6],["floor",1,58.5,14,51,14.5,70,1,75],["floor",1,74,12,71.5,16,74.5,23,79,22.6,83,12,74],["floor",23.8,81,32,88.5,46,85.6,57,83,67.5,80,79,76.5,82,81,82,99,16,99,23.8,95],["floor",85.3,52,98.7,59,99,77,91,75.6,84.4,78],["floor",82.3,91,84,93,88,92,91,95,98,94,99,99,81,99],["seat",85,79.7,90,77,95.5,79.6,91,81.4],["basket",2,80,11.5,75.7,20,81,7.5,85.7]],[["table",30,75,57,63.5,71,70.8,46,82.6],["counter",59,39.5,67,36,98,50.3,91,53.5],["sofa",16.5,66.4,39.8,55.8,47.1,59.7,20.5,72.4],["floor",52.6,58.5,58.5,57,91,73.8,97,72,98.8,88,76,83,72.6,79.2,72.6,70,56.5,62,52.6,64],["floor",76.5,81,99,85,99,99,76.5,99],["floor",1,86,12.6,82,20,84.6,20.6,98.7,1,98.7],["floor",18.6,83.2,28,78.2,29.6,81.6,23.5,84.9],["floor",36.7,89.8,46.8,93.6,59,87.6,59.8,99,36.7,99],["floor",23,99,36,94.3,44,99],["floor",56,98.5,61,95.2,66.2,97.3,73.8,93.5,76,99],["seat",23.6,85.2,28.3,82.3,34.5,85.3,29,88.1],["seat",62.1,84.6,68.3,81.4,73.1,83.9,66.5,87.1]]];

// Generate once per layout. All lower layers get their own sprite baseline.
const landingCache=new Map();
function within(z,x,y){
 let ok=false;
 for(let j=z.length-2,i=1;i<z.length;j=i,i+=2){
  if((z[i+1]>y)!=(z[j+1]>y)&&x<(z[j]-z[i])*(y-z[i+1])/(z[j+1]-z[i+1])+z[i])ok=!ok
 }
 return ok
}
function supported(z,x,y,w){
 return within(z,x,y)&&within(z,x-w,y)&&within(z,x+w,y)&&within(z,x,y-w*.35)&&within(z,x,y+w*.35)
}
const pointCache=[];
function samples(ri){
 if(pointCache[ri])return pointCache[ri];
 let r=rng(763+ri),list=[];
 for(let [index,z] of landingZones[ri].entries()){if(z.handPlaced)continue;
 let xx=z.filter((_,i)=>i%2),yy=z.filter((_,i)=>i&&!(i%2));
 let x0=Math.min(...xx),x1=Math.max(...xx),y0=Math.min(...yy),y1=Math.max(...yy);
 for(let y=Math.max(25.5,y0);y<Math.min(y1,97.4);y+=.81)for(let x=Math.max(4.8,x0);x<Math.min(x1,95);x+=.88){
 let X=x+r()*.68,Y=y+r()*.66;
 if(!supported(z,X,Y,1.11))continue;
 let w=1.11;while(w<3.7&&supported(z,X,Y,w+.18))w+=.18;
 list.push({index,type:z[0],x:X,y:Y,w})
 }
 }
 return pointCache[ri]=list
}
function ground(s){
 let key=[s.lv,s.count,s.layout].join(':');
 if(landingCache.has(key)){s.piles=JSON.parse(landingCache.get(key));return s}
 let pool=samples(s.ri).map(v=>({...v,space:100,nearest:0}));
 const hardFloor=new Set([94,95,14,81,83,88]),delicate=new Set([0,3,4,7,8,34,46,50,51,55]),soft=new Set([32,33,37,64,69,70,92,93,11,27,62]);
 let seenSpots=new Map();let groups=s.piles.filter(p=>p.stack.length).map(p=>{
 let ids=p.stack.map(v=>v.id);
 let boots=ids.includes(94),heavy=ids.some(id=>hardFloor.has(id)),food=ids.some(id=>delicate.has(id)),cozy=ids.some(id=>soft.has(id));
 let span=Math.max(...p.stack.map(v=>v.size*100));
 let priority=boots?100:heavy?80:food?60:cozy?50:0;
 return {p,ids,boots,heavy,food,cozy,span,rank:priority+(p.i<3?10:0)+span}
 });
 // A few original stacks intentionally reveal a drink behind floor props.
 // Reserve the near corner of a stool for the mug and the rug for the boots.
 if(s.ri===4)for(let g of groups)if(g.food&&g.heavy)g.rank+=100;
 if(!s.short)groups.sort((a,b)=>b.rank-a.rank||a.p.i-b.p.i);
 for(let {p,ids,heavy,food,cozy,span,boots} of groups){
 let X=p.cx*100,Y=p.cy*100+footRatio[ids[0]]*span;
 if(s.short&&p.i===5&&ids[0]===59){X=62;Y=59}
 if(s.ri===4&&food&&heavy){
 let left=s.lv===9||p.i===2;
 let cup=left?[31.5,85.6,10]:[65.2,84.6,11],rug=left?[38.9,91.8,7]:[57.6,92.8,7];
 for(let [d,v] of p.stack.entries()){
 let [x,y,k]=v.id===34?cup:rug;
 v.fx=x/100;v.fy=y/100;v.surface=k;v.dx=v.dy=0;
 v.size=v.id===34?.079:.088;v.h=v.size*footRatio[v.id];
 if(!d){p.surface=k;p.cx=p.x=v.fx;p.y=v.fy;p.cy=p.y-v.h}
 for(let t of pool){let dis=Math.hypot(t.x-x,t.y-y);if(dis<t.space){t.space=dis;t.nearest=v.size*100}}
 }
 continue
 }
 let best=-1e9,choice;
 for(let loc of pool){
 let {x,y,type,space,w,nearest}=loc;
 // Keep floor items in front of the flower-shop table stretcher.
 if(s.ri===2&&type==='floor'&&x>14&&x<83&&y<95.5-Math.abs(x-56)*.508)continue;
 if(s.layout>=14){
 if(s.ri===4&&loc.index===3&&x<76)continue;
 if(s.ri===4&&loc.index===7&&y<94-Math.abs(x-47)*.5)continue;
 if(s.ri===0&&loc.index===6&&y<91)continue;
 if(s.ri===1&&loc.index===7&&x<81)continue;
}
if(heavy&&type!=='floor')continue;
 if(type==='sofa'&&(!cozy||food))continue;
 if(type==='seat'&&span>11.5)continue;
 if(s.short&&type==='floor'&&ids[0]!==59)continue;
 if(s.short&&p.i<9&&type!=='table')continue;
 let factor=s.layout===15?Math.min(1,(8.8+y*.032)/span):s.layout>=14?Math.min(1,10.5/span):s.short?1:Math.min(1,9.7/span);
 let size=Math.min(factor*span,w*4.7,(y-(s.layout===15?20:24))*1.7,Math.min(x,100-x)*2.08);
 if(size<6.35&&span>6.35)continue;
 let dist=Math.hypot(x-X,y-Y);
 let score=-dist*(s.short?2.6:1)-Math.max(0,span-size)*2.1;
 if(type==='table')score+=food?10:2;
 if(type==='counter'&&food)score+=10;
 if(type==='bench'&&food)score+=8;
 if(boots&&y<63)score-=20;
 if(type==='floor'&&food)score-=120;
 if(type==='floor'&&!heavy)score-=4;
 if(type==='sofa'&&cozy)score+=29;
 if(type==='seat'||type==='basket')score-=3;
 if(s.layout>=14&&p.i<3&&Math.abs(x-50)>18)score-=40; if(s.short&&p.i<3&&Math.abs(x-50)>16)score-=100;
 let gap=(size+nearest)*(s.layout===15?.365:.42);
 score+=Math.min(space,11)*(s.layout===15?.30:.52)-Math.max(0,gap-space)*8-Math.max(0,5.65-space)*58;
 if(s.layout>=14){
 for(let q of seenSpots.get(ids[0])||[]){
 let delta=Math.hypot(q.x-x,q.y-y);
 score-=Math.max(0,22-delta)*2+Math.max(0,13-delta)*4;
 }
 if(p.i<5&&y>89)score-=12;
 if(type==='floor'&&food)continue;
 if(type==='counter')score+=5;
 if(type==='sofa'&&cozy)score-=9;
}
 
 if(s.layout===15){
   
   if(type==='floor'&&ids.some(id=>[2,5,6,47,48,52,53,54,57,74,75,79].includes(id)))score-=s.ri===0?18:7;
   if(type==='floor'&&ids.includes(75)&&!heavy)continue;
   if(type==='floor'&&ids.includes(6)&&s.lv===0)continue;
   if(type==='counter'&&ids.some(id=>[6,2,47,48,52,53,54,57,74,75,79].includes(id)))score+=7;
   let samePlane=space/(size+nearest);
   score-=Math.max(0,.38-samePlane)*190;
   score-=Math.max(0,6.1-space)*25;
   if(type==='counter'&&y<44)score+=7;
   if(type==='table'&&y<59)score+=4;
   if(Math.abs(x-50)<24)score+=6;
   if(p.i===0&&s.lv===0)score-=1.35*Math.hypot(x-48,y-60);
   if(type==='floor'&&s.ri===1&&loc.index===6&&x<35&&y<87)continue;
   if(type==='floor'&&s.ri===4&&loc.index===3&&x<79)continue;
   if(type==='floor'&&s.ri===3&&loc.index===5&&x>72&&x<81&&y<82)continue;
 }
 if(score>best){best=score;choice={...loc,size}}
 }
 if(!choice)throw Error('missing support '+s.lv+' '+p.i);
 let {x,y,index,size}=choice,z=landingZones[s.ri][index];if(!seenSpots.has(ids[0]))seenSpots.set(ids[0],[]);
 seenSpots.get(ids[0]).push({x,y});
 p.surface=index;p.x=p.cx=x/100;p.y=y/100;
 for(let [d,v] of p.stack.entries()){
 v.size*=size/span;if(s.layout===15){v.size=Math.min(v.size*(.90+y*.00138),size*.01);v.angle*=standing.has(v.id)?.5:1.25;}v.angle=s.layout>=14?v.angle:Math.max(-.045,Math.min(.045,v.angle));
 v.h=v.size*footRatio[v.id];
 v.dx=0;v.dy=0;
 if(d){
 let dir=(d%2?1:-1)*(s.layout>=14&&p.i%2?-1:1);
 for(let k of s.layout>=14?[3.65,3.1,2.6,2.1,1.6,1,.6]:[1.85,1.4,1,.65,.35]){
 let dx=dir*k,dy=-k*(s.layout>=14?.68:.55);
 if(s.layout===15){
   dx*=d===1?.9:1.08;dy*=(d===1?.84:1.34);
   if(k>1.7&&Math.abs(dx)>Math.min(v.size,p.stack[0].size)*46)continue;
 }
 if(supported(z,x+dx,y+dy,v.size*20)){v.dx=dx/100;v.dy=dy/100;break}
 if(supported(z,x-dx,y+dy,v.size*20)){v.dx=-dx/100;v.dy=dy/100;break}
 }
 }
 }
 p.cy=p.y-p.stack[0].h;
 for(let t of pool){
 let d=Math.hypot(t.x-x,t.y-y);
 if(d<t.space){t.space=d;t.nearest=size}
 }
 }
 if(s.layout===15){balance(s);detail(s);fan(s)}landingCache.set(key,JSON.stringify(s.piles));return s
}
if(typeof module!=='undefined')Object.assign(module.exports,{ground,landingZones,supported,footRatio});

// Place mixed groups from the current and upcoming baskets. Only designated
// 'lids' invert the queue, so an entire run can be planned without a swap.
function weave(s,updated=false){
 
 const r=rng(6343+s.lv*271), ids=s.order, tier=Math.floor(s.lv/5),left=ids.map(id=>s.need[id]);
 const food=new Set([0,3,4,7,8,34,46,50,51,55]),floor=new Set([94,95,14,81,83,88]);
 const compatible=(a,b)=>!(floor.has(ids[a])&&food.has(ids[b])||food.has(ids[a])&&floor.has(ids[b]));
 let piles=[],n=0,src=s.piles;
 function put(group,gate=false){
 let i=piles.length,origin=src[i]||{cx:.12+.76*r(),cy:.34+.56*r()};
 let stack=group.map((j,d)=>{
  let id=ids[j];left[j]--;
  let size=updated?Math.min(.119,Math.max(.065,spans[id]*.0098+.004)):Math.min(.114,Math.max(.079,spans[id]*.0116))*(d?1:.99);
  return {id,n:n++,size,h:size*footRatio[id],angle:(r()-.5)*(standing.has(id)?.09:.32),dx:0,dy:0}
 });
 piles.push({i,stack,x:origin.cx,y:origin.cy,cx:origin.cx,cy:origin.cy,gate,stamp:false})
 }
 // First the easy lane, then a fork and finally two staggered covers.
 let lanes=tier?[3,3,3,3][tier]:Math.max(0,Math.min(3,s.lv-1));
 let waves=tier===0?1:tier===1?2:tier===2?3:4;
 for(let w=0;w<waves;w++){
  let base=w*3;
  if(base+5>=ids.length)break;
  let laneOrder=mix([0,1,2],r).slice(0,lanes);
  for(let [k,lane] of laneOrder.entries()){
   let j=base+lane,options=[3,4,5].map(x=>x+base).filter(x=>compatible(j,x)&&left[x]>1);
   if(!options.length||left[j]<1)continue;
   let a=options[(k+s.lv+w)%options.length],group=[a,j];
   if(tier>=2&&k!==w%3){
    let b=options.find(v=>v!==a&&compatible(a,v)&&left[v]>1);
    if(b!=null)group.unshift(b);
   }
   put(group,true);
  }
 }
 // Mix adjacent deliveries without duplicates, with visible singles for every starting basket.
 for(let i=0;i<3;i++)if(left[i]>0)put([i]);
 let target=updated?[39,47,56,51][tier]:[36,44,50,43][tier];
 while(left.some(x=>x>0)){
  let first=left.findIndex(x=>x>0),group=[first],remaining=left.reduce((a,b)=>a+b);
  let depth=Math.min(3,Math.max(1,Math.ceil(remaining/Math.max(1,target-piles.length))));
  if(depth===1&&remaining>4&&r()<(updated?.19:.32))depth=2;
  while(group.length<depth){
   let prev=group[group.length-1],choices=left.map((v,j)=>({v,j})).filter(({j,v})=>v>0&&j>prev&&group.every(x=>compatible(x,j))).slice(0,6);
   if(!choices.length)break;
   choices.sort((a,b)=>b.v-a.v);
   group.push(choices[Math.floor(r()*Math.min(3,choices.length))].j);
  }
  put(group)
 }
 if(n!==s.count||left.some(x=>x))throw Error('basket counts');
 for(let j of [0,Math.floor(.46*piles.length),piles.length-1])piles[j].stamp=true;
 s.piles=piles;s.plan=[];s.layout=updated?15:14;s.pan=.5;
 let c=JSON.parse(JSON.stringify(s));
 while(!done(c)){
  let p=suggest(c)?.p;if(!p||!take(c,p.i)||c.bag.length>=LIMIT)throw Error('stuck '+s.lv);
  s.plan.push(p.i);
 }
 return s
}

// Fan out the buried objects within their furniture surface. Score their
// exposure against neighbouring silhouettes as well as their own pile.
function fan(s){
 let points=s.piles.map(p=>({x:p.x,y:p.y-p.stack[0].h,r:p.stack[0].size,p}));
 for(let p of s.piles){
  let z=landingZones[s.ri][p.surface],parent=p.stack[0];
  for(let i=1;i<p.stack.length;i++){
   let v=p.stack[i],dir=(p.i+i)%2?1:-1,chosen=null,best=-Infinity;
   for(let dx of [0,.012,-.012,.025,-.025,.032,-.032,.039,-.039,.045,-.045]){
    for(let dy of [-.008,-.016,-.024,-.032,-.039,0]){
     let x=p.x+dx,y=p.y+dy;
     if(x<v.size*.47||x>1-v.size*.47||!supported(z,x*100,y*100,v.size*20))continue;
     let dist=Math.hypot(dx,dy+parent.h-v.h),ideal=(v.size+parent.size)*.237;
     let score=-Math.abs(dist-ideal)*260+dir*dx*21-Math.abs(dy+.022)*46;
     for(let q of points){
      if(q.p===p&&!q.sub)continue;
      let gap=Math.hypot(x-q.x,y-v.h-q.y);
      score-=Math.max(0,(q.r+v.size)*(q.sub?.22:.285)-gap)*(q.sub?140:230);
     }
     if(score>best){best=score;chosen={dx,dy}}
    }
   }
   if(chosen)Object.assign(v,chosen);
   points.push({x:p.x+v.dx,y:p.y+v.dy-v.h,r:v.size,p,sub:true});
  }
 }
}

function balance(s){
 const factors=s.piles.map(p=>{
  let f=1;
  for(let q of s.piles){
   if(q===p)continue;
   let d=Math.hypot(p.x-q.x,p.y-q.y);
   let w=(p.stack[0].size+q.stack[0].size)*.5;
   f=Math.min(f,Math.max(.76,d/(.706*w)));
  }
  return f;
 });
 for(let p of s.piles){
  for(let v of p.stack){
   let a=factors[p.i];
   v.size=Math.min(v.size,Math.max(.065,v.size*a));
   v.h=v.size*footRatio[v.id];
  }
  p.cy=p.y-p.stack[0].h;
 }
}

landingZones[3].push(Object.assign(['counter',41.7,25.9,45.5,24.7,54,24.8,58,26.3,53,27.8,46,27.9],{handPlaced:true}));
landingZones[4].push(Object.assign(['floor',49,48,54,46.6,58.4,48.6,58,53.4,54,53,50,50],{handPlaced:true}));
function detail(s){
 function move(i,x,y,index,cap){
  let p=s.piles[i];p.x=p.cx=x;p.y=y;p.surface=index;
  for(let v of p.stack){v.dx=v.dy=0;v.size=Math.min(v.size,cap);v.h=footRatio[v.id]*v.size}
  p.cy=y-p.stack[0].h
 }
 if(s.ri===3){
   let i=({3:4,8:17,13:48,18:43})[s.lv];
   if(s.lv===8){
     let k=s.piles.find(t=>t.i!==17&&!t.stack.some(v=>[88,81,83,14].includes(v.id))&&t.surface===5&&t.stack.length===1);
     if(k){move(i,k.x,k.y,k.surface,.071);i=k.i}
     else i=s.piles.find(t=>t.stack.every(v=>![88,81,83,14].includes(v.id))&&t.stack.length===1).i;
   }
   move(i,.501,.265,10,.072);
 }
 if(s.lv===19){
  move(40,.546,.502,12,.082);
  move(31,.498,.795,0,.082);
  move(16,.465,.725,0,.075);
  let a=s.piles[16].stack,b=s.piles[31].stack;
  for(let v of a){v.size=Math.max(.07,v.size);v.h=v.size*footRatio[v.id]}
 }
}
