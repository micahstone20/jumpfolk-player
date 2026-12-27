export as namespace Jumpfolk
export type Skill = 'dash'|'doubleJump'|'magnet'|'shield'
export type Pose = 'idle'|'run'|'jump'|'cheer'
export interface Player {
 format:'jumpfolk/1'
 id:string
 revision:number
 name:string
 story:string
 look:{
  body:'Moth'|'Axolotl'|'Mushroom'|'Fox'|'Rabbit'|'Cat'|'Doorstop'|'Bell'|'Blanket'
  face:'Bright'|'Cheery'|'Wink'|'Bold'|'Dreamy'|'Amazed'
  hat:'None'|'Goggles'|'Sprout'|'Cap'|'Flower'|'Crown'
  outfit:'Scout'|'Scarf'|'Cape'|'Bow'|'Bag'|'None'
  color:string
  accent:string
 }
 skills:Skill[]
}
export interface Picker {initial?:Player;allowed?:Skill[]}
export interface Game extends Picker {game:string;role?:string;studio?:string}
export const version:'1.2.0'
export const format:'jumpfolk/1'
export const starters:Player[]
export const kinds:Player['look']['body'][]
export const poses:Pose[]
export const expressions:Player['look']['face'][]
export const hats:Player['look']['hat'][]
export const outfits:Player['look']['outfit'][]
export const colors:string[]
export const accents:string[]
export const skills:Record<Skill,string>
export function parse(data:unknown):Player
export function read(file:File):Promise<Player>
export function code(person:Player):string
export function decode(code:string):Player
export function resolve(person:Player,allowed?:Skill[]):{readonly active:readonly Skill[];readonly inactive:readonly Skill[]}
export function pick(opts?:Picker):Promise<Player|null>
export function bring(opts:Game):Promise<Player|null>
export function stamp(opts:Game & {person:Player}):Promise<boolean|null>
export function sheet(person:Player):HTMLCanvasElement
export function draw(ctx:CanvasRenderingContext2D,person:Player,options:{x:number;y:number;size?:number;time?:number;pose?:Pose;facing?:1|-1;shadow?:boolean}):void

