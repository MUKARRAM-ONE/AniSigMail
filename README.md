<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-dark-animated.svg">
    <img src="docs/logo/logo-light-animated.svg" alt="AniSigMail" width="420">
  </picture>
</h1>

Make an email signature that moves. Add your details, choose how each line opens, then copy it into your email app.

![A short tour: changing the name, choosing the typing animation and the banner layout, then copying the signature](docs/media/overview.gif)

[Watch the video](docs/media/overview.webm)

![The home page: type your name and a real signature redraws with it](docs/media/home.png)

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
- **Host it yourself** with one Docker command, or as plain files on any web host.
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

Open http://localhost:3000. The website has pages for animations, layouts, Make it HD, AI agents and help. The editor is at http://localhost:3000/create.

## Host it yourself

AniSigMail needs no database, accounts or settings. Signatures are made in each visitor's browser, so your server only sends files.

### With Docker

You need [Docker](https://docs.docker.com/get-started/get-docker/) with Compose.

```bash
git clone https://github.com/MUKARRAM-ONE/AniSigMail.git
cd AniSigMail
docker compose up -d
```

Open http://localhost:3000. The first start builds the site, which can take a few minutes.

| To do this | Run |
|---|---|
| Use another port | `PORT=8080 docker compose up -d`, or put `PORT=8080` in a file named `.env` |
| Update | `git pull`, then `docker compose up -d --build` |
| Stop | `docker compose down` |

Without Compose or a copy of the code:

```bash
docker build -t anisigmail https://github.com/MUKARRAM-ONE/AniSigMail.git#main
docker run -d --name anisigmail -p 3000:8080 --restart unless-stopped anisigmail
```

### On any web host

Build the site as plain files, then upload everything inside the `out` folder. It needs [Bun](https://bun.sh) and Node 20.9 or newer on the computer that builds it.

```bash
bun install
bun run export
```

On hosts that build from GitHub, set the build command to `bun run export` and the output folder to `out`. The site must be at the top of its address, such as `signatures.example.com`, and not in a folder like `example.com/signatures`.

### Your own domain

Use `https`, because browsers limit copying on plain `http` addresses other than `localhost`. For Docker, a web server such as [Caddy](https://caddyserver.com) gets the certificate for you. This is its whole `Caddyfile`:

```
signatures.example.com {
	reverse_proxy localhost:3000
}
```

## AI agent skill

The `animated-signature` skill lets your AI agent make the signature for you. There is nothing to clone or copy, and it sets itself up the first time it runs.

### Ask your agent

Paste this into your agent:

```text
Install the skill with: npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -y
Then use it to make my animated email signature.
```

### Or install it yourself

Choose your agent and run its command in a terminal.

#### Claude

| Agent | Install command | Installed in |
|---|---|---|
| **Claude Code** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a claude-code` | `~/.claude/skills` |

#### OpenAI

| Agent | Install command | Installed in |
|---|---|---|
| **Codex** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a codex` | `~/.agents/skills` |

#### Google

| Agent | Install command | Installed in |
|---|---|---|
| **Antigravity** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a antigravity` | `~/.gemini/config/skills` |
| **Antigravity CLI (`agy`)** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a antigravity-cli` | `~/.agents/skills` |
| **Gemini CLI** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a gemini-cli` | `~/.agents/skills` |

#### Editors and other agents

| Agent | Install command | Installed in |
|---|---|---|
| **Cursor** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a cursor` | `~/.agents/skills` |
| **GitHub Copilot** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a github-copilot` | `~/.agents/skills` |
| **OpenCode** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a opencode` | `~/.agents/skills` |
| **Any other agent** | `npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g` | Asks you to choose |

The open-source [skills](https://github.com/vercel-labs/skills) installer supports more than 70 agents, including Windsurf, Cline, Roo Code and Kiro. See its [full list](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). It needs Node 22.20 or newer.

Leave out `-g` to install the skill only in the current project.

### Use it

Start a new chat and ask:

> Make me an animated email signature.

### Update or remove it

```bash
npx skills update animated-signature -g
npx skills remove animated-signature -g
```

### Why it does not make things up

The agent never writes the signature itself. It runs the bundled generator, which:

- reports every detail it used and every one left out, so the agent can check them against what you said;
- warns about details that look like placeholders;
- rejects unknown fields and invalid links.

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
SITE_URL=http://localhost:3000 bun run test:e2e   # the same tests on a site that is running, such as Docker
bun run skill:build # repack the skill after changing the engine
bun run site:build  # redraw the home page signatures after changing the engine
```

The web app, the command line and the skill share one engine in `lib/engine`.

## License

[MIT](LICENSE). The bundled IBM Plex fonts use the [SIL Open Font License](public/fonts/LICENSE.txt). The Real-ESRGAN model uses the [BSD 3-Clause License](public/models/LICENSE.txt).
