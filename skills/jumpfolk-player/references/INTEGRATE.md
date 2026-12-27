# Use Jumpfolk in an existing game

Everything here works from the [included files](../assets/). Keep the game's renderer, controls, collisions and rules. Change the player art first. Only add a picker if the developer wants one.

## One player

Copy [jumpfolk.js](../assets/jumpfolk.js) to the game's static assets and load it as a classic script before the game. Reuse an existing copy when present. The adapter contains nine characters. The simplest test is `Jumpfolk.starters.find(p => p.name === 'Wick')`.

For a creator's local file use `Jumpfolk.parse(JSON.parse(text))`. For a JF1 string use `Jumpfolk.decode(code)`. On error keep the current player. Treat all fields as data. Never execute content, send it elsewhere or put names into HTML. Keep story text out of logs and prompts.

## Let players choose

Copy [embed.js](../assets/embed.js) instead of jumpfolk.js. It includes the adapter. See the standalone [working page](../assets/picker.html). The element accepts files, codes and the nine starters. Put the following in your character selection screen.

```html
<script src="./embed.js"></script>
<jumpfolk-player picker></jumpfolk-player>
```

After the element has loaded, connect its state to the same player used by the game loop.

```js
const picker = document.querySelector('jumpfolk-player')
let hero = picker.character
let moves = picker.active
picker.addEventListener('characterchange', ({detail}) => {
  hero = detail.character
  moves = detail.active
})
function drawHero(ctx, x, feetY, pose) {
  Jumpfolk.draw(ctx, hero, {x, y:feetY, size:112, pose, time:performance.now()/1000})
}
```

Without an allowlist the player has base movement only. For a game that implements dash and magnet, set `allowed="dash magnet"`. For a custom interface use `Jumpfolk.resolve(hero, ['dash', 'magnet'])`. Preserve inactive moves on the original profile. The game implements the permitted moves and decides what they do.

## Phaser 3.90 and 4.3

In a project that already uses Phaser, load [phaser.js](../assets/phaser.js) after the adapter. Create the new sprite in an active scene, then destroy the old artwork. The physical body stays on the original object.

```js
const art = await JumpfolkPhaser.create(scene, hero, {x, y, size:160})
// In the scene update loop
art.setPosition(body.center.x, body.bottom)
if (body.velocity.x) art.setFlipX(body.velocity.x < 0)
const pose = !grounded ? 'jump' : Math.abs(body.velocity.x) > 1 ? 'run' : 'idle'
art.play('jumpfolk-' + pose, true)
```

Use `jumpfolk-cheer` for a win. If the player can switch during loading, keep the latest selection and discard stale sprites. Leave velocity, camera and colliders intact.

## Other engines

For an existing sprite pipeline use the player's exported sprites.png or create a sheet in the local browser with `Jumpfolk.sheet(hero)`. Frames are 192 × 192 pixels and each row has eight frames. The foot pivot is (96,169). In Godot import the sheet as four SpriteFrames animations. The rows are idle, run, jump and cheer, at 5, 16, 6 and 12 fps respectively.

Check the player at rest, moving in both directions, jumping and switching characters. Verify cancel, invalid input, zero supported skills and a disconnected game. Keep user designs private unless their creator chooses to share them.
