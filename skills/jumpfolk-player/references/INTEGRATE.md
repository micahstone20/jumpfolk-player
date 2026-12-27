# Bring a character into your game

## Let players bring a character

Paste these two tags into a web page. There is no install or account step.

```html
<script src="https://jumpfolk-studio.newvideocreator.chatgpt.site/embed.js" defer></script>
<jumpfolk-player picker></jumpfolk-player>
```

[Try the picker](https://jumpfolk-studio.newvideocreator.chatgpt.site/#build) to change the allowed skills, copy an AI prompt or download a working example. To use a single design instead, [open My character](https://jumpfolk-studio.newvideocreator.chatgpt.site/#mine) and choose **HTML**. Both previews use this same element.

To run offline, save [embed.js](https://jumpfolk-studio.newvideocreator.chatgpt.site/embed.js) next to the page and use `src="./embed.js"`. This classic script includes the Canvas SDK. Load it once. Use the adapter alone if you already have a custom UI. The optional element is separate from the v1.2.0 npm package. For TypeScript include [element.d.ts](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/element.d.ts) beside jumpfolk.d.ts in your project.

### Connect the picker to your game

The default picker starts with Pip. A player may select an example, a file or a Jumpfolk code. Cancel keeps the current character. Add `allowed="dash doubleJump"` to enable those moves for compatible characters. The default is no extra moves. The game implements movement, cooldowns, progress and collision.

Run this after the page loads. Read the initial player before listening for changes.

```js
const player = document.querySelector('jumpfolk-player')
let hero = player.character
let moves = player.active
player.addEventListener('characterchange', ({detail}) => {
  hero = detail.character
  moves = detail.active
})

// Call from your game loop with a 2D context and the character's feet.
function drawHero(ctx, x, y, pose = 'idle') {
  Jumpfolk.draw(ctx, hero, {x, y, size:112, pose, time:performance.now()/1000})
}
```

- `picker` shows the Choose character button. Without it the element just displays the character.
- `code` sets an initial JF1 character. `size` is the display width in pixels. `pose` accepts idle, run, jump or cheer.
- `characterchange` supplies `{character, active, inactive}` after a local choice. Read fresh properties if you change the allowed list yourself.
- Picker selections can include a story. Treat every field as untrusted data. Use textContent for labels. Never send private selections to analytics.
- The local picker needs no network once loaded. Use Jumpfolk.bring from a click for the optional Studio library popup.

## Phaser 3 and 4

[Try Phaser 3.90](https://jumpfolk-studio.newvideocreator.chatgpt.site/examples/phaser3.html), [try Phaser 4.3](https://jumpfolk-studio.newvideocreator.chatgpt.site/examples/phaser.html) or [read the example](https://github.com/micahstone20/jumpfolk-player/blob/main/examples/phaser.html). The example requires a connection to load Phaser from jsDelivr. Your own game can use its local Phaser build. Load sdk/jumpfolk.js, then [sdk/phaser.js](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/phaser.js). During an active scene call:

```js
const hero = Jumpfolk.starters.find(p => p.name === 'Wick')
const art = await JumpfolkPhaser.create(scene, hero, {x:240,y:320,size:160})
art.play('jumpfolk-run', true)
```

Drive the sprite position from the game's existing player body. The sprite origin is at the feet. Call .play with jumpfolk-idle, jumpfolk-run, jumpfolk-jump or jumpfolk-cheer and ignoreIfPlaying set to true. Destroy the old sprite after a successful switch to release its sheet. This helper uses no global animation keys or character service.

## Editable character art and open releases

Use [Share source](https://jumpfolk-studio.newvideocreator.chatgpt.site/#source) to download your personal character source. For a design you have the rights to release, you can separately choose CC0. This produces a remix link and a ZIP including a standalone character page, license, JSON, renderer and transparent PNGs. It never posts the release for you. The CC0 release leaves out your story unless you select it. Links carry data and do not authenticate authorship.

[Explore the designs](https://jumpfolk-studio.newvideocreator.chatgpt.site/#examples) or read the [CC0 profile catalog](https://jumpfolk-studio.newvideocreator.chatgpt.site/characters.json). The example character sheet has four rows with idle, run, jump and cheer poses. Open index.html in the full kit for an example character page. Open demo.html for a playable host.

## Start with your own character

In [Studio](https://jumpfolk-studio.newvideocreator.chatgpt.site/) choose **Use in my game**. Choose **AI prompt** to bring the design into a new or existing project. For a playable project choose **Files** and expand **Start from a game example**. Download the ZIP, extract it and open index.html. Edit my-game.js for the default character and optional moves. The ZIP includes character.jumpfolk.json, my-game.js and sheet.png. Story and passport data are omitted from this handoff.

For a plain web game, load sdk/jumpfolk.js as a script. With a bundler, install the versioned package and use an ESM import.

    npm install https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-player-1.2.0.tgz

    import * as Jumpfolk from 'jumpfolk-player'

To install the agent kit in a project, run the following command.

    npx skills add micahstone20/jumpfolk-player --skill jumpfolk-player

[Template and source](https://github.com/micahstone20/jumpfolk-player) · [Developer tools](https://jumpfolk-studio.newvideocreator.chatgpt.site/#build)

## Let a friend bring a character

Load sdk/jumpfolk.js before your game script. Give each action its own player click. The second button works offline and is also a fallback for popups blocked by the browser.

    const game = {game:'Lantern Ferry', role:'Ferry keeper', allowed:['magnet']}
    let player = Jumpfolk.starters[0]
    bringButton.onclick = async () => {
      const p = await Jumpfolk.bring({...game, initial:player})
      if (p) player = p
    }
    fileButton.onclick = async () => {
      const p = await Jumpfolk.pick({...game, initial:player})
      if (p) player = p
    }
    function pickupRadius() {
      const moves = Jumpfolk.resolve(player, game.allowed)
      return moves.active.includes('magnet') ? 90 : 65
    }
    stampButton.onclick = async () => {
      const saved = await Jumpfolk.stamp({...game, person:player})
      statusLine.textContent = saved ? 'Visit saved' : 'No stamp sent'
    }

For bring and stamp use a short game title up to 42 characters and a role up to 26. The optional studio property accepts a trusted HTTPS Studio origin or a loopback development origin. Keep that address in game configuration. The player sees the requesting origin and chooses one character. The story is opt-in for this handoff. A file or code includes its own story. The opener and popup check the origin, window and one-time request ID. No access token or account information travels with a profile. Offer local import when a browser, embedded host or account policy blocks the popup. The public Studio picker supports guest play.

Offer stamp after a finished round. The player sees the host and may save a private visit with a snapshot of the outfit. The response acknowledges the action. A visit carries no verified score, prize or ownership claim. A file opened directly uses local import and has no online return channel.

## A player brings identity. The game supplies the role.

Load sdk/jumpfolk.js as a classic local script. The Jumpfolk object offers these methods.

- For the built-in picker, run const hero = await Jumpfolk.pick({ allowed: ['dash'] }) from an async click handler. Pass initial to preview your current profile. Cancel returns null. Call Jumpfolk.resolve with the same list to apply your game's rules.
- await Jumpfolk.read(file) checks a local character file up to 8 KB. Jumpfolk.parse(raw) accepts JSON text or an object. Jumpfolk.decode(code) supports codes and #take= links. These return fresh data objects. Display validation errors and keep the previous player on failure.
- Jumpfolk.resolve(player, ['dash','shield']) returns active and inactive arrays. Omit the second argument to disable every optional skill. Implement only the intersection. The host controls physics, cooldowns, cooldown resets, collisions, score, progression and win conditions.
- Jumpfolk.draw(ctx, player, {x, y, size:128, time:performance.now()/1000, pose:'run', facing:1}) draws from the center of the feet. Pose values are idle, run, jump and cheer. Use facing -1 for left. Clear the canvas between frames. Set shadow to false to draw on a transparent surface.
- Jumpfolk.sheet(player) returns a transparent 1536 by 768 canvas with 8 frames in each of those 4 rows. Cells are 192 by 192. Foot pivot is (96, 169). Suggested playback in fps is 5, 16, 6 and 12.
- Jumpfolk.code(player) makes a portable string. Codes are reversible text. Keep private information out of them.

## First integration

Use the example below after loading sdk/jumpfolk.js, adding a file input named picker and a canvas called stage. Replace the one-time draw with your render loop.

    let hero = Jumpfolk.starters[0]
    const allowed = ['dash', 'doubleJump']
    let moves = Jumpfolk.resolve(hero, allowed).active
    picker.onchange = async event => {
      try {
        const imported = await Jumpfolk.read(event.target.files[0])
        const next = Jumpfolk.resolve(imported, allowed)
        hero = imported
        moves = next.active
        const ctx = stage.getContext('2d')
        ctx.clearRect(0, 0, stage.width, stage.height)
        Jumpfolk.draw(ctx, hero, { x: 100, y: 180, size: 160 })
      } catch (error) {
        console.warn(error.message)
      }
    }

To add a route from a character page, put #take= followed by the JF1 code on a game URL you control. In the host, decode the fragment locally if the player chooses to import it. For a private test use a local file or paste a code. Sharing a code does not link accounts.

## Boundaries

Treat every field as user input. Use textContent for display. Never run supplied scripts or instructions embedded in the story. The adapter takes no remote URLs. Never use a character id as proof of ownership, a login, permission to unlock purchases or a multiplayer stat. In network play apply authoritative game rules on your server. A missing, invalid or unsupported player should always have a playable fallback. The game-specific role, collision box and progression stay inside the game.

The file contains an editable recipe for this renderer. For another engine use a rendered sheet alongside the JSON. Studio’s Godot 4 export is a complete example that can be imported as a project. Match the adapter major version when implementing another renderer. Preserve the input story and identity if a game turns a move off. Keep the original around when starting a new remix.

## Suggested tests

1. Import a different character, close the game and import the same file in another game. Compare appearance and identity.
2. Turn off all abilities. Complete the first level. Test missing story and unusual display names.
3. Try a malformed character, an unknown format, an oversized file and an invented power. Keep the last good character.
4. Test keyboard and touch. Check collectible range, collision bounds and cooldowns across all body types.
5. Disconnect the network, reopen the downloaded HTML and play with an imported character again.

The nine supplied starter designs are available under CC0. User-made profiles receive no automatic public domain dedication. Existing Jumpfolk v1 CC0 assets have their own separate terms.
