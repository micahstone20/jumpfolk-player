if(!globalThis.Jumpfolk){
/* Jumpfolk • standalone portable character adapter for canvas */
(function(root) {
'use strict'
const format='jumpfolk/1',kinds=['Moth','Axolotl','Mushroom','Fox','Rabbit','Cat','Doorstop','Bell','Blanket'],expressions=['Bright','Cheery','Wink','Bold','Dreamy','Amazed'],hats=['None','Goggles','Sprout','Cap','Flower','Crown'],outfits=['Scout','Scarf','Cape','Bow','Bag','None']
const skills={dash:'Dash',doubleJump:'Double jump',magnet:'Magnet',shield:'Shield'}
const colors=['#f98536','#ffb52b','#ff7374','#ffe9bc','#7fcf9c','#67c8e2','#9184e9','#536084','#f0aed3']
const accents=['#00ab94','#fb4f32','#ffb32f','#397ee7','#a07ee6','#f572ab','#88b93a','#384463','#fff0d8']
const poses=['idle','run','jump','cheer']
const bad=(s)=>{throw Error(s)}
function parse(data) {
 if(typeof data==='string'){
   if(data.length>8192)bad('Choose a character file up to 8 KB.')
   try {data=JSON.parse(data)}catch{bad('That file is not valid JSON.')}
 }
 if(!data||data.format!==format)bad('Choose a Jumpfolk v1 character file.')
 const {id,name,story='',look,skills:wants,revision}=data
 if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(id)||!Number.isSafeInteger(revision)||revision<1||revision>1e9)bad('Invalid character identity.')
 if(typeof name!=='string'||!name.trim()||Array.from(name).length>24||typeof story!=='string'||Array.from(story).length>320||/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(name+story)||/[\r\n\t]/.test(name))bad('Check the name (1–24 characters) and story (up to 320).')
 if(!look || !kinds.includes(look.body)||!expressions.includes(look.face)||!hats.includes(look.hat)||!outfits.includes(look.outfit)|| ![look.color,look.accent].every(x=>typeof x==='string'&&/^#[a-fA-F0-9]{6}$/.test(x)))bad('This look needs a different character renderer.')
 if(!Array.isArray(wants)||wants.length>3||new Set(wants).size!==wants.length||!wants.every(x=>typeof x==='string'&&Object.hasOwn(skills,x)))bad('Choose up to three different supported skills.')
 const {body,color,accent,face,hat,outfit}=look
 return {format,id,revision,name:name.trim(),story,look:{body,color,accent,face,hat,outfit},skills:[...wants]}
}
function resolve(character,allowed=[]){
 const c=parse(character)
 if(!Array.isArray(allowed)||!allowed.every(k=>typeof k==='string'&&Object.hasOwn(skills,k)))bad('Invalid game skill list.')
 return Object.freeze({active:Object.freeze(c.skills.filter(k=>allowed.includes(k))),inactive:Object.freeze(c.skills.filter(k=>!allowed.includes(k)))})
}
function code(person){
 const raw=new TextEncoder().encode(JSON.stringify(parse(person)))
 return 'JF1.'+btoa(String.fromCharCode(...raw)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
function decode(str){
 const s=str.trim().split('#take=').pop()
 if(!/^JF1\.[A-Za-z0-9_-]{1,8192}$/.test(s))bad('Paste a Jumpfolk code or link.')
 let raw
 try{raw=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.slice(4).replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0)))}catch{bad('That code is incomplete.')}
 return parse(raw)
}
async function read(file){
 if(!file||file.size>8192)bad('Choose a Jumpfolk .json file up to 8 KB.')
 return parse(await file.text())
}
function make(name,body,color,accent,hat,outfit,face,list,story){
 return parse({format,id:'starter-'+name.toLowerCase(),revision:1,name,look:{body,face,color,accent,hat,outfit},skills:list,story})
}
const starters=[
 make('Pip','Fox',colors[0],accents[0],'None','Scout','Bright',['dash','doubleJump','magnet'],'Pip draws maps for lost travelers, but gets distracted by every path marked “dead end.” The little bag is full of places the maps forgot.'),
 make('Jam','Doorstop','#ff5824','#00ab94','None','None','Bold',['dash','shield'],'A doorstop dog who gets there first and lets everyone else go ahead. If his tail loop lifts, reach back for him.'),
 make('Clover','Rabbit','#ffe9bc','#f572ab','Sprout','Scarf','Cheery',['doubleJump','shield','magnet'],'Clover collects seeds from faraway hills. Every time she gets homesick she plants a little garden.'),
 make('Vera','Bell','#ffb52b','#fb4f32','None','None','Wink',['magnet','dash'],'A walking desk bell with a perfect memory for exactly one sound. A quiet room makes her itch to perform.'),
 make('Mochi','Cat','#9184e9','#ffb32f','Goggles','Cape','Bold',['doubleJump','magnet'],'A rooftop astronomer looking for a star that blinks back. Mochi never admits to being afraid of heights.'),
 make('Tullio','Blanket','#397ee7','#fb4f32','None','None','Dreamy',['shield','dash','doubleJump'],'A dancing blanket bull who can catch almost anything. When a friend needs a hand he offers one corner and waits.'),
 make('Wick','Moth','#6962bd','#ffad35','None','None','Bright',['magnet','doubleJump'],'Wick rescues the last glimmer of burned-out lamps. One of them flickers in the rhythm of a knock she has waited years to hear.'),
 make('Kelp','Axolotl','#55dbcd','#ff627d','None','Scarf','Bright',['dash','shield','magnet'],'Kelp can grow any lost part back. He keeps a little red scarf because it’s the one thing he could never grow twice.'),
 make('Crumb','Mushroom','#f25432','#5d9942','None','None','Bold',['shield','doubleJump'],'Crumb carries a one-room inn under her cap. The last guest left a key for a second room. Now she’s looking for its door.')
]
function shade(hex,n){
 return '#'+hex.slice(1).match(/../g).map(v=>Math.round(n<0?parseInt(v,16)*(1+n):parseInt(v,16)*(1-n)+255*n).toString(16).padStart(2,'0')).join('')
}
function draw(ctx,person,{x=0,y=0,size=128,time=0,pose='idle',facing=1,shadow=true}={}){
 const {body,face,hat,outfit,color:c,accent:a}=person.look
 const d=shade(c,-.23),light=shade(c,.36),edge='#302333',milk='#fff4d8',rose='#fc937b',ad=shade(a,-.26),al=shade(a,.39)
 const {sin,cos,PI}=Math,t=time,run=pose==='run',jump=pose==='jump',yay=pose==='cheer'
 const step=sin(t*13),breath=sin(t*3),bob=run?-Math.abs(step)*7:jump?-8:yay?-Math.max(0,sin(t*10))*11:breath*2
 const wag=sin(t*(run?15:5)),blink=(time%3.8)>3.66
 const X=ctx
 function paint(p,f,s=edge,w=3.6){if(f){X.fillStyle=f;X.fill(p)}if(s&&w){X.strokeStyle=s;X.lineWidth=w;X.stroke(p)}}
 function path(b,f,s,w){paint(new Path2D(b),f,s,w)}
 function oval(x,y,r,h,f,s,w,angle=0){let p=new Path2D();p.ellipse(x,y,r,h,angle,0,2*PI);paint(p,f,s,w)}
 function line(b,s=edge,w=3.2){path(b,null,s,w)}
 function group(x,y,r,fn,sx=1,sy=1){X.save();X.translate(x,y);X.rotate(r);X.scale(sx,sy);fn();X.restore()}
 function pivot(x,y,r,fn){group(x,y,r,()=>{X.translate(-x,-y);fn()})}
 X.save();X.translate(x,y);X.scale(size/256*(facing<0?-1:1),size/256);X.translate(-128,-235)
 X.lineJoin=X.lineCap='round'
 if(shadow)oval(128,235,63,9,'rgba(37,36,47,.18)',null)
 function features(x,y,scale=1){
  group(x,y,0,()=>{
   for(let side of [-1,1])group(side*27,0,0,()=>{
    if(blink||face==='Dreamy'||face==='Wink'&&side===1)line('M-8 0 Q-1 8 8 -1',edge,4)
    else if(face==='Cheery')line('M-7 2 Q0 -12 7 2',edge,4.5)
    else {
     oval(0,0,face==='Amazed'?8:6.5,face==='Amazed'?12:10,edge,null)
     oval(1,-4,2.2,2.8,'#ffffff',null)
    }
    if(face==='Bold')line('M-9 -11 L5 -17',edge,4)
    else if(face!=='Cheery')line('M-1 -17 Q4 -20 8 -18',edge,2.4)
    if(body!=='Blanket'){oval(7,12,8,4,'#ff826e',null);line('M3 10l-2 4 M9 10l-2 4','#ffd0a9',1.3)}
   },side,1)
   if(body==='Blanket')return
   if(body!=='Bell')path('M-6 6 Q-7 2 1 3 Q10 2 7 7 Q0 15 -6 6',edge,edge,2)
   if(face==='Amazed')oval(1,17,4,6,edge,null)
   else if(face==='Cheery'||yay) {path('M-9 14 Q0 18 11 12 Q8 27 1 26 Q-7 25 -9 14',edge,edge,2);oval(1,22,4,2.3,rose,null)}
   else if(face==='Bold')line('M-3 16 Q4 20 11 13',edge,2.7)
   else if(body==='Bell')line('M-10 10 Q0 21 12 8')
   else line('M-10 14 Q-5 19 0 12 Q5 20 12 13',edge,2.6)
  },scale,scale)
 }
 function headwear(x,y,r=0,z=1){group(x,y,r,()=>{
  if(hat==='Sprout'){
   line('M0 3 Q7 -12 4 -27',edge,4)
   path('M5 -13 Q7 -39 34 -33 Q30 -11 5 -13','#71c75a')
   path('M5 -12 Q-3 -34 -26 -25 Q-18 -6 5 -12','#aada59')
  }
  if(hat==='Crown'){
   path('M-23 4 L-30 -24 -10 -13 0 -33 11 -14 29 -25 22 5 Q0 12 -23 4','#ffbf32')
   for(let i of [-1,0,1])oval(i*29,i?-24:-33,4,4,'#ffe06a',edge,2.6)
   path('M0 -13L6 -6 0 1 -6 -6Z',a,edge,2)
  }
  if(hat==='Flower')group(-35,9,t*.42,()=>{
    for(let i=0;i<6;i++)group(0,0,i*PI/3,()=>oval(0,-10,7,10,al,edge,2.1))
    oval(0,0,8,8,'#ffc734',edge,2.3)
  })
  if(hat==='Goggles'){
   path('M-51 12 Q0 4 51 12 L50 24 Q1 16 -51 24Z','#80462e')
   for(let i of [-1,1]){
    oval(i*21,14,18,17,'#ffbf40');oval(i*21,14,13,12,'#235065',edge,2)
    group(i*21,14,0,()=>line('M-7 1L0 -6 M0 5L7 -2','#8de2f3',3))
   }
  }
  if(hat==='Cap'){
    path('M-42 15C-42 -27 26 -39 38 8L7 20Z',a)
    path('M-16 14 Q32 0 63 16 Q47 30 -16 21Z',ad)
    line('M-6 -16 Q6 -14 12 7',al);oval(-7,-18,5,3,ad,edge,2)
  }
 },z,z)}

 function cloth(x,y,z=1){
  group(x,y,0,()=>{
   if(outfit==='Scarf'||outfit==='Scout'){
    pivot(-18,0,.13*wag,()=>{
     path('M-22 -9C-45 -22 -62 4 -87 -10L-81 3 -90 14Q-73 22 -50 13Q-37 7 -17 11Z',ad)
     line('M-69 -4L-65 14 M-76 -4L-72 15',al,2.8)
    })
    path('M-41 -10Q-10 1 40 -9Q50 2 44 6Q22 11 3 24Q-20 10 -39 8Q-51 1 -41 -10',a)
    line('M-28 0Q-8 6 17 3',al)
   }
   if(outfit==='Bow'){
    path('M0 0C-31 -23 -39 -18 -31 15Q-25 20 0 6Q33 22 32 11Q39 -20 25 -14Z',a)
    oval(0,3,8,9,ad)
   }
   if(outfit==='Cape'){
    path('M-45 -5 Q-35 23 -67 54Q-22 68 19 40L31 1Z',a)
    path('M-40 -6 Q0 4 37 -5 Q28 18 5 14 Q-28 15 -40 -6',ad)
    oval(7,6,8,8,'#ffcb49')
   }
   if(outfit==='Bag'||outfit==='Scout'){
    line('M31 4L-16 46','#39242a',10);line('M31 4L-16 46','#ad6236',5)
    group(-27,38,-.12,()=>{
     path('M-20 -12 L21 -12 L19 12 Q16 19 10 19 L-13 19 Q-20 17 -20 12Z','#b95a2a')
     path('M-22 -13 Q1 -18 22 -13L22 -1Q-1 11 -22 -1Z','#e48732')
     oval(1,4,4,5,'#ffda67',edge,2)
    })
   }
  },z,z)
 }
 function foot(x,dir,z=1,boot=true){
  const angle=jump?dir*.75:run?dir*step*.95:0
  group(x,198,angle,()=>{
   path('M-12 -8 L11 -8L12 24L-10 24Z',boot?'#46405a':d)
   if(boot){
    path('M-14 15L11 15L13 21Q27 24 23 35L-15 35Z','#683829')
    path('M-15 11L14 11L13 20L-15 20Z','#ac5837',edge,2.7)
    line('M-12 32L21 32','#e39944',2.8)
   }else oval(3,27,15,8,edge,edge,2)
  },z,1)
 }
 function animal(){
  const rabbit=body==='Rabbit',cat=body==='Cat'
  if(cat)pivot(98,188,.12*wag,()=>{
   line('M100 191 Q27 223 34 154 Q42 124 24 119',edge,25)
   line('M100 191 Q27 223 34 154 Q42 124 24 119',c,18)
   line('M34 139 Q35 124 24 119',milk,18)
  })
  else if(rabbit)oval(79,185,22,20,milk)
  else pivot(96,195,.1*wag,()=>{
   path('M106 186C58 209 76 133 15 123C29 146 1 178 32 204 Q59 227 104 208Z',c)
   path('M15 123 Q51 130 59 164L41 156L46 174L31 165L25 190Q17 179 19 159 Q22 136 15 123Z',milk,edge,2.5)
   path('M27 188Q40 211 91 201L91 211Q38 225 27 188',d,null)
  })
  foot(157,-1);foot(111,1)
  const swing=run?step*.9:jump||yay?1.9:breath*.09
  function paw(x,dir){
   group(x,158,-dir*(.25+swing),()=>{
    path('M-10 -2Q-17 15 -12 34 Q1 46 13 34 L11 -4Z',d)
    oval(0,31,13,12,cat?milk:'#55323a')
   })
  }
  paw(164,1)
  path('M102 147Q88 165 91 196Q113 212 167 202Q186 182 160 139Z',c)
  path('M126 149Q151 139 164 192Q147 205 125 195Q111 184 126 149',milk,null)
  path('M94 188 Q141 201 173 186L172 202Q140 213 94 203Z','#514056')
  cloth(132,149,.93);paw(99,-1)
  pivot(133,139,run?.05*step:yay?-.17:.035*breath,()=>{
   group(0,rabbit?9:0,0,()=>{
    if(rabbit){
     pivot(108,92,-.12+.08*wag,()=>{
      path('M90 95C20 9 85 -34 116 85Z',c)
      path('M95 76C56 17 87 4 105 76Z',rose,null)
     })
     pivot(174,76,.05*wag,()=>{
      path('M149 85C147 -25 223 10 177 97Z',c)
      path('M162 73 C162 15 193 17 168 79Z',rose,null)
     })
    }else{
     for(let i of [-1,1])group(i===1?178:94,78,i*.08*wag,()=>{
      path('M-33 -1 Q-24 -26 9 -53 Q28 -64 30 17L-15 16Z',c)
      if(!cat)path('M-4 -42Q9 -58 16 -55Q24 -54 26 -29 Q14 -38 .5 -27Z','#49303c',null)
      path('M-12 -8 Q-4 -19 12 -32Q22 -16 17 7Z',rose,edge,2.4)
     },i,1)
    }
    let head=rabbit?'M67 100C69 43 193 41 203 99Q222 150 143 150Q53 155 67 100Z':
     'M76 97C81 32 193 30 205 95L215 110L205 108L217 119Q190 154 136 151Q83 151 60 121L71 115L59 110Z'
    const base=new Path2D(head)
    paint(base,c)
    X.save();X.clip(base)
    path('M57 94Q115 94 135 118Q156 103 184 111Q200 101 219 100L220 165L50 167Z',milk,null)
    path('M58 120Q131 163 215 116L210 157L63 157Z','#f0cfaa',null)
    if(cat){
     for(let i=0;i<3;i++)group(109+23*i,50,.1,()=>path('M-7 -7 L6 -7 Q4 27 -4 22Z',d,null))
    }
    X.restore();line(head,edge,3.7)
    if(!rabbit&&!cat){
     path('M113 59Q110 47 97 43Q119 38 129 47Q131 39 124 34Q148 39 152 52',c,edge,3.5)
     line('M100 76 Q104 69 112 67',light,4)
    }
    features(149,rabbit?103:101,cat?1.06:1)
    if(cat){line('M80 111L55 106 M79 118L53 122 M202 110L223 105 M200 117L221 122',edge,2.4)}
    headwear(137,rabbit?60:51,-.05)
   })
  })
 }
 function dog(){
  for(let i=0;i<4;i++){
   group(70+i*34,205,run?(i%2?1:-1)*step:.03,()=>{oval(0,14,9,15,c);oval(4,22,13,9,c);line('M2 23l1 7 M8 23v7',edge,1.8)})
  }
  pivot(69,209,.07*breath,()=>{
   group(57,192,.35*wag,()=>line('M0 5C-24 -65 -84 -6 0 5',edge,8))
   path('M42 209L184 69Q194 64 194 78L201 211Z',c)
   path('M42 209L64 189L199 190L201 211Z',d,null)
   line('M42 209L202 211',edge,4)
   pivot(173,87,-.22*wag,()=>{
    path('M177 83C108 27 107 92 129 79 Q143 73 177 83M185 77C149 8 114 49 146 54Q168 55 185 77',edge)
   })
   group(168,128,0,()=>{
    oval(0,0,13,19,milk)
    if(blink||face==='Dreamy'||face==='Wink')line('M-10 0Q0 7 10 0')
    else if(face==='Cheery')line('M-7 2Q0 -14 7 3')
    else oval(face==='Bold'?-5:5,1,6,11,edge,null)
    line(face==='Bold'?'M-12 -25L8 -31':'M-14 -22Q-9 -33 6 -29',edge,4)
   })
   oval(206,151,19,18,edge);oval(211,143,5,3,'#775451',null)
   if(face==='Amazed')oval(183,177,5,7,edge)
   else line('M179 168 Q186 173 197 165')
   cloth(141,181,.54);headwear(184,74,.1,.67)
  })
 }

 function bell(){
  for(const i of [-1,1]){
   group(128+21*i,155,run?i*step*.81:jump?i*.52:-i*.12,()=>{
    line('M0 0L-6 34L0 72',edge,6)
    oval(5,72,16,6,edge,edge,2)
   })
   group(128+48*i,129,yay||jump?-.5+wag*.25:run?.75*step*i:.2*wag,()=>{
    line('M0 0Q54 18 41 -27',edge,5);oval(41,-26,7,8,edge)
    line('M36 -28L28 -35 M41 -28V-41 M46 -29L54 -37',edge,4)
   },i,1)
  }
  pivot(129,130,.05*wag,()=>{
   line('M130 81L130 51',edge,15);line('M130 80L130 52',d,9)
   oval(130,52+breath*3,46,13,edge)
   path('M56 150C67 32 193 35 202 150Z',c)
   path('M62 124Q123 165 196 121L201 149L57 150Z',d,null)
   line('M81 97Q89 84 110 79',light,6)
   path('M53 145Q128 154 205 145L208 158Q136 170 50 158Z',edge)
   features(134,111,.94)
   group(179,124,.18,()=>path('M-5 -6H6V6H-5Z',a,null))
   cloth(128,154,.7)
   headwear(131,45,0,.79)
  })
 }
 function bull(){
  foot(103,1,.8,false);foot(151,-1,.8,false)
  pivot(127,190,.07*wag,()=>{
   path('M41 79 Q130 88 210 67L225 197Q145 222 49 206Z',c)
   X.save();X.clip(new Path2D('M41 79 Q130 88 210 67L225 197Q145 222 49 206Z'))
   X.setLineDash([3,4]);for(let i=-5;i<10;i++){
    line('M'+i*36+' 60l-160 170',d,1.5)
    line('M'+i*36+' 60l160 170',d,1.5)
   }
   line('M54 106L63 197Q128 206 211 185L203 96',milk,2)
   X.restore()
   let arm=jump||yay?-42:run?step*21:wag*6
   for(let i of [-1,1])group(128+77*i,107,0,()=>{
    let y=arm*(run?i:1)
    path('M-24 44L29 '+(y-5)+' Q28 '+(y+42)+' 6 80',d)
    oval(28,y,6.5,8,edge)
    path('M-19 -29Q-7 -74 -48 -73Q-33 -60 -49 -53 Q-54 -28 -19 -29Z',milk)
   },i,1)
   features(133,111,1.1)
   oval(140,143,34,21,milk)
   oval(130,141,4,7,edge,null);oval(151,142,4,7,edge,null)
   if(face==='Cheery'||face==='Bright'||face==='Amazed')line('M136 153Q142 159 149 152',edge,2)
   path('M174 171L203 166L206 186L179 190Z',a,edge,2)
   cloth(124,168,.6);headwear(133,77,0,.86)
  })
 }

 // A face and a stance unique to each traveler. Everything stays editable at runtime.
 function wash(y1,y2,...colors){
  const g=X.createLinearGradient(0,y1,0,y2)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function diamond(x,y,r,tint){
  group(x,y,0,()=>path('M0 -11Q1 -2 9 0Q1 2 0 11Q-1 2 -9 0Q-1 -2 0 -11Z',tint,null),r/10,r/10)
 }
 const expressive=sin(t*2.7)*.035,pearl='#fff9de',midnight='#221d39',honey='#ffc44f'
 function jewelEyes(x,y,skin){
  group(x,y,0,()=>{
   const dark=skin!=='water',jelly=skin==='water'
   for(const i of [-1,1])group(32*i,-1,0,()=>{
    const wink=blink||face==='Wink'&&i>0||face==='Dreamy'&&!yay,closed=face==='Cheery'||(yay&&face!=='Amazed')
    if(wink||closed){
     line(closed?'M-9 1 Q-1 -12 10 0':'M-10 -1 Q-2 9 10 -1',dark?pearl:edge,4.8)
    }else{
     const r=face==='Amazed'?15:skin==='lamp'?12:11
     oval(0,0,r,r*1.27,dark?wash(-15,16,pearl,pearl,honey):wash(-10,14,edge,edge,'#764069'),midnight,2.8)
     if(dark)oval(-1,0,r*.64,r*.96,midnight,null)
     oval(-3,-5,3.5,4.6,'white',null)
     oval(3,6,1.7,2.1,dark?honey:'#ffc0c9',null)
    }
    if(face==='Bold')line('M-10 -14L9 -22',dark?pearl:edge,4.6)
    else if(skin!=='cap')line('M-5 -21Q0 -25 6 -22',dark?light:d,2.8)
    oval(9,15,8.4,4.2,jelly?'#fb7d85':'#fd876b',null)
    line('M6 13l-2 4M12 13l-2 4','#ffe0b7',1.6)
   },i,1)
   const ink=dark?pearl:edge
   if(face==='Amazed')oval(0,10,5,7,midnight,ink,2.2)
   else if(face==='Cheery'||yay){
    path('M-11 6Q0 10 11 6Q10 20 0 20Q-10 20 -11 6',midnight,ink,2.6)
    oval(0,16,5,2.7,'#ff9195',null)
   }else if(face==='Bold')line('M-7 9Q0 15 11 5',ink,3)
   else if(jelly)line('M-16 5Q-11 16 0 8Q11 15 16 5',ink,3)
   else line('M-6 8Q0 15 6 8',ink,3.1)
  })
 }
 function wanderFeet(sole,toes){
  for(const i of [-1,1]){
   const stride=run?i*step:jump?i*.8:yay?i*.2:0
   group(129+21*i,197,-stride*.96,()=>{
    path('M-11 -7L-10 27Q1 37 11 26L9 -7Z',sole)
    path('M-14 19Q-5 14 10 20Q23 21 20 32Q9 39 -13 34Q-18 32 -14 19Z',toes)
    line('M-10 30Q-2 34 15 30',shade(toes,.38),2.5)
   },i,1)
  }
 }
 function wanderArms(sleeve,mitt){
  for(const i of [1,-1]){
   const angle=run?-step*.95*i:jump||yay?-2.07+wag*.28:-.24-.13*wag
   group(128+i*31,161,angle*i,()=>{
    path('M-10 -5Q-14 12 -9 29Q-1 36 12 29Q17 10 10 -3Z',sleeve)
    path('M-10 24Q-18 22 -16 29Q-15 43 -1 43Q16 43 13 25Q5 29 -10 24Z',mitt)
    line('M-6 35Q-3 39 1 38',shade(mitt,.45),2.2)
   },i,1)
  }
 }
 function moth(){
  const pulse=sin(t*(run?18:6)),gleam=shade(a,.65)
  for(const i of [-1,1]){
   group(128+i*19,160,i*(.09*pulse+(yay?-.17:0)),()=>{
    path('M0 3C30 -19 99 -3 82 35Q65 67 13 34Z',wash(-5,48,c,d,midnight))
    path('M22 14Q70 4 78 20Q61 49 40 31Z',a,null)
    oval(62,24,8,6,edge,null);diamond(62,23,6,gleam)
    path('M-8 16C7 -43 82 -101 99 -77C107 -61 100 -10 89 0Q102 17 61 23Q47 39 -8 16Z',wash(-84,22,light,c,d,midnight))
    path('M15 1Q41 -50 94 -70Q101 -38 84 -6Q48 -7 49 13Z',wash(-63,10,gleam,a,ad),null)
    path('M31 6Q78 -14 81 -62Q62 -74 44 -49Z',c,null)
    oval(77,-36,12,16,midnight,pearl,2.5,.38)
    diamond(77,-37,9,honey)
    for(let j=0;j<3;j++)oval(53+12*j,14-j*3,3.7-j*.5,3.7-j*.5,gleam,null)
    line('M87 -64Q90 -56 89 -51',pearl,3)
   },i*(.91+.066*pulse),1)
  }
  wanderFeet(midnight,d)
  oval(129,176,38,37,wash(150,208,light,c,d))
  path('M114 161Q96 184 119 204Q132 214 148 196Q157 183 142 161Z',pearl,null)
  wanderArms(d,c)
  path('M84 138Q54 165 90 165L81 175Q102 179 113 172L128 184L145 173Q179 177 170 165Q188 154 174 137Z',wash(136,179,'#ecae6a',pearl,'#ffdf9e'))
  if(outfit!=='None')cloth(129,164,.78)
  group(131,172,.18*wag,()=>{
   oval(0,5,11,12,honey,midnight,3)
   diamond(0,4,8,pearl)
  })
  pivot(128,143,run?.08*step:yay?-.14:.04*breath,()=>{
   for(let i of [-1,1])group(128+i*37,67,i*(.14+.10*wag),()=>{
    line('M0 3Q1 -22 23 -30',midnight,7)
    path('M11 -23Q10 -54 49 -46Q47 -41 44 -38L51 -37Q41 -15 11 -23',wash(-50,-22,gleam,a,ad),midnight,3.3)
    line('M14 -26Q26 -37 36 -39',pearl,2.5)
   },i,1)
   const fluff='M65 125Q44 117 55 96L48 93L62 84Q59 60 87 55Q96 40 111 49Q103 42 105 36Q129 35 141 50Q157 36 174 47L168 52Q193 51 199 80L211 87L204 94Q217 121 193 130Q183 153 128 154Q79 155 65 125Z'
   path(fluff,wash(40,150,light,c,c,d),midnight,4.6)
   path('M73 105C74 71 108 68 132 86C158 65 194 74 195 109Q193 145 132 146Q69 143 73 105Z',wash(78,145,midnight,midnight,'#443259'),null)
   path('M126 52Q119 69 143 62Q135 79 120 69Q111 58 126 52Z',honey,null)
   diamond(147,53,5,pearl);diamond(98,65,4.2,gleam)
   jewelEyes(134,110,'lamp');headwear(129,49,-.08,.9)
  })
 }
 function axolotl(){
  pivot(100,194,.11*wag,()=>{
   path('M120 192C60 220 23 174 32 154Q30 143 22 141Q9 160 15 191Q26 228 93 218Z',wash(146,222,al,a,ad))
   path('M115 191Q47 218 26 166Q19 220 99 216Z',c,edge,3.2)
   line('M28 193Q36 203 57 208',light,4)
  })
  wanderFeet(c,c)
  oval(128,172,39,40,wash(150,210,d,c,d))
  oval(130,182,26,26,pearl,null)
  wanderArms(c,light)
  if(outfit!=='None')cloth(128,154,.84)
  pivot(129,143,run?.08*step:yay?-.13:.05*breath,()=>{
   for(const i of [-1,1])group(128+59*i,103,0,()=>{
    for(let j=0;j<3;j++)group(-2,5,-.99+j*.8+.12*sin(t*5+j),()=>{
     path('M-1 12C17 10 53 22 53 0Q53 -21 30 -10L23 -17L18 -11Q3 -8 -1 -5Z',wash(-17,16,al,a,ad),edge,3.5)
     line('M5 2L37 -2M25 -1L31 -7M29 0L34 5',al,3)
     oval(42,-6,3,2.1,pearl,null)
    })
   },i,1)
   const faceShape='M55 111Q56 54 118 54Q108 43 121 32Q124 48 144 48Q171 46 186 66Q211 85 209 116C206 176 49 176 55 111Z'
   path(faceShape,wash(38,157,light,c,c,d),edge,4.5)
   X.save();X.clip(new Path2D(faceShape))
   path('M47 119Q67 119 81 129Q102 141 135 122Q153 138 184 129Q206 119 214 118L213 165H53Z',wash(120,160,pearl,'#facbb1'),null)
   X.restore();line(faceShape,edge,4.5)
   for(let i of [-1,1])for(let j=0;j<3;j++)oval(132+i*(45+j*5.5),87+Math.cos(j*3)*4,2,2,d,null)
   line('M84 77Q91 68 108 67',shade(c,.78),5)
   oval(76,85,3,3,pearl,null);oval(132,72,7,5,al,null)
   jewelEyes(135,107,'water')
   headwear(134,52,-.04,.92)
  })
 }
 function mushroom(){
  wanderFeet('#5d3739','#ab5830')
  path('M82 146Q102 166 75 205Q124 226 180 207L169 149Z',wash(151,216,ad,a,ad))
  line('M85 202Q128 216 173 202',al,2.6)
  oval(128,175,35,34,wash(142,214,'#ffc777',pearl,'#f9bd78'))
  wanderArms('#ffe2a3','#86442c')
  if(outfit!=='None')cloth(127,155,.85)
  pivot(128,136,run?-.1*step:yay?.15:expressive,()=>{
   path('M65 99Q63 164 127 161Q193 162 189 96Z',wash(93,164,'#c97442',pearl,'#ffcd78'))
   oval(130,123,54,31,wash(92,154,'#331c33','#4c2840'),edge,3)
   jewelEyes(131,122,'cap')
   pivot(125,99,-.06+.04*wag,()=>{
    const top='M25 112C24 89 42 83 54 61C75 13 151 16 181 45C202 70 246 89 227 112C216 123 184 103 137 105C83 104 55 123 31 118Q26 116 25 112Z'
    path(top,wash(23,121,light,c,c,d),edge,4.7)
    X.save();X.clip(new Path2D(top))
    for(const [x,y,w,h,r] of [[65,46,15,27,.76],[52,89,9,6,-.5],[102,67,20,16,-.4],[161,39,21,10,.35],[175,81,8,7,0],[204,77,11,19,-.76]]){
     oval(x,y+2.5,w,h,d,null,0,r);oval(x,y,w,h,pearl,null,0,r)
    }
    path('M26 106Q108 74 229 103L232 126L30 128Z',d,null)
    line('M74 49Q106 23 141 36',shade(c,.72),4.3)
    X.restore();line(top,edge,4.7)
    group(168,73,.09,()=>{
     path('M-11 0V-17A11 11 0 0 1 11 -17V0Z',honey,edge,3)
     line('M0 -26V0M-10 -14H10M-14 1H14',edge,3)
    })
    headwear(117,33,-.16,.76)
   })
  })
 }


 group(0,bob,0,()=>{
  if(body==='Moth')moth()
  else if(body==='Axolotl')axolotl()
  else if(body==='Mushroom')mushroom()
  else if(body==='Doorstop')dog()
  else if(body==='Bell')bell()
  else if(body==='Blanket')bull()
  else animal()
 })
 X.restore()
}
function sheet(person,{cell=192,cols=8}={}){
 const char=parse(person),canvas=document.createElement('canvas')
 canvas.width=cell*cols;canvas.height=cell*poses.length
 poses.forEach((pose,row)=>{for(let i=0;i<cols;i++)
  draw(canvas.getContext('2d'),char,{x:cell*(i+.5),y:cell*(row+.88),size:cell*.87,time:i/cols*(pose==='run'?Math.PI*2/13:pose==='cheer'?Math.PI*2/10:Math.PI*2/3),pose,shadow:false})
 })
 return canvas
}
// Invoke from a click handler. The selected profile stays in the game unless the host sends it elsewhere.
function pick({allowed=[],initial=starters[0]}={}){
 return new Promise((accept,reject)=>{
  let current=parse(initial)
  resolve(current,allowed)
  const host=document.createElement('div'),scope=host.attachShadow({mode:'open'})
  scope.innerHTML=`<style>
  *{box-sizing:border-box}dialog{width:min(92vw,430px);max-height:92dvh;padding:24px;border-radius:20px;border:2px solid #282735;background:#fffdf8;color:#272434;font:16px/1.4 system-ui,sans-serif}
  dialog::backdrop{background:#17152899}p,b{display:block;margin:0;overflow-wrap:anywhere}h2{font:800 23px system-ui;margin:0}
  button,input,select{font:inherit;color:inherit;border:1px solid #d5cfc5;min-width:0;font-weight:600;background:white;border-radius:11px;padding:10px 12px}
  button{cursor:pointer}input{font-weight:400;flex:1;max-width:100%}select{width:100%}article{display:grid;gap:13px}
  .row{display:flex;align-items:center;gap:9px}.pick{background:#ff7045;border:2px solid #302530;flex:1}.error{color:#972006}.error:empty{display:none}
  canvas{width:91px;height:99px;object-fit:contain}small{color:#655760;font:14px system-ui;display:block;margin-top:5px}
  </style>
  <dialog aria-label="Choose your character"><article>
  <h2>Choose your character</h2>
  <div class="row"><canvas width="192" height="192"></canvas><div><b></b><small></small></div></div>
  <select aria-label="Choose a starter"></select>
  <button class="import">Load character file</button><input type="file" hidden accept=".json,application/json">
  <div class="row"><input type="text" maxlength="8500" placeholder="Paste character code" aria-label="Character code"><button class="use">Preview</button></div>
  <p class="error" role="alert"></p><small>The game receives your character, including its story. Use only with a game you trust.</small>
  <div class="row"><button class="cancel">Cancel</button><button class="pick">Use character</button></div>
  </article></dialog>`
  const q=s=>scope.querySelector(s),box=q('dialog'),sel=q('select'),file=q('[type=file]'),txt=q('[type=text]')
  let extra=current
  for(let i=0;i<starters.length;i++)sel.add(new Option(starters[i].name+' · Starter',String(i)))
  sel.add(new Option('Current player','custom'))
  function refresh(p,imported=false){
   current=parse(p)
   const {active,inactive}=resolve(current,allowed)
   if(imported){extra=current;sel.options[starters.length].textContent=current.name+' · Yours';sel.value='custom'}
   const ctx=q('canvas').getContext('2d')
   ctx.clearRect(0,0,192,192);draw(ctx,current,{x:96,y:175,size:190})
   q('b').textContent=current.name;q('small').textContent=(active.length?'Active · '+active.map(k=>skills[k]).join(', '):'Base moves')+(inactive.length?' / Off · '+inactive.map(k=>skills[k]).join(', '):'')
   q('.error').textContent='';txt.value='';q('.pick').disabled=false
  }
  function failure(e){q('.error').textContent=e.message;q('.pick').disabled=true}
  function done(p){box.close();host.remove();accept(p)}
  q('.cancel').onclick=()=>done(null);box.oncancel=e=>{e.preventDefault();done(null)}
  q('.pick').onclick=()=>done(current);q('.import').onclick=()=>file.click()
  sel.onchange=()=>refresh(sel.value==='custom'?extra:starters[sel.value])
  file.onchange=async()=>{try{refresh(await read(file.files[0]),true)}catch(e){failure(e)}finally{file.value=''}}
  q('.use').onclick=()=>{try{refresh(decode(txt.value),true)}catch(e){failure(e)}}
  txt.oninput=()=>{q('.pick').disabled=!!txt.value.trim()}
  refresh(current,true)
  document.body.append(host);box.showModal()
 })
}


const studioOrigin='https://jumpfolk-studio.newvideocreator.chatgpt.site'
function bridge(mode,{allowed=[],initial=starters[0],person,studio=studioOrigin,game='A new game',role='Player'}={}){
 const origin=new URL(studio).origin
 if(!/^https:/.test(origin)&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))bad('Use a secure studio address.')
 const fallback=()=>mode==='bring'?pick({allowed,initial}):false
 if(!/^https?:$/.test(location.protocol))return Promise.resolve(fallback())
 resolve(initial,allowed)
 const ticket=crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
 const payload={type:'jf:request',ticket,mode,game,role,allowed}
 if(mode==='stamp')payload.person={...parse(person),story:''}
 const win=window.open(origin+'/#bring/'+ticket,'_blank','popup,width=560,height=750')
 if(!win)return Promise.resolve(fallback())
 return new Promise((done,reject)=>{
  let ready=false
  function clear(){clearTimeout(timeout);clearInterval(check);window.removeEventListener('message',receive)}
  function receive(event){
   if(event.source!==win||event.origin!==origin||event.data?.ticket!==ticket)return
   const d=event.data
   if(d.type==='jf:ready'){ready=true;win.postMessage(payload,origin)}
   if(d.type==='jf:answer'){
    clear()
    try{done(mode==='stamp'?d.value===true:d.value?parse(d.value):null)}catch(e){reject(e)}
   }
  }
  window.addEventListener('message',receive)
  const check=setInterval(()=>{if(win.closed){clear();done(ready?null:fallback())}},350)
  const timeout=setTimeout(()=>{clear();if(!win.closed)win.close();done(ready?null:fallback())},180000)
 })
}
const bring=opts=>bridge('bring',opts)
const stamp=opts=>bridge('stamp',opts)


root.Jumpfolk=Object.freeze({version:'1.2.0',format,bring,stamp,pick,parse,code,decode,resolve,read,draw,sheet,starters,kinds,expressions,hats,outfits,skills,colors,accents,poses})
})(globalThis)


}
;/* Jumpfolk player element. Self-contained with the browser adapter in embed.js. */
(function (root) {
 'use strict'
 const J=root.Jumpfolk
 if(!root.customElements||customElements.get('jumpfolk-player'))return
 class JumpfolkPlayer extends HTMLElement {
  static get observedAttributes(){return ['code','picker','size','allowed','pose']}
  constructor(){
   super()
   const view=this.attachShadow({mode:'open'})
   view.innerHTML=`<style>
    :host {display:inline-grid;justify-items:center;max-width:100%;vertical-align:middle;line-height:1.35}
    :host([hidden]),[hidden]{display:none}
    canvas{height:auto;max-width:100%;aspect-ratio:1}
    button{display:flex;align-items:center;gap:8px;border:1.5px solid #282735;border-radius:12px;background:#fffefa;color:#282735;font:600 15px/1.3 system-ui,sans-serif;padding:10px 16px;cursor:pointer;box-shadow:0 2px 0 currentColor}
    button:hover{background:#fff0e0}button:active{transform:translateY(2px);box-shadow:none}
    small{font:14px system-ui;max-width:220px}
   </style><canvas part="art" role="img"></canvas>
   <button part="button" type="button" hidden><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h18l-4-4M21 16H3l4 4"/></svg>Choose character</button>
   <small role="status"></small>`
   this._canvas=view.querySelector('canvas')
   this._button=view.querySelector('button')
   this._button.onclick=()=>this.choose()
   this._status=view.querySelector('small')
   this._motion=matchMedia('(prefers-reduced-motion: reduce)')
   this._start=()=>this._render()
  }
  get character(){return this._player?J.parse(this._player):null}
  get active(){return this._player?J.resolve(this._player,this._allowed).active:[]}
  get inactive(){return this._player?J.resolve(this._player,this._allowed).inactive:[]}
  connectedCallback(){
   this._motion.addEventListener('change',this._start)
   this._read(true)
  }
  disconnectedCallback(){
   this._motion.removeEventListener('change',this._start)
   cancelAnimationFrame(this._raf)
  }
  attributeChangedCallback(key,oldValue,newValue){
   if(this.isConnected&&oldValue!==newValue)this._read(key==='code')
  }
  _read(reset){
   this._button.hidden=!this.hasAttribute('picker')
   try{
    const code=this.getAttribute('code')
    const hero=reset||!this._player?(code?J.decode(code):J.starters[0]):this._player
    const list=[...new Set((this.getAttribute('allowed')||'').split(/[,\s]+/).filter(Boolean))]
    J.resolve(hero,list)
    this._player=J.parse(hero)
    this._allowed=list
    this._status.textContent=''
   }catch(e){
    this._status.textContent=e.message
    this._player=null
    this._allowed=[]
   }
   this._render()
  }
  async choose(){
   if(this._button.disabled)return
   this._button.disabled=true
   try{
    const next=await J.pick({initial:this._player||J.starters[0],allowed:this._allowed})
    if(!next||!this.isConnected)return
    this._player=J.parse(next)
    this._status.textContent=''
    this._render()
    this.dispatchEvent(new CustomEvent('characterchange',{bubbles:true,composed:true,
     detail:{character:this.character,active:this.active,inactive:this.inactive}}))
    return this.character
   }catch(e){this._status.textContent=e.message}
   finally{this._button.disabled=false}
  }
  _render(){
   cancelAnimationFrame(this._raf)
   const canvas=this._canvas,player=this._player
   canvas.hidden=!player
   if(!player)return
   const pose=J.poses.includes(this.getAttribute('pose'))?this.getAttribute('pose'):'idle'
   const size=Math.round(Math.max(32,Math.min(768,Number(this.getAttribute('size'))||192)))
   const pixels=Math.ceil(size*Math.min(devicePixelRatio||1,2))
   canvas.setAttribute('aria-label',player.name)
   canvas.style.width=size+'px'
   canvas.width=canvas.height=pixels
   const ctx=canvas.getContext('2d')
   const frame=t=>{
    ctx.clearRect(0,0,pixels,pixels)
    J.draw(ctx,player,{x:pixels/2,y:pixels*.88,size:pixels*(pose==='jump'?.78:.92),pose,time:this._motion.matches?0:t/1000})
    if(!this._motion.matches&&this.isConnected)this._raf=requestAnimationFrame(frame)
   }
   frame(performance.now())
  }
 }
 customElements.define('jumpfolk-player',JumpfolkPlayer)
})(globalThis)
