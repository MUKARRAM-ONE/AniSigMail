<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-dark-animated.svg">
    <img src="docs/logo/logo-light-animated.svg" alt="AniSigMail" width="420">
  </picture>
</h1>

Make an email signature that moves. Add your details, choose how each line opens, then copy it into your email app.

![A short tour: changing the name, choosing the typing animation and the banner layout, then copying the signature](docs/media/overview.gif)

[Watch the video](docs/media/overview.webm)

## Features

**Animation**

- **Whole signature or picture only.** In a whole signature, lines close and open one after another, then the picture plays its own animation.
- **Seven ways for lines to open:** from left, from right, rise up, drop down, wipe, zoom and typing.
- **Six picture animations:** ring draw, orbit, shine, ripple, coin flip and blinds.
- **Three speeds,** and a choice to play once or keep repeating.

**Design**

- **Six layouts:** card, divider, mirror, stacked, banner and compact.
- **Your colors** for accent, text and background. Hard-to-read combinations are corrected.
- **Three lettering styles:** clean, classic and typewriter.
- **Photo and logo together,** in a circle or a rounded square. Without a photo, your initials are used.

**Pictures**

- **Make it HD.** One click cleans up a small, blurry or noisy photo or logo with [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN), on your own device. You can go back to the original.
- **Upload, drop in or paste a link,** including public Google Drive links.

**Your details**

- **Only a name and one way to reach you are required.** Title, company, address, links, button and extra text are all optional.
- **Your own text.** Add up to six lines, such as pronouns, office hours, a slogan or a legal note, and choose where each one goes.
- **Real links.** Email, phone, website and up to eight other links stay clickable. The website shows as a short 🌐 link, with its address on hover.
- **A button you can turn on or off,** such as "Book a call".

**Using it**

- **Live preview** in a sample email.
- **Copy and paste** into your email app, with steps for each one, or download the GIF.
- **Save your settings** to a file and open them later.
- **An AI agent skill and a command line tool** that use the same engine as the website.
- **Private.** Your details and pictures stay on your device. Signatures contain no tracking.

![A noisy flower photo and a blurry logo, before and after Make it HD](docs/media/hd.png)

Make it HD redraws fine detail, so check faces and small text afterwards. The first use downloads about 9 MB. The sample flower photo comes from [UpscalerJS](https://github.com/thekevinscott/UpscalerJS).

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

The skill makes every layout and animation. Make it HD is only in the web app.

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

[MIT](LICENSE). The bundled IBM Plex fonts use the [SIL Open Font License](public/fonts/LICENSE.txt). The Real-ESRGAN model uses the [BSD 3-Clause License](public/models/LICENSE.txt).
