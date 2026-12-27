import type {Player, Skill} from './jumpfolk'

export interface JumpfolkSelection {
 readonly character: Player
 readonly active: readonly Skill[]
 readonly inactive: readonly Skill[]
}
export interface JumpfolkPlayerElement extends HTMLElement {
 readonly character: Player | null
 readonly active: readonly Skill[]
 readonly inactive: readonly Skill[]
 choose(): Promise<Player | undefined>
}
declare global {
 interface HTMLElementTagNameMap {
  'jumpfolk-player': JumpfolkPlayerElement
 }
 interface HTMLElementEventMap {
  characterchange: CustomEvent<JumpfolkSelection>
 }
}
