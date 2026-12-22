<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-dark-animated.svg">
    <img src="docs/logo/logo-light-animated.svg" alt="AniSigMail" width="420">
  </picture>
</h1>

Make an email signature that moves. Add your details, choose how each line opens, then copy it into your email app.

![A short tour: changing the name, choosing the typing animation and the banner layout, then copying the signature](docs/media/overview.gif)

[Watch the video](docs/media/overview.webm)

## What it does

- **The whole signature animates.** Lines close and open one after another, then the picture plays its own animation. You can also animate only the picture.
- **Seven ways for lines to open:** from left, from right, rise up, drop down, wipe, zoom and typing.
- **Six picture animations:** ring draw, orbit, shine, ripple, coin flip and blinds.
- **Six layouts,** with your own colors, lettering, photo and logo.
- **Your own text.** Add pronouns, office hours, a slogan or a legal note, and choose which section it appears in.
- **Real links.** Email, phone, website, social links and a button sit below the picture as clickable text.
- **Private.** Your details and uploads stay on your device. Signatures contain no tracking.

![The editor, with animation choices on the left and a live preview on the right](docs/media/editor.png)

![The six layouts: card, divider, mirror, stacked, banner and compact](docs/media/layouts.png)

## In a real email

![A launch email that ends with an AniSigMail signature](docs/media/email.png)

This email is ready to adapt: [docs/email/launch-email.html](docs/email/launch-email.html).

## Run it

You need [Bun](https://bun.sh).

```bash
git clone https://github.com/MUKARRAM-ONE/AniSigMail.git
cd AniSigMail
bun install
bun run dev
```

Open http://localhost:3000.

## Use it from an AI agent

`skills/animated-signature` is a skill for Claude Code and other agents that read `SKILL.md` files. The agent collects your details and runs the bundled generator, so it never writes the signature itself. The generator:

- reports every detail it used and every one left out, so the agent can check them against what you said;
- warns about details that look like placeholders;
- rejects unknown fields and invalid links.

To install it for Claude Code, copy the folder and install its one dependency (Node 20.6 or newer):

```bash
mkdir -p ~/.claude/skills
cp -r skills/animated-signature ~/.claude/skills/
npm install --prefix ~/.claude/skills/animated-signature
```

Then ask: "Make me an animated email signature."

## Use it from the command line

```bash
bun run generate examples/signature.json --out signature-output
bun run generate --options
```

Open `signature-output/copy.html` and press **Copy signature**.

## Email app support

| App | Status |
|---|---|
| Gmail | Pasting into the signature box keeps the animation and links. Saving is untested, and Gmail may refuse because the picture is large. If so, add the downloaded GIF with Gmail's image button. |
| Outlook | Not tested yet |
| Apple Mail | Not tested yet |

Some email apps show only the first frame of a GIF, so the first frame is always the complete signature. A signature cannot detect an email being opened or closed: the animation starts when the picture loads, then repeats.

## Develop

```bash
bun run test        # engine, generator and skill
bun run build && bun run test:e2e   # browser tests, using installed Chrome
bun run skill:build # repack the skill after changing the engine
```

The web app, the command line and the skill share one engine in `lib/engine`.

## License

[MIT](LICENSE). The bundled IBM Plex fonts use the [SIL Open Font License](public/fonts/LICENSE.txt).
