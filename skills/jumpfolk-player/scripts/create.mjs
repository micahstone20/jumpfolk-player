#!/usr/bin/env node
// An offline starter. Only writes a new directory explicitly named by the caller.
import {readFileSync, writeFileSync, mkdirSync, statSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {resolve, join} from 'node:path'
import '../assets/jumpfolk.js'

const J=globalThis.Jumpfolk
const resource=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const usage='create-jumpfolk <new-folder> [--starter Wick | --file my.jumpfolk.json | --code JF1.…]\ncreate-jumpfolk --list'
try {
 const {values,positionals}=parseArgs({allowPositionals:true,options:{
  starter:{type:'string'},file:{type:'string'},code:{type:'string'},list:{type:'boolean'},help:{type:'boolean',short:'h'}
 }})
 if(values.help){console.log(usage);process.exit(0)}
 if(values.list){console.log(JSON.stringify(J.starters.map(({name,look,skills})=>({name,body:look.body,skills}))));process.exit(0)}
 if(positionals.length!==1||!positionals[0].trim())throw Error(usage)
 if(['starter','file','code'].filter(k=>values[k]!==undefined).length>1)throw Error('Choose one character source.')
 let hero
 if(values.file!==undefined){
  const info=statSync(values.file)
  if(!info.isFile()||info.size>8192)throw Error('Choose a Jumpfolk JSON file up to 8 KB.')
  hero=J.parse(readFileSync(values.file,'utf8'))
 }else if(values.code!==undefined)hero=J.decode(values.code)
 else {
  const chosen=(values.starter??'Wick').trim().toLowerCase()
  hero=J.starters.find(p=>p.name.toLowerCase()===chosen)
  if(!hero)throw Error('Unknown starter. Use --list to see available names.')
 }
 const profile={...J.parse(hero),story:''}
 const code=J.code(profile)
 const template=resource('assets/ferry.html')
 if(!template.includes('let player=J.starters[1],'))throw Error('The example and generator do not match.')
 const game=template.replace('let player=J.starters[1],','let player=J.decode("'+code+'"),')
 const picker=resource('assets/picker.html').replace('<jumpfolk-player picker','<jumpfolk-player code="'+code+'" picker')
 const files={
  'index.html':game,
  'picker.html':picker,
  'jumpfolk.js':resource('assets/jumpfolk.js'),
  'embed.js':resource('assets/embed.js'),
  'character.jumpfolk.json':JSON.stringify(profile,null,2)+'\n',
  'JUMPFOLK-LICENSE.txt':resource('references/LICENSE.txt'),
  'README.md':`# Your Jumpfolk starter

Open index.html in a browser to play Lantern Ferry. Tap or press Space when the bead enters the gold band. Choose Starters & files to switch characters offline. Only Magnet changes this example.

Open picker.html to try the standalone picker. To reuse it, copy embed.js and the jumpfolk-player element into your project. Read player.character on load and event.detail.character on characterchange. Your game chooses allowed moves and implements them.

The initial character is embedded as a story-free code in each HTML file so double-clicking works offline. character.jumpfolk.json is an editable copy for import into Studio. A creator-supplied profile has its own rights. The CC0 terms in JUMPFOLK-LICENSE.txt cover Jumpfolk's own assets.

[Design a character](https://jumpfolk-studio.newvideocreator.chatgpt.site/) · [Integration guide](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/INTEGRATE.md)
`
 }
 const output=resolve(positionals[0])
 mkdirSync(output)
 for(const [name,content] of Object.entries(files))writeFileSync(join(output,name),content,{flag:'wx'})
 console.log(JSON.stringify({created:positionals[0],open:join(positionals[0],'index.html'),picker:join(positionals[0],'picker.html'),files:Object.keys(files)}))
}catch(error){
 const reason=error.code==='EEXIST'?'That path exists. Choose a new folder.':error.code==='ENOENT'?'Missing input or parent folder.':error.code?.startsWith('ERR_PARSE_ARGS')?usage:error.message
 console.error(JSON.stringify({error:reason}))
 process.exitCode=1
}
