/* Example hosts. Every balance decision lives here in the game. */
(function(root){
'use strict'
const J=root.Jumpfolk,W=960,H=510,TAU=Math.PI*2
const games={
 moon:{title:'Moonshot',kind:'Trick shots',scene:'moon',intro:'Tap a star to fly to it. Get every star, then fly into the moon. Can you cross five skies in 24 shots?',allowed:['magnet']},
 wood:{title:'Peach Pairs',kind:'Memory',scene:'wood',intro:'Flip two cards at a time. Reunite all six pairs of friends. Take as long as you like.',allowed:['magnet']},
 coast:{title:'Postcard Dash',kind:'Runner',scene:'day',intro:'Race the mail boat to the lighthouse. Jump over crates and recover the lost letters. Chain three for a shield.',allowed:['dash','doubleJump','shield']},
 sky:{title:'Starfall',kind:'Sky chase',scene:'night',intro:'Catch 12 fallen stars in 30 seconds to relight the observatory. Dodge storms or chain three stars for a shield.',allowed:['magnet','shield','dash']}
}
const rule=(id,allowed=games[id].allowed)=>({game:id,allowed:games[id].allowed.filter(k=>allowed.includes(k))})
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(x,y)=>Math.hypot(x,y)

function memory(person,rules){
 const character=J.parse(person),game=games.wood
 const {active,inactive}=J.resolve(character,rule('wood',rules.allowed).allowed)
 const pool=J.starters.filter(p=>p.look.body!==character.look.body),faces=[character]
 while(faces.length<6)faces.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 const cards=Array.from({length:12},(_,i)=>({face:i%6,up:false,found:false}))
 for(let i=cards.length-1;i>0;i--){const n=Math.floor(Math.random()*(i+1));[cards[i],cards[n]]=[cards[n],cards[i]]}
 let time=0,first=-1,second=-1,turns=0,score=0,wait=0,glow=0,end='',magnet=active.includes('magnet'),last=-1
 function flip(i){
  const c=cards[i]
  if(!c||end||c.found||wait||i===first)return
  c.up=true
  if(first<0){
   first=i
   if(!magnet)return
   magnet=false;i=cards.findIndex((v,j)=>v.face===c.face&&j!==first);cards[i].up=true
  }
  turns++;second=i;wait=.72
  if(cards[first].face===cards[i].face){
   cards[first].found=cards[i].found=true;score++;glow=.62;last=i;wait=score===6?.48:0;if(!wait){first=-1;second=-1}
  }
 }
 return {character,game,active,inactive,wood:true,faces,cards,keys:new Set(),flip,
  jump(){},boost(){},aim(){},
  step(dt){
   if(end)return
   time+=dt;glow=Math.max(0,glow-dt)
   if(wait&&(wait=Math.max(0,wait-dt))===0){
    cards[first].up=cards[second].up=false
    first=second=-1
    if(score===6)end='won'
   }
  },
  get state(){return {time,turns,score,end,glow,last,magnet,jumps:0,dash:0,shield:false}}
 }
}
function paintMemory(ctx,g){
 const s=g.state,t=s.time,jump=Math.sin(s.glow/.62*Math.PI)
 ctx.clearRect(0,0,W,H)
 const x=154+Math.sin(t*.85)*9
 for(let i=0;i<17;i++){
  const u=(i*93+Math.sin(i+t*1.4)*24)%W,v=(i*157+t*12)%H
  ctx.fillStyle='rgba(255,252,182,.8)';ctx.beginPath();ctx.arc(u,v,2+Math.sin(t+i),0,TAU);ctx.fill()
 }
 J.draw(ctx,g.character,{x,y:435-jump*43,time:t,size:264,pose:s.glow?'cheer':'idle'})
 if(s.glow)for(let j=0;j<10;j++){
  let a=-Math.PI*.95+Math.PI*j/10,r=55+125*(1-s.glow/.62)
  ctx.fillStyle=j%2?'#ffec61':'#fffbeb';ctx.beginPath();ctx.arc(x+r*Math.cos(a),271+r*Math.sin(a),s.glow*12,0,TAU);ctx.fill()
 }
}


// Each postcard is a little billiards table. Positions use the 960 x 510 board.
const skies=[
 ['First light',[114,310],[[325,264],[565,214]],[819,160],[]],
 ['Sugar bend',[116,388],[[208,156],[491,132],[724,335]],[885,415],[[427,334,71]]],
 ['Skip stone',[106,172],[[295,407],[548,170],[764,400]],[864,129],[[303,201,54],[552,378,55],[742,179,42]]],
 ['The long way',[868,384],[[705,208],[476,405],[256,212],[446,124]],[95,393],[[559,229,59],[376,284,53],[812,300,25]]],
 ['Lights out',[119,412],[[182,128],[488,282],[812,133],[789,421]],[495,424],[[338,216,68],[657,303,63],[344,427,36],[605,129,31]]]
]
function moonSim(person,rules){
 const character=J.parse(person),game=games.moon,keys=new Set()
 const {active,inactive}=J.resolve(character,rule('moon',rules.allowed).allowed)
 const grab=active.includes('magnet')?66:44
 let time=0,score=0,end='',level=0,shots=0,angle=0,reach=460,clear=0,rest=0,combo=0
 let start,stars,gate,pads,ball,title
 const fx=[],ribbon=[]
 function load(){
  let lights
  ;[title,start,lights,gate,pads]=skies[level]
  ball={x:start[0],y:start[1],vx:0,vy:0}
  stars=lights.map(([x,y])=>({x,y,lit:false}))
  angle=Math.atan2(stars[0].y-ball.y,stars[0].x-ball.x)
  reach=460;clear=0;combo=0;rest=0;ribbon.length=0;fx.length=0
 }
 load()
 const ready=()=>!end&&!clear&&!ball.vx&&!ball.vy
 function aim(x,y){
  if(!ready())return
  const d=dist(x-ball.x,y-ball.y)
  if(d<10)return
  angle=Math.atan2(y-ball.y,x-ball.x);reach=clamp(d,60,560)
 }
 function fire(p){
  const speed=Math.sqrt(reach*1640)
  p.vx=speed*Math.cos(angle);p.vy=speed*Math.sin(angle)
 }
 function burst(x,y,color,n=14){
  for(let i=0;i<n;i++){
   const a=i*2.4,r=52+(i*47)%171
   fx.push({x,y,vx:r*Math.cos(a),vy:r*Math.sin(a),t:.53,color:i%2?color:'#fffad6'})
  }
 }
 function launch(){
  if(!ready())return
  shots++;combo=0;rest=0;fire(ball);burst(ball.x,ball.y,'#ffd168',7)
 }
 // Both the visible guide and the launch use this integrator.
 function fly(p,dt,live){
  const speed=dist(p.vx,p.vy)
  if(!speed)return
  const next=Math.max(0,speed-820*dt),k=(1+next/speed)*dt*.5
  p.x+=p.vx*k;p.y+=p.vy*k;p.vx*=next/speed;p.vy*=next/speed
  if(p.x<40||p.x>920){p.x=clamp(p.x,40,920);p.vx*=-1}
  if(p.y<87||p.y>466){p.y=clamp(p.y,87,466);p.vy*=-1}
  for(const [x,y,r] of pads){
   const dx=p.x-x,dy=p.y-y,d=dist(dx,dy)
   if(d>=r+26||!d)continue
   const u=dx/d,v=dy/d,dot=u*p.vx+v*p.vy
   p.x=x+u*(r+26);p.y=y+v*(r+26)
   if(dot<0){p.vx-=2*u*dot;p.vy-=2*v*dot;if(live)burst(p.x,p.y,'#79ffff',8)}
  }
 }
 function guide(){
  const p={...ball},arr=[]
  fire(p)
  let prev=ball
  for(let i=0;i<150&&(p.vx||p.vy);i++){
   fly(p,1/120,false)
   if(dist(prev.x-p.x,prev.y-p.y)>21){prev={x:p.x,y:p.y};arr.push(prev)}
  }
  arr.push(p)
  return arr
 }
 function tick(dt){
  time+=dt
  for(const f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=180*dt;f.t-=dt}
  while(fx.length&&fx[0].t<=0)fx.shift()
  while(ribbon.length&&time-ribbon[0].t>.25)ribbon.shift()
  if(clear){
   if((clear-=dt)<=0){if(level===skies.length-1)end='won';else{level++;load()}}
   return
  }
  if(ready()){
   rest+=dt
   angle+=dt*2*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))
   reach=clamp(reach+420*dt*(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'))),60,560)
   return
  }
  if(!ribbon.length||time-ribbon.at(-1).t>.014)ribbon.push({x:ball.x,y:ball.y,t:time})
  fly(ball,dt,true)
  for(const s of stars)if(!s.lit&&dist(s.x-ball.x,s.y-ball.y)<grab){
   s.lit=true;score++;combo++;burst(s.x,s.y,'#ffb32a')
   if(stars.every(q=>q.lit))burst(...gate,'#86ffff')
  }
  if(stars.every(s=>s.lit)&&dist(gate[0]-ball.x,gate[1]-ball.y)<49){
   clear=1.06;ball.x=gate[0];ball.y=gate[1];ball.vx=ball.vy=0;burst(...gate,'#ffe84f',42)
  }
 }
 return {character,game,moon:true,keys,active,inactive,fx,ribbon,aim,guide,jump:launch,boost(){},
  step(dt){while(dt>0&&!end){const d=Math.min(dt,1/120);tick(d);dt-=d}},
  get state(){return {...ball,stars,pads,gate,title,time,score,shots,end,level,total:skies.length,clear,ready:ready(),rest,combo,open:stars.every(s=>s.lit),dash:0,jumps:0,shield:false}}
 }
}

function paintMoon(c,g){
 const w=c.canvas.width,h=c.canvas.height,tall=h>w,raw=g.state
 const project=p=>tall?{...p,x:p.y,y:W-p.x}:p
 const pair=([x,y,...r])=>tall?[y,W-x,...r]:[x,y,...r]
 const s=tall?{...project(raw),vx:raw.vy,stars:raw.stars.map(project),pads:raw.pads.map(pair),gate:pair(raw.gate)}:raw
 const t=s.time,dark='#34234b',white='#fffcdf'
 c.clearRect(0,0,w,h);c.save();c.lineJoin=c.lineCap='round'
 function dot(x,y,r,fill,line='',w=3){
  c.beginPath();c.arc(x,y,r,0,TAU)
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
 }
 function spark(x,y,r,points=4,fill=white,outline=null){
  c.beginPath()
  for(let i=0;i<2*points;i++){
   const a=Math.PI*i/points-Math.PI/2,l=i%2?r*(points===4?.29:.53):r
   c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)
  }
  c.closePath()
  if(outline){c.strokeStyle=outline;c.lineWidth=7;c.stroke()}
  c.fillStyle=fill;c.fill()
 }
 c.fillStyle='#2d14602b';c.fillRect(0,0,w,h)
 for(let i=0;i<41;i++)spark((i*157+t*10)%w,28+(i*193)%(h-56),3+Math.sin(t*2+i)*2)
 for(const [x,y,r] of s.pads){
  dot(x,y+5,r,'#462a6e',dark);dot(x,y,r,'#72e8ef',dark,4)
  dot(x,y,r-8,'#5863b5',white,3)
  for(let i=0;i<7;i++){
   const a=i*TAU/7+t*.56
   dot(x+(r-4)*Math.cos(a),y+(r-4)*Math.sin(a),3,white)
  }
  spark(x,y,.47*r,4,'#bbaaff');spark(x,y,.25*r)
 }
 const [x,y]=s.gate
 dot(x,y,45+3*Math.sin(t*4),s.open?'#fff8cf92':'#432b697b')
 dot(x,y,37,s.open?'#6d4cce':'#544e88',dark,5)
 dot(x,y,34,null,s.open?'#ffffac':'#ccc0ee',6)
 c.save();c.translate(x,y)
 if(s.open){
  for(let i=0;i<8;i++){const a=t*2+i*TAU/8;dot(Math.cos(a)*44,Math.sin(a)*44,4,white)}
  c.beginPath();c.arc(0,0,19,-.47,4.3);c.bezierCurveTo(-18,3,1,12,17,-9);c.fillStyle=white;c.fill()
 }else{
  dot(0,-4,9,null,white,4);c.fillStyle=white;c.fillRect(-12,-3,24,17);dot(0,5,3,dark)
 }
 c.restore()
 for(const v of s.stars){
  if(v.lit){spark(v.x,v.y,8,4,'#fffbd3ad');continue}
  const y=v.y+Math.sin(t*3+v.x)*4
  dot(v.x,y,34+Math.sin(t*4+v.y)*4,'#fff49873')
  spark(v.x,y,25,5,'#ffc632','#723761');spark(v.x,y-2,21,5,'#fff8ba');spark(v.x,y-1,16,5,'#ffbf28')
 }
 for(const p of g.ribbon.map(project))dot(p.x,p.y,Math.max(1,18-68*(t-p.t)),'#fff697a6')
 if(s.ready){
  const track=g.guide().map(project)
  for(const p of track.slice(0,-1))dot(p.x,p.y,4,white,'#523771bd',2)
  const goal=track.at(-1)
  dot(goal.x,goal.y,13,null,dark,5);dot(goal.x,goal.y,13,null,white,3)
  dot(s.x,s.y,44+Math.sin(t*4)*3,'#ffffff34','#fffce4ca',2)
 }
 for(const f of g.fx.map(project))spark(f.x,f.y,Math.max(.1,16*f.t),4,f.color)
 J.draw(c,g.character,{x:s.x,y:s.y+43,time:t,size:112,shadow:false,pose:s.clear?'cheer':s.ready?'idle':'jump',facing:s.vx<0?-1:1})
 if(s.clear||s.combo>1&&s.rest<.68){
  c.font='bold 27px Fredoka,system-ui';c.textAlign='center';c.lineWidth=8;c.strokeStyle=dark;c.fillStyle=white
  const text=s.clear?(s.level+1===s.total?'Home at last!':'Sky clear!'):s.combo+' in one!'
  const pos=[clamp(s.x,120,w-120),s.y<152?s.y+78:s.y-64]
  c.strokeText(text,...pos);c.fillText(text,...pos)
 }
 c.restore()
}

function simulation(person,rules){
 if(rules.game==='moon')return moonSim(person,rules)
 if(rules.game==='wood')return memory(person,rules)
 const character=J.parse(person),game=games[rules.game],coast=rules.game==='coast'
 const {active,inactive}=J.resolve(character,rule(rules.game,rules.allowed).allowed)
 let x=157,y=415,v=0,time=0,scroll=0,jumps=0,score=0,life=3,shield=active.includes('shield'),stun=0,dash=0,cooldown=0,end='',dir=1,chain=0,grace=0,surge=0,streak=0,aim=null,keys=new Set()
 const has=k=>active.includes(k),stars=[],blocks=[],fx=[],length=6040
 let serial=0
 const positions=[[755,165],[187,345],[517,262],[829,377],[135,100],[632,405],[294,174],[452,394],[834,220],[376,101],[76,244],[631,128],[479,311],[705,305],[257,280],[455,169],[870,102],[168,383]]
 function spawn(){
  const [xx,yy]=positions[serial++%positions.length];stars.push({x:xx,y:yy,phase:serial*1.67})
 }
 if(coast){
  for(let i=0;i<10;i++){
   const at=760+i*525+(i%3)*48
   blocks.push({x:at,y:415,r:i%3===2?33:26})
   stars.push({x:at-198,y:374},{x:at,y:282},{x:at+152,y:i%2?193:366})
  }
 }else{
  x=480;y=282
  for(let i=0;i<5;i++)spawn()
  for(let i=0;i<3;i++)blocks.push({x:i===1?-155:1040+i*165,y:113+i*134,v:i===1?148:-122-i*17,phase:2*i})
 }
 function burst(x,y,color){
  for(let i=0;i<12;i++){const a=TAU*i/12,r=60+i*7;fx.push({x,y,vx:r*Math.cos(a),vy:r*Math.sin(a),t:.42,color})}
 }
 function jump(){
  if(!coast||end)return
  if(!jumps||jumps===1&&has('doubleJump')){
   burst(x,y,'#fff5c3');jumps++;v=jumps===2?-550:-632
  }
 }
 function boost(){
  if(end||!has('dash')||cooldown>0)return
  dash=coast?.32:.25;cooldown=coast?2.7:2.3;burst(x,y-29,'#fff6c6')
 }
 function hit(b){
  if(stun>0||dash>0||surge>0)return
  chain=0;grace=0
  stun=1.05
  if(shield)shield=false
  else life--
  burst(x,y-36,'#ff7c63')
  if(!life)end='lost'
 }
 function tick(dt){
  if(end)return
  time+=dt;surge=Math.max(0,surge-dt);grace=Math.max(0,grace-dt);if(!grace)chain=0;stun=Math.max(0,stun-dt);dash=Math.max(0,dash-dt);cooldown=Math.max(0,cooldown-dt)
  if(coast){
   scroll+=dt*(dash>0?665:264+time*3.1)
   if(y<415||v!==0){y+=v*dt;v+=1600*dt}
   if(y>=415){y=415;v=0;jumps=0}
   for(const b of blocks){
    if(b.passed||Math.abs(b.x-scroll-x)>b.r+18||y<415-b.r*2+5)continue
    b.passed=true;hit(b)
   }
  }else{
   let vx=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'))
   let vy=Number(keys.has('ArrowDown')||keys.has('s'))-Number(keys.has('ArrowUp')||keys.has('w'))
   if(vx||vy)aim=null
   if(aim){vx=aim.x-x;vy=aim.y-y}
   if(vx||vy){
    const m=dist(vx,vy),ds=Math.min(aim?m:Infinity,(dash?800:300)*dt)
    x=clamp(x+vx/m*ds,38,922);y=clamp(y+vy/m*ds,89,474)
    if(Math.abs(vx)>1e-3)dir=Math.sign(vx)
   }
   for(const b of blocks){
    b.x+=b.v*dt
    if(b.x<-180||b.x>1100)b.x=b.v>0?-123:1082
    if(dist(b.x-x,b.y+Math.sin(time*2+b.phase)*31-y+34)<46)hit(b)
   }
  }
  for(let i=stars.length-1;i>=0;i--){
   const s=stars[i],dx=x+scroll-s.x,dy=y-36-s.y,D=dist(dx,dy)
   if(has('magnet')&&D<152&&D>1){s.x+=dx*dt*8;s.y+=dy*dt*8}
   if(D<41||(surge&&D<74)){
    score++;chain++;grace=coast?1.22:2.5
    if(chain===3){chain=0;surge=coast?1.45:2;burst(x,y-65,'#fff36c')}
    streak=.28;burst(s.x-scroll,s.y,'#ffdb50');stars.splice(i,1);if(!coast)spawn()}
  }
  for(const p of fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.t-=dt}
  while(fx.length&&fx[0].t<0)fx.shift()
  streak=Math.max(0,streak-dt)
  if(!end)end=coast?(scroll>=length?'won':''):score>=12?'won':time>=30?'timeout':''
 }
 return {
  character,active,inactive,game,coast,stars,blocks,fx,keys,jump,boost,
  aim:(u,v)=>{aim={x:u,y:v+32}},
  step(dt){while(dt>0&&!end){const s=Math.min(1/120,dt);tick(s);dt-=s}},
  get state(){return {x,y,time,scroll,score,life,shield,stun,dash,cooldown,jumps,dir,end,streak,chain,surge,grace,percent:Math.min(1,scroll/length)}}
 }
}
function paint(ctx,g){
 if(g.moon)return paintMoon(ctx,g)
 if(g.wood)return paintMemory(ctx,g)
 const {x,y,time:t,scroll,shield,stun,dash,jumps,dir,end}=g.state
 const coast=g.coast
 const dark='#322338'
 function shape(p,c,l=dark,w=3){if(c){ctx.fillStyle=c;ctx.fill(p)}if(l){ctx.strokeStyle=l;ctx.lineWidth=w;ctx.stroke(p)}}
 function circle(a,b,r,c,l,w){let p=new Path2D();p.arc(a,b,r,0,TAU);shape(p,c,l,w)}
 function rect(a,b,r,h,n,c,l,w){let p=new Path2D();p.roundRect(a,b,r,h,n);shape(p,c,l,w)}
 const path=(p,f,c,w)=>shape(new Path2D(p),f,c,w)
 function at(a,b,r,fn){ctx.save();ctx.translate(a,b);ctx.rotate(r);fn();ctx.restore()}
 ctx.clearRect(0,0,W,H);ctx.lineJoin=ctx.lineCap='round'
 if(coast){
  rect(-10,415,W+20,105,3,'#a6ce49',null)
  rect(-10,430,W+20,49,4,'#f3cd87',null)
  for(let i=0;i<56;i++){
   let u=(i*251-scroll%1240+1240)%1240-90,h=442+(i*13%31)
   rect(u,h,(i%4)*8+10,4,2,i%3?'#dca36386':'#fff8bd',null)
   if(i%3===1)at(u,406-i%9,0,()=>{
     path('M0 10 Q-2 1 -8 -6M1 8 L5 -2',null,'#548334',4)
     circle(-7,-6,5,'#fffce7',null);circle(-7,-6,2,'#ffac41',null)
   })
  }
  if(scroll>5100)at(6197-scroll,414,0,()=>{
   rect(-4,-182,8,182,1,'#754427')
   path('M0 -185Q66 -193 110 -167L88 -150L110 -123Q61 -144 0 -129Z','#fa563b')
   path('M22 -160L34 -149L57 -174',null,'#fff8cb',7)
  })
  for(const b of g.blocks){
   let q=b.x-scroll,r=b.r;if(q<-65||q>1030)continue
   at(q,415-r,0,()=>{
    rect(-r,-r,r*2,r*2,5,'#ce7330')
    rect(-r+7,-r+7,2*r-14,2*r-14,3,'#a44b2b','#723b28',2)
    ctx.beginPath();ctx.moveTo(5-r,r-5);ctx.lineTo(r-5,5-r);ctx.moveTo(5-r,5-r);ctx.lineTo(r-5,r-5);ctx.lineWidth=8;ctx.strokeStyle='#ffc567';ctx.stroke()
   })
  }
 }else{
  for(let i=0;i<24;i++){const a=(i*191+t*19)%W,h=40+(i*237)%435;circle(a,h,1.5+Math.sin(t*2+i),'#fcf2b9a0',null)}
  for(const b of g.blocks)at(b.x,b.y+Math.sin(t*2+b.phase)*31,0,()=>{
   path('M-35 13C-57 13 -53 -21 -31 -20C-25 -52 16 -49 21 -25C46 -31 58 7 33 12Z','#624679','#2d2246',4)
   path('M-8 8L14 5L2 21H11L-11 44L-5 25H-15Z','#ff795a',dark,2)
   path('M-19 -15l10 5 M18 -15l-10 5',null,'#ffd6af',5)
  })
 }
 for(const s of g.stars){
  const u=s.x-scroll;if(u<-60||u>1010)continue
  at(u,s.y+Math.sin(t*4+(s.phase||u*.002))*4,.14*Math.sin(t*2+u*.1),()=>{
   if(coast){
    rect(-20,-14,40,28,4,'#fff6d9')
    path('M-19 -11L0 3 19 -11',null,dark,2.4)
    circle(0,3,5,'#ff6443',dark,1.8)
   }else{
    circle(0,0,33,'#ffe97525',null)
    path('M0 -24L7 -9L23 -7L12 5L15 20L0 13L-15 20L-12 5L-23 -7L-7 -9Z','#ffcb42','#fff2ad',3.3)
    circle(-4,-2,3,'#fff5bc',null)
   }
  })
 }
 if(g.state.surge){
  for(let i=0;i<9;i++){
   const a=t*5+i*TAU/9
   circle(x+60*Math.cos(a),y-36+60*Math.sin(a),i%2?4:6,'#ffe365','#fffbcc',2)
  }
  circle(x,y-36,57,'#fff23938','#fff5aa',3)
 }
 if(dash>0||stun===0||Math.floor(stun*11)%2===0){
  if(shield||dash)circle(x,y-40,54,dash?'#fff9ad66':'#9ffffa66',dash?'#fffdf1':'#8affff',3)
  if(!coast&&g.active.includes('magnet'))circle(x,y-36,83+7*Math.sin(t*4),null,'#ffda9459',2)
  if(!coast)at(x,y-7,0,()=>path('M-45 0L43 0Q16 21 -21 12Z','#ff7647','#fff3b1',3))
  if(dash)for(let i=0;i<3;i++)J.draw(ctx,g.character,{x:x-dir*(4-i)*21,y,size:80+i*4,facing:dir,time:t,shadow:false,pose:'run'})
  J.draw(ctx,g.character,{x,y,size:97,time:t,pose:end==='won'?'cheer':coast?(jumps?'jump':'run'):'idle',facing:dir,shadow:coast&&y===415})
 }
 for(const f of g.fx)circle(f.x,f.y,Math.max(1,10*f.t),f.color,null)
}

function play(person,rules,finish){
 root.stopRound?.()
 let g=simulation(person,rules),playing=false,paused=false,prev=0,frame=0
 const abort=new AbortController(),on=(target,k,fn)=>target.addEventListener(k,fn,{signal:abort.signal})
 const box=document.createElement('dialog')
 const title=rules.title||g.game.title
 box.className='jf-game'+(g.wood?' jf-wood':g.moon?' jf-moon':'');box.setAttribute('aria-label',title)
 box.innerHTML=`<div class="jf-shell">
 <div class="jf-header"><b>${g.game.title}</b><button type="button" class="jf-pause">Pause</button><button type="button" class="jf-close">Exit game</button></div>
 <div class="jf-board ${g.game.scene}">
 <canvas width="960" height="510" aria-label="${g.game.title} game scene"></canvas>
 <div class="jf-hud"><b class="jf-life"></b><b class="jf-score"></b><b class="jf-clock"></b></div>
 <div class="jf-cards" hidden></div><div class="jf-cover"><div><h2></h2><p></p><button class="jf-start">Start game</button></div></div>
 </div>
 <div class="jf-moves"><div><div class="jf-who"></div><div class="jf-tip"></div></div><div class="jf-btns"><button class="jf-jump">Jump</button><button class="jf-dash">Dash</button></div></div>
 </div>`
 document.body.append(box)
 const el=s=>box.querySelector('.jf-'+s),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d'),has=k=>g.active.includes(k)
 box.querySelector('.jf-header b').textContent=title
 const cards=el('cards')
 if(g.wood){
  cards.hidden=false
  for(let i=0;i<12;i++){
   const b=document.createElement('button')
   b.type='button';b.innerHTML='<canvas aria-hidden="true" width="186" height="158"></canvas><span>?</span>'
   on(b,'click',()=>{if(playing){g.flip(i);hud()}})
   cards.append(b)
  }
 }
 function deck(s){
  el('life').hidden=true;el('score').textContent=s.score+' / 6 pairs';el('clock').textContent=s.turns+(s.turns===1?' turn':' turns')
  g.cards.forEach((c,i)=>{
   const b=cards.children[i],open=c.up||c.found
   const state=c.found?'found':c.up?'up':'down',key=state+c.face
   if(b.dataset.key===key)return
   b.dataset.key=key;b.dataset.turn=state
   b.setAttribute('aria-label','Card '+(i+1)+', '+(open?g.faces[c.face].name+(c.found?', matched':''):'face down'))
   b.setAttribute('aria-disabled',String(!!open))
   const ctx=b.firstChild.getContext('2d');ctx.clearRect(0,0,186,158)
   if(open)J.draw(ctx,g.faces[c.face],{x:93,y:148,size:160,shadow:false})
  })
 }
 const touch=matchMedia('(max-width:690px), (pointer:coarse)').matches
 const tip=g.moon?(touch?'Hold to aim. Release to fly. Tap the moon when it opens.':'Aim with your mouse and click to fly. Or use the arrows and Space.'):g.wood?('Find the matching friends.'+(has('magnet')?' Magnet finds your first pair.':'')):g.coast?(has('doubleJump')?'Tap or Space to jump. Again for a double jump.':'Tap or Space to jump over crates.'):'Drag or use arrow keys to steer clear of storms.'
 el('tip').textContent=touch&&!g.wood&&!g.moon?(g.coast?(has('doubleJump')?'Tap to jump. Tap again to jump higher.':'Tap to jump over the crates.'):'Drag to steer clear of storms.'):tip+(has('dash')?' Shift to dash.':'')
 el('who').textContent=person.name+(g.active.length?'  ·  '+g.active.map(k=>J.skills[k]).join('  ·  '):'  ·  Base moves')
 el('jump').hidden=!g.coast;el('dash').hidden=!has('dash')
 function hud(){
  const s=g.state
  if(g.wood){deck(s);paint(ctx,g);return}
  if(g.moon){
   const portrait=matchMedia('(max-width:690px) and (orientation:portrait)').matches
   if(canvas.width!==(portrait?H:W)){canvas.width=portrait?H:W;canvas.height=portrait?W:H}
   el('life').textContent='Sky '+(s.level+1)+' / '+s.total
   el('score').textContent=s.open?'Moon open!':'★ '+s.stars.filter(q=>q.lit).length+' / '+s.stars.length
   el('clock').textContent=s.shots+(s.shots===1?' shot':' shots')
   el('tip').textContent=s.open?'Fly into the glowing moon!':tip
   paint(ctx,g);return
  }
  el('life').textContent='♥ '.repeat(s.life)+(s.shield?' ◇':'')
  el('score').textContent=(g.coast?s.score+' / 30 letters':s.score+' / 12 stars')+(s.surge?'  ·  Invincible!':s.chain?'  '+'◆'.repeat(s.chain)+'◇'.repeat(3-s.chain):'')
  el('clock').textContent=g.coast?Math.floor(s.percent*100)+'%':Math.max(0,Math.ceil(30-s.time))+'s'
  el('dash').disabled=s.cooldown>0;el('dash').textContent=s.cooldown?'Dash '+s.cooldown.toFixed(1)+'s':'Dash'
  paint(ctx,g)
 }
 function cover(title,detail,label){
  cards.inert=true;el('cover').hidden=false
  el('cover').querySelector('h2').textContent=title
  el('cover').querySelector('p').textContent=detail
  el('start').textContent=label;el('pause').disabled=true
  el('start').focus({preventScroll:true})
 }
 function run(t){
  if(!playing)return
  g.step(Math.min(.05,(t-prev)/1000));prev=t;hud()
  const s=g.state
  if(!s.end){frame=requestAnimationFrame(run);return}
  playing=false
  const won=s.end==='won'
  if(finish){stop();finish({won,score:g.moon?s.shots:g.wood?s.turns:s.score});return}
  if(g.moon){cover('Home at last!',person.name+' crossed all five skies in '+s.shots+' shots. '+(s.shots<=24?'A perfect delivery!':'Try for 24 shots or fewer.'),'Play again');return}
  if(g.wood){cover('Everyone’s home!',person.name+' matched all six pairs in '+s.turns+' turns.','Play again');return}
  cover(won?(g.coast?'Boat caught!':'The stars are back!'):(s.end==='lost'?'Out of hearts!':'Time’s up!'),person.name+' collected '+s.score+(g.coast?' of 30 letters.':' of 12 stars.')+(won?'':' Try a different route.'),'Play again')
 }
 function start(){
  if(playing)return
  if(!paused)g=simulation(person,rules)
  cards.inert=false;paused=false;el('cover').hidden=true;playing=true;prev=performance.now();el('pause').disabled=false
  frame=requestAnimationFrame(run)
 }
 function pause(){
  if(!playing)return
  playing=false;paused=true;g.keys.clear();cancelAnimationFrame(frame)
  cover('Paused',tip,'Resume')
 }
 function stop(){
  abort.abort();cancelAnimationFrame(frame);playing=false;box.close();box.remove();root.stopRound=null
 }
 root.stopRound=stop
 on(el('start'),'click',start);on(el('pause'),'click',pause);on(el('close'),'click',stop)
 on(box,'cancel',e=>{e.preventDefault();stop()})
 on(document,'visibilitychange',()=>{if(document.hidden)pause()})
 on(window,'blur',pause)
 on(window,'keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(!playing)return
  if(g.wood){if(e.key==='p')pause();return}
  const k=e.key.length===1?e.key.toLowerCase():e.key
  if([' ','a','w','s','d','Shift','ArrowUp','ArrowLeft','ArrowRight','ArrowDown','p'].includes(k))e.preventDefault()
  g.keys.add(k)
  if(e.repeat)return
  if(k===' '||!g.moon&&(k==='ArrowUp'||k==='w'))g.jump()
  if(k==='Shift')g.boost()
  if(k==='p')pause()
 })
 on(window,'keyup',e=>g.keys.delete(e.key.length===1?e.key.toLowerCase():e.key))
 function point(e){
  const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
  if(g.moon&&canvas.width===H)g.aim((1-v)*W,u*H)
  else g.aim(u*W,v*H)
 }
 on(canvas,'pointerdown',e=>{if(!playing)return;canvas.setPointerCapture(e.pointerId);if(g.coast)g.jump();else point(e)})
 on(canvas,'pointermove',e=>{if(!g.coast&&playing&&(canvas.hasPointerCapture(e.pointerId)||g.moon&&e.pointerType==='mouse'))point(e)})
 on(canvas,'pointerup',e=>{if(g.moon&&playing&&canvas.hasPointerCapture(e.pointerId)){point(e);g.jump()}})
 on(el('dash'),'click',()=>{if(playing)g.boost()});on(el('jump'),'click',()=>{if(playing)g.jump()})
 box.showModal();hud();if(g.wood&&!rules.intro){start();cards.firstChild.focus({preventScroll:true})}else cover(title,rules.intro||g.game.intro,'Start game')
}
root.JumpGames={games,rule,simulation,paint,play}
})(globalThis)

