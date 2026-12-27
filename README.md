# Jumpfolk Player · Open character kit

[![Jumpfolk Studio character design study](social.jpg)](https://jumpfolk-studio.newvideocreator.chatgpt.site/)

[Design a character](https://jumpfolk-studio.newvideocreator.chatgpt.site/) · [Share source](https://jumpfolk-studio.newvideocreator.chatgpt.site/#source) · [Use in my game](https://jumpfolk-studio.newvideocreator.chatgpt.site/#mine) · [Developer kit](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-maker-kit.zip) · [Agent skill](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-player.zip)

Create an animated 2D character and take the editable design with you. Keep a private source copy, release a character under CC0, or give your coding agent a prompt with your exact design already inside. No account is needed.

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

## For coding agents

Run this command in your project and choose your agent.

```sh
npx skills add micahstone20/jumpfolk-player --skill jumpfolk-player
```

Alternatively, unpack the [skill ZIP](https://jumpfolk-studio.newvideocreator.chatgpt.site/sdk/jumpfolk-player.zip) into a supported skills folder. The adapter, schema, instructions and a runnable example are included.

> Use $jumpfolk-player to let visitors bring their characters to my game. Keep my controls, collision shape and difficulty. Try a starter, an imported character, no powers, cancel and offline fallback.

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
