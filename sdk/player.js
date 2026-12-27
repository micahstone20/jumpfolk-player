;(function(){
 const $=s=>document.getElementById(s),J=Jumpfolk,G=JumpGames,game={...G.games[launchRules.game],...launchRules}
 let hero=J.starters[6],guest=null
 document.title=game.title+' • Jumpfolk'
 $('title').textContent=game.title
 $('goal').textContent=(game.note?game.note+' · ':'')+game.intro
 document.querySelector('.hero').classList.add(game.scene)
 for(const [i,c] of J.starters.entries())$('pick').add(new Option(c.name+' · Starter',i))
 function show(person){
  hero=J.parse(person)
  $('error').textContent=''
  $('name').textContent=hero.name
  $('story').textContent=hero.story
  const result=J.resolve(hero,launchRules.allowed),list=xs=>xs.map(k=>J.skills[k]).join(', ')
  $('powers').textContent=(result.active.length?'Active · '+list(result.active):'Base moves only')+(result.inactive.length?'   /   Off · '+list(result.inactive):'')
  $('begin').textContent='Play as '+hero.name
 }
 function importGuest(p){
  guest=p
  if($('pick').options.length===J.starters.length)$('pick').add(new Option('Your character','guest'))
  $('pick').options[J.starters.length].textContent=p.name+' · Imported'
  $('pick').value='guest'
  $('share').value='';show(p)
 }
 const fail=e=>$('error').textContent=e.message
 $('pick').onchange=e=>show(e.target.value==='guest'?guest:J.starters[e.target.value])
 $('studio').onclick=async()=>{
  try{
   const guest=await J.bring({initial:hero,game:game.title,role:game.role||'Player',allowed:launchRules.allowed})
   if(guest)importGuest(guest)
  }catch(err){fail(err)}
 }
 $('studio').hidden=!/^https?:$/.test(location.protocol)
 $('file').onclick=()=>$('upload').click()
 $('upload').onchange=async e=>{try{importGuest(await J.read(e.target.files[0]))}catch(err){fail(err)}finally{e.target.value=''}}
 $('load').onclick=()=>{try{importGuest(J.decode($('share').value))}catch(err){fail(err)}}
 $('begin').onclick=()=>G.play(hero,launchRules)
 $('pick').value='6'
 show(hero)
 if(typeof launchHero!=='undefined'&&launchHero)importGuest(J.parse(launchHero))
 if(location.hash.startsWith('#take='))try{importGuest(J.decode(location.hash))}catch(err){fail(err)}
 function frame(t){
  if(!globalThis.stopRound){
   let ctx=$('guest').getContext('2d');ctx.clearRect(0,0,460,360)
   J.draw(ctx,hero,{x:230,y:304,size:285,time:t/1000})
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
})()
