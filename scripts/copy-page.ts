/** A page that opens from disk and copies the signature, picture included, with one button. */
export function copyPage(html: string): string {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Copy your signature</title></head>
<body style="margin:32px;font:16px/1.5 system-ui,sans-serif;color:#141b34;background:#ffffff;">
<p><button id="copy" style="font:inherit;font-weight:700;padding:10px 18px;border:0;border-radius:6px;background:#ffd84d;color:#141b34;cursor:pointer;">Copy signature</button>
<span id="status" role="status" style="margin-left:12px;"></span></p>
<div id="signature">
${html}
</div>
<script>
document.getElementById("copy").addEventListener("click", () => {
  const selection = getSelection();
  selection.selectAllChildren(document.getElementById("signature"));
  const copied = document.execCommand("copy");
  if (copied) selection.removeAllRanges();
  document.getElementById("status").textContent = copied
    ? "Copied. Now paste it into your email app's signature settings."
    : "Press Ctrl+C or Command+C to copy the selected signature.";
});
</script>
</body>
</html>
`;
}
