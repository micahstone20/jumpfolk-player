import assert from 'node:assert/strict'
import fs from 'node:fs'
import './sdk/jumpfolk.js'
import './game.js'
import vm from 'node:vm'
const J=Jumpfolk,G=JumpGames
const any=J.starters[0]
for(const p of J.starters){
 assert.deepEqual(J.decode(J.code(p)),p)
 assert.deepEqual(J.decode('https://example.org/#take='+J.code(p)),p)
 assert.deepEqual(await J.read(new Blob([JSON.stringify(p)])),p)
 assert.deepEqual(J.resolve(p).inactive,p.skills)
}
const odd={...any,name:'Watch 🐦 <b>',story:'Listen. <script>alert(99)</script> 電車'}
assert.deepEqual(J.decode(J.code(odd)),odd)
for(const patch of [{format:"jumpfolk/42"},{revision:-1},{name:" "},{look:{}},{skills:["admin"]},{skills:["dash","dash"]},{id:"../"},{story:'x'.repeat(390)},{look:{...any.look,color:'url(http://x)'}}])assert.throws(()=>J.parse({...any,...patch}))
assert.throws(()=>J.decode('JF1.////'))
assert.throws(()=>J.parse('null'))
await assert.rejects(J.read(new Blob(['x'.repeat(8200)])))
assert.deepEqual(J.parse({...any,weapon:9000,scores:[100],asset:'a.com'}),any)
const all=Object.keys(J.skills)
let checked=0
for(let i=0;i<15;i++){
 const skills=all.filter((_,k)=>i>>k&1),c={...any,skills}
 for(let a=0;a<16;a++)for(const mode of Object.keys(G.games)){
  const allowed=all.filter((_,k)=>a>>k&1),p=G.simulation(c,{game:mode,allowed})
  assert.deepEqual(p.active,skills.filter(k=>allowed.includes(k)&&G.games[mode].allowed.includes(k)))
  const want=structuredClone(c)
  p.boost()
  assert.equal(p.state.dash>0,p.active.includes('dash'))
  assert.equal(p.state.shield,p.active.includes('shield'))
  p.jump();p.step(.12);p.jump()
  assert.equal(p.state.jumps,p.coast?(p.active.includes('doubleJump')?2:1):0)
  assert.deepEqual(c,want)
  checked++
 }
}
const empty={...any,skills:[]}
const route=[
 [565,214],[819,160],
 [208,156],[491,132],[885,415],
 [295,407],[548,170],[764,400],[864,129],
 [901,140],[705,208],[649,409],[245,393],[256,212],[446,124],[116,149],[95,393],
 [182,128],[192,382],[488,282],[491,260],[812,133],[789,421],[495,424]
]
for(const hero of [...J.starters,empty]){
 const moon=G.simulation(hero,G.rule('moon'))
 for(const [x,y] of route){
  moon.aim(x,y);moon.jump()
  const n=moon.state.shots;moon.jump();assert.equal(moon.state.shots,n)
  for(let f=0;f<160&&!moon.state.ready&&!moon.state.end;f++)moon.step(1/60)
 }
 assert.equal(moon.state.end,'won');assert.equal(moon.state.score,16)
 assert.equal(moon.state.shots,24)
}
console.log('Five Moonshot skies in 24 shots with nine starters and a player with no skills.')
const run=G.simulation(empty,G.rule('coast'))
for(let frame=0;frame<1800&&!run.state.end;frame++){
 const {x,scroll,jumps}=run.state
 const b=run.blocks.find(p=>p.x>x+scroll)
 if(!jumps&&b&&b.x-scroll-x<111)run.jump()
 run.step(1/60)
}
console.log('No powers • runner',run.state.end,run.state.score,'letters,',run.state.life,'hearts')
assert.equal(run.state.end,'won');assert.equal(run.state.life,3)
const fall=G.simulation(empty,G.rule('sky'))
for(let frame=0;frame<1920&&!fall.state.end;frame++){
 const {x,y}=fall.state
 function risk(a){
  let d=Math.hypot(a.x-x,a.y-y+36)
  for(let b of fall.blocks){
   if(Math.hypot(b.x+b.v*d/300-a.x,b.y-a.y)<105)d+=180
  }
  return d
 }
 const p=fall.stars.slice().sort((a,b)=>risk(a)-risk(b))[0]
 fall.aim(p.x,p.y);fall.step(1/60)
}
console.log('No powers • sky',fall.state.end,fall.state.score,'stars,',fall.state.life,'hearts')
assert.equal(fall.state.end,'won')
const loss=G.simulation(empty,G.rule('coast'));loss.step(30)
assert.equal(loss.state.end,'lost')
const timed=G.simulation(empty,G.rule('sky'));timed.blocks.length=0;timed.step(31)
assert.equal(timed.state.end,'timeout')
const mag=G.simulation(any,G.rule('sky'))
const off=G.simulation(any,G.rule('sky',[]))
for(let demo of [mag,off]){
 demo.stars.splice(0,5,{x:610,y:250})
 demo.step(.4)
}
assert.equal(mag.state.score,1);assert.equal(off.state.score,0)
for(const key of ['jumpfolk','player'])new vm.Script(fs.readFileSync('./sdk/'+key+'.js','utf8'))
for(const n of ['game'])new vm.Script(fs.readFileSync('./'+n+'.js','utf8'))
console.log(checked,'game policy combinations passed. Invalid files rejected. Base routes, shield, magnet, dash and double jump tested.')


for(let trial=0;trial<48;trial++){
 const p=trial%2?any:empty,g=G.simulation(p,G.rule('wood'))
 assert.equal(new Set(g.cards.map(c=>c.face)).size,6)
 if(p===any){
  g.flip(0);assert.equal(g.state.score,1);assert.equal(g.state.magnet,false)
 }else{
  g.flip(0);g.flip(0);assert.equal(g.state.turns,0)
  g.flip(g.cards.findIndex(c=>c.face!==g.cards[0].face));g.step(.8)
  assert.ok(g.cards.every(c=>!c.up));assert.equal(g.state.score,0)
 }
 for(let face=0;face<6;face++){
  const pair=g.cards.flatMap((c,i)=>c.face===face&&!c.found?[i]:[])
  if(pair.length){g.flip(pair[0]);g.flip(pair[1]);g.step(.01)}
 }
 g.step(1)
 assert.equal(g.state.end,'won');assert.equal(g.state.score,6)
}
console.log('48 shuffled puzzles completed with and without Magnet. Immediate taps, repeated taps and mismatches passed.')
const studio='https://studio.test'
let cb,closed=false,delivered=null
const win={get closed(){return closed},close(){closed=true},postMessage:(d,destination)=>{delivered={d,destination}}}
let ticket
globalThis.location={protocol:'https:'}
globalThis.window={
 open:url=>{ticket=url.split('/').pop();return win},
 addEventListener:(k,fn)=>{if(k==='message')cb=fn},removeEventListener:()=>{cb=null}
}
const open=J.bring({studio,game:'Drift',role:'Guest',allowed:['dash']})
const msg=(type,origin=studio,source=win,value=null)=>cb({data:{type,ticket,value},origin,source})
msg('jf:ready','https://unrelated.test');assert.equal(delivered,null)
msg('jf:ready',studio,{});assert.equal(delivered,null)
msg('jf:ready');assert.equal(delivered.destination,studio);assert.equal(delivered.d.person,undefined)
msg('jf:answer','https://other.test',win,any);assert.ok(cb)
msg('jf:answer',studio,win,any)
assert.deepEqual(await open,any);assert.equal(cb,null)
const returned=J.stamp({studio,game:'Drift',person:any})
msg('jf:ready');assert.equal(delivered.d.person.story,'')
msg('jf:answer',studio,win,true);assert.equal(await returned,true)
const cancel=J.bring({studio,game:'Drift'});msg('jf:ready');msg('jf:answer');assert.equal(await cancel,null)
console.log('Picker origin, requesting window, cancellation and story-free stamp checked.')

