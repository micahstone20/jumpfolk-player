/* Jumpfolk player element. Self-contained with the browser adapter in embed.js. */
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
