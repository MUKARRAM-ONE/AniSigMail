/** Writes the launch email with a real animated signature. Run: bun docs/email/build.ts */
import { join } from "node:path";
import { renderGif } from "../../lib/engine/gif";
import { buildSignatureHtml } from "../../lib/engine/html";
import { parseSignature } from "../../lib/engine/schema";
import { nodePlatform } from "../../lib/platform/node";

const REPOSITORY = "https://github.com/MUKARRAM-ONE/AniSigMail";
const parsed = parseSignature({
  version: 1,
  identity: { name: "MUKARRAM-ONE", title: "Creator", company: "AniSigMail", website: REPOSITORY },
  socials: [{ network: "GitHub", url: "https://github.com/MUKARRAM-ONE" }],
  design: { template: "divider", entrance: "slide", animation: "ring", accent: "#2b3fd0" },
});
if (!parsed.success) throw new Error(JSON.stringify(parsed.fields));

const gif = await renderGif(parsed.data, nodePlatform());
const { html } = buildSignatureHtml(parsed.data, { gifSrc: "signature.gif", gifSize: gif });
const text = 'style="margin:0 0 16px;"';
const page = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Your email signature can move now</title></head>
<body style="margin:0;padding:24px;background:#ffffff;">
<div style="max-width:600px;font:16px/1.55 Arial,Helvetica,sans-serif;color:#141b34;">
<p ${text}>Hello,</p>
<p ${text}>I built AniSigMail, a free tool for making an animated email signature. You add your details, choose how each line opens, and copy the result into your email app.</p>
<p ${text}>There are six layouts, seven ways for the lines to open and six picture animations. Your details and photos stay on your own device, and the signature contains no tracking.</p>
<p ${text}>The code is open source under the MIT license: <a href="${REPOSITORY}" style="color:#2b3fd0;">${REPOSITORY.replace("https://", "")}</a></p>
<p ${text}>If you try it, reply and tell me which email app you used and whether the signature moved. That is the feedback I need most.</p>
<p ${text}>Best regards,</p>
${html}
</div>
</body>
</html>
`;
await Promise.all([Bun.write(join(import.meta.dir, "launch-email.html"), page), Bun.write(join(import.meta.dir, "signature.gif"), gif.bytes)]);
