import type { Signature } from "../engine/schema";

/** Used by apps that only accept plain text. */
export function plainText({ identity, cta, socials }: Signature): string {
  const { name, title, company, email, phone, website, address } = identity;
  const role = [title, company].filter(Boolean).join(", ");
  const links = socials.map((social) => `${social.network}: ${social.url}`);
  return [name, role, email, phone, website, address, ...links, cta && `${cta.label}: ${cta.url}`].filter(Boolean).join("\n");
}

/** The older copy method, for browsers that block the clipboard API. */
function copySelection(html: string): boolean {
  const holder = document.createElement("div");
  holder.innerHTML = html;
  holder.style.cssText = "position:fixed;left:-9999px;top:0;";
  document.body.append(holder);
  const selection = window.getSelection();
  selection?.selectAllChildren(holder);
  const copied = document.execCommand("copy");
  selection?.removeAllRanges();
  holder.remove();
  return copied;
}

/** Copies formatted text with the GIF inside it, as if it had been selected on a page. */
export async function copySignature(html: string, text: string): Promise<boolean> {
  try {
    const item = new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([text], { type: "text/plain" }),
    });
    await navigator.clipboard.write([item]);
    return true;
  } catch {
    return copySelection(html);
  }
}
