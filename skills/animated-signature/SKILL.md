---
name: animated-signature
description: Make an animated email signature (GIF plus HTML with real links) from a person's own details. Use when someone asks for an email signature, an animated or moving signature, or a signature for Gmail, Outlook or Apple Mail. Runs a bundled generator, so the result is never hand-written.
license: MIT
compatibility: Needs Node.js 20.6 or newer with npm, and internet access the first time it runs.
---

# Animated email signature

A bundled program draws the signature. Your job is to collect true details, run it, and report what it printed.

## Rules

1. **Never invent a detail.** Use only what the person wrote, or what is in a file they gave you. Do not guess an email from a name, a website from a company, a profile link from a username, or a job title.
2. **Leave out what you do not have.** Every field except the name is optional, as long as there is an email, phone or website. Do not fill gaps with sample text.
3. **Never write the HTML or GIF yourself**, and never edit what the program made. To change something, edit `signature.json` and run it again.
4. **Never name a choice from memory.** Run `--options` if unsure.
5. **Report only what the program printed.** If it failed, say so and show its message. Do not say a signature was made unless it printed `"success": true`.

## Steps

Run commands from any folder. `<skill>` is the folder that holds this file. There is nothing to install: the first run sets itself up, which can take a minute and needs internet access.

1. **Collect details.** You need a name and at least one of email, phone or website. If either is missing, ask for it in one short message and wait. You may mention that job title, company, address, photo, logo, social links and a button are optional. Do not ask about design unless the person cares; the defaults look good.
2. **Write `signature.json`** in the person's folder. Include only fields you were given:

   ```json
   {
     "version": 1,
     "identity": { "name": "", "title": "", "company": "", "email": "", "phone": "", "website": "", "address": "" },
     "cta": { "label": "", "url": "" },
     "socials": [{ "network": "", "url": "" }],
     "extras": [{ "text": "", "place": "contact" }],
     "images": { "photo": "", "logo": "" },
     "design": { "template": "card", "entrance": "slide", "animation": "ring", "accent": "#0f766e" }
   }
   ```

   Remove `cta`, `socials`, `extras` and `images` when unused. `extras` holds any other text the person asks for, such as pronouns, office hours or a legal note. Its `place` is `role` (under the job title), `contact` (with the contact details) or `end` (at the bottom). Image paths are relative to `signature.json`.
3. **Generate:**

   ```bash
   node "<skill>/scripts/generate.mjs" signature.json --out signature-output
   ```

4. **Check.** Compare every entry in `data.used` with what the person told you. If anything differs, or a warning mentions a placeholder, fix `signature.json` and run it again. If a placeholder is really their detail, keep it.
5. **Reply** with the details used, the design, the path to `copy.html`, and any warnings.

## When it fails

`error.fields` names each bad field and says why. Fix it only if the right value is clear from what the person gave you, such as a color name turned into its code. Otherwise ask them.

## Design choices

| Field | Choices |
|---|---|
| `template` | `card`, `divider`, `mirror`, `stacked`, `banner`, `compact` |
| `motion` | `signature` moves every line, `picture` moves only the picture |
| `entrance` | `slide` (from left), `right` (from right), `rise`, `drop`, `wipe`, `zoom`, `type` (typing) |
| `animation` | `ring`, `orbit`, `shine`, `ripple`, `flip`, `reveal`, `none` |
| `shape` | `circle`, `rounded` |
| `font` | `sans`, `serif`, `mono` |
| `speed` | `slow`, `normal`, `fast` |
| `accent`, `text`, `background` | Six-digit colors such as `#0f766e` |
| `loop` | `true` repeats, `false` plays once |

## Installing the signature

Tell the person to open `copy.html` in a browser, press **Copy signature**, and paste it into their email app's signature settings.

Say these limits plainly, and claim nothing beyond them:

- **Gmail** may refuse to save a pasted signature because the picture is large. If it does, paste the text and add `signature.gif` with the signature editor's image button. Neither route has been confirmed by a sent email.
- **Outlook and Apple Mail** have not been tested.
- Some email apps show only the first frame. It is always the complete signature.
- A signature cannot detect an email being opened or closed. The animation starts when the picture loads.
