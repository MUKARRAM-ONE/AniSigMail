# Data Model

## Signature (`signature.json`)
- `version`: always `1`
- `identity`: `name` (required), `title`, `company`, `email`, `phone`, `website`, `address`
- `cta`: optional `label` and `url`
- `socials`: up to 8 of `network` and `url`
- `images`: optional `photo` and `logo`, each an image data URL, public link, or local path (command line only)
- `extras`: up to 6 of `text` and `place` (`role`, `contact`, `end`)
- `design`: `template`, `motion` (`signature`, `picture`), `entrance` (`slide`, `right`, `rise`, `drop`, `wipe`, `zoom`, `type`), `animation`, `shape`, `accent`, `text`, `background`, `font`, `speed`, `loop`
- `hostedGifUrl`: optional public link to the exported GIF

**Rules**
- At least one of email, phone or website is required.
- Links are `http` or `https`; a missing scheme becomes `https`. Links with embedded credentials are rejected. `website` is kept as typed for display.
- `hostedGifUrl` must open publicly as a GIF, or nothing is exported.
- The picture is the photo, else the logo, else initials. With both, the logo becomes a corner badge.
- Colors are `#rrggbb`. Text and link colors are adjusted to at least 4.5:1 against the background, with a warning.
- Unknown fields are rejected, so typing mistakes are reported.

## Template
`id`, `label`, and a function producing email HTML from a signature.

## Animation
`id`, `label`, and a function giving the drawing state at time 0 to 1. Time 0 and time 1 are the finished look.

## Client Profile
`id`, `label`, `maxHtmlChars`, `animation` (`expected`, `varies`), `verified`, `steps`.

## Export
`html`, `gif`, `warnings`.

**Flow**: input → validated signature → images loaded → GIF → HTML → client checks → files.
