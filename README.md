# Jumpfolk · Animated characters for coding agents

[![Jumpfolk Studio character design study](social.jpg)](https://jumpfolk-studio.newvideocreator.chatgpt.site/)

Turn the placeholder in your 2D game into a playable character. Keep your controls and physics. Choose from nine CC0 designs, draw your own in Studio or let players bring theirs.

**[Try Phaser 3](https://jumpfolk-studio.newvideocreator.chatgpt.site/examples/phaser3.html) · [Try Phaser 4](https://jumpfolk-studio.newvideocreator.chatgpt.site/examples/phaser.html)** · [Design a character](https://jumpfolk-studio.newvideocreator.chatgpt.site/) · [Copy a prompt](https://jumpfolk-studio.newvideocreator.chatgpt.site/#build)

## Ask your coding agent

> Replace the placeholder in my game with Wick. Keep the controls and collisions. Add a character picker and test two different heroes. Use https://jumpfolk-studio.newvideocreator.chatgpt.site/SKILL.md

For repeat use, run this in the project and select your agent.

```sh
npx skills add micahstone20/jumpfolk-player --skill jumpfolk-player
```

[Install options](https://jumpfolk-studio.newvideocreator.chatgpt.site/#install) · [Skill ZIP](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-player.zip) · [Plugin ZIP](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-plugin.zip) · [Developer kit](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-maker-kit.zip)

<details><summary>Native Codex and Claude Code plugins</summary>

Pick one installation method. Both plugins use this repository as the marketplace.

**Codex**

```sh
codex plugin marketplace add micahstone20/jumpfolk-player
codex plugin add jumpfolk@jumpfolk-tools
```

**Claude Code**

```sh
claude plugin marketplace add micahstone20/jumpfolk-player
claude plugin install jumpfolk@jumpfolk-tools --scope local
```

Start a fresh session and ask the agent to turn a placeholder into an animated player. The plugin bundles the skill, local renderer and example project. It does not need an API key, account or external model service of its own.

</details>

## Start from an empty project

```sh
npx https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/create-jumpfolk-1.0.0.tgz my-player --starter Wick
```

Open `my-player/index.html` to play a short demo or `my-player/picker.html` to try the character picker. Works offline after download. For your own profile, replace `--starter Wick` with `--file path/to/hero.jumpfolk.json`.

The [generator](skills/jumpfolk-player/scripts/create.mjs) only writes a new directory and omits the character story. It uses Node built-ins. The hosted tarball is self-contained. See [package locations and checksums](agent.json).

## Add a Phaser sprite

Load your existing Phaser 3.90 or 4.3 build, [the browser adapter](sdk/jumpfolk.js) and [the sprite helper](sdk/phaser.js). In an active scene use the following code.

```js
const hero = Jumpfolk.starters.find(p => p.name === 'Wick')
const art = await JumpfolkPhaser.create(scene, hero, {x: 220, y: 310, size: 166})
art.play('jumpfolk-run', true)
```

The origin is at the feet. Update position and pose from your existing player body. [Working example](examples/phaser.html) · [Integration details](sdk/INTEGRATE.md)

## Let players bring a character

Paste these two tags into a web page. There is no install or account step.

```html
<script src="https://jumpfolk-studio.newvideocreator.chatgpt.site/embed.js" defer></script>
<jumpfolk-player picker></jumpfolk-player>
```

[Try the picker](https://jumpfolk-studio.newvideocreator.chatgpt.site/#build) to change the allowed skills, copy an AI prompt or download a working example. To use a single design instead, [open My character](https://jumpfolk-studio.newvideocreator.chatgpt.site/#mine) and choose **HTML**. Both previews use this same element.

For offline use, point the script at a local copy of `embed.js`. See [the working example](examples/picker.html) or [the guide](sdk/INTEGRATE.md) to connect `characterchange` to your game loop.

## Remix Pico

[![Pico changes colors, tries four poses and appears in an example project](examples/Pico.gif)](https://jumpfolk-studio.newvideocreator.chatgpt.site/#cc0=JF1.eyJmb3JtYXQiOiJqdW1wZm9say8xIiwiaWQiOiJwaWNvLWRlc2lnbi1kZW1vIiwicmV2aXNpb24iOjEsIm5hbWUiOiJQaWNvIiwic3RvcnkiOiIiLCJsb29rIjp7ImJvZHkiOiJBeG9sb3RsIiwiY29sb3IiOiIjNjdkZmQxIiwiYWNjZW50IjoiI2ZmNjk1YSIsImZhY2UiOiJCcmlnaHQiLCJoYXQiOiJDYXAiLCJvdXRmaXQiOiJTY2FyZiJ9LCJza2lsbHMiOlsiZG91YmxlSnVtcCJdfQ)

[Open this exact design in Studio](https://jumpfolk-studio.newvideocreator.chatgpt.site/#cc0=JF1.eyJmb3JtYXQiOiJqdW1wZm9say8xIiwiaWQiOiJwaWNvLWRlc2lnbi1kZW1vIiwicmV2aXNpb24iOjEsIm5hbWUiOiJQaWNvIiwic3RvcnkiOiIiLCJsb29rIjp7ImJvZHkiOiJBeG9sb3RsIiwiY29sb3IiOiIjNjdkZmQxIiwiYWNjZW50IjoiI2ZmNjk1YSIsImZhY2UiOiJCcmlnaHQiLCJoYXQiOiJDYXAiLCJvdXRmaXQiOiJTY2FyZiJ9LCJza2lsbHMiOlsiZG91YmxlSnVtcCJdfQ) or [download its editable file](examples/Pico.jumpfolk.json). This CC0 example is a remix of the axolotl body. Change one thing about Pico and make a new character.

## For character designers

1. Open [Studio](https://jumpfolk-studio.newvideocreator.chatgpt.site/), give your character a name and choose a body, expression, colors and gear. Write a story if you like.
2. Use **Export** for a transparent portrait, a reference sheet, animated sprites, editable JSON or the full source.
3. To open up your work, choose **Share source**, confirm that you have the rights, and explicitly create a CC0 release. Story sharing is optional. The release includes a remix link and a ZIP. Open its index.html for a standalone character page. Host the unzipped files on your own static site when you want to publish. Each link is a snapshot. It does not authenticate the sender.
4. To use your design in a project, choose **Use in my game**. Paste the generated prompt into your coding tool, download your personalized project or export for Godot.

## For developers

Use [this template](https://github.com/micahstone20/jumpfolk-player/generate), copy [sdk/jumpfolk.js](sdk/jumpfolk.js) locally or install the ESM package.

```sh
npm install https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-player-1.2.0.tgz
```

```js
import * as J from 'jumpfolk-player'
const allowed = ['magnet']
let hero = J.starters[6]

const bringButton = document.createElement('button')
const fileButton = document.createElement('button')
bringButton.textContent = 'Open Studio'
fileButton.textContent = 'Load character'
document.body.append(bringButton, fileButton)
bringButton.onclick = async () => {
  hero = await J.bring({ game: 'My game', role: 'Courier', initial: hero, allowed }) ?? hero
}
fileButton.onclick = async () => {
  hero = await J.pick({ initial: hero, allowed }) ?? hero
}

function render(ctx, seconds) {
  J.draw(ctx, hero, { x: 140, y: 208, size: 145, pose: 'idle', time: seconds })
  return J.resolve(hero, allowed).active
}
```

The game implements the moves. Keep a route with no skills. Treat imported names, stories, IDs and fields as untrusted data. They are never proof of identity or permission. Offer the picker from a click and keep the previous hero if canceled. The local picker works without a network. Read [the integration guide](sdk/INTEGRATE.md) for code validation, permissions and optional stamp returns.

## Explore the files

| File | Purpose |
| --- | --- |
| index.html | Open Wick’s animated character page locally |
| design.js | Default example character for the page |
| characters/ | Nine CC0 character files and transparent sprite sheets |
| demo.html | One use of a character in a browser game |
| my-game.js | The demo’s default player and allowed moves |
| examples/ferry.html | A second host using the optional Studio picker |
| godot/project.godot | Import a playable Godot 4.5 example |
| skills/jumpfolk-player/ | Portable agent skill, local example and references |
| test.mjs | Run `node test.mjs` with Node 22.13+ to check profiles, rules and demos |

The [developer ZIP](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-maker-kit.zip) adds offline Studio and four self-contained examples. [Examples](https://jumpfolk-studio.newvideocreator.chatgpt.site/#examples) show the same design in motion under different rules. [Manifest](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/manifest.json) · [Agent guide](llms.txt) · [Schema](sdk/character.schema.json) · [Earlier CC0 models](https://github.com/micahstone20/jumpfolk)

## Show us what you made

If you built an original project using someone else’s character, [share the public project link](https://jumpfolk-studio.newvideocreator.chatgpt.site/#report). This is optional. The player does not report usage.

## Terms

Original Jumpfolk kit materials and the nine supplied character designs are [CC0 1.0](LICENSE). Use, change, distribute or sell them. Credit is welcome and optional. Player-made contributions require their own permission. Third-party software and fonts retain their licenses. See [scope and notices](JUMPFOLK-LICENSE.txt).
