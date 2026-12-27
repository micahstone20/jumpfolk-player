/* Phaser sprite helper for Jumpfolk. Requires the browser adapter. */
(function(root){
 'use strict'
 let sequence=0
 async function create(scene,character,{x=0,y=0,size=192}={}){
  const J=root.Jumpfolk,profile=J.parse(character)
  const source=new Image()
  source.src=J.sheet(profile).toDataURL('image/png')
  await source.decode()
  if(!scene.sys.isActive())throw Error('The character scene is no longer active.')
  const textures=scene.textures
  let key
  do{key='jumpfolk-'+(++sequence)}while(textures.exists(key))
  const texture=textures.addSpriteSheet(key,source,{frameWidth:192,frameHeight:192})
  if(!texture)throw Error('Unable to create the player texture.')
  const sprite=scene.add.sprite(x,y,key,0).setOrigin(.5,.88).setScale(size/192)
  // The sheet belongs to this sprite. Destroy the sprite when changing heroes.
  sprite.once('destroy',()=>{if(textures.exists(key))textures.remove(key)})
  J.poses.forEach((pose,row)=>{
   sprite.anims.create({key:'jumpfolk-'+pose,
    frames:scene.anims.generateFrameNumbers(key,{start:row*8,end:row*8+7}),
    frameRate:[5,16,6,12][row],repeat:-1})
  })
  sprite.play('jumpfolk-idle')
  return sprite
 }
 root.JumpfolkPhaser=Object.freeze({create})
})(globalThis)
