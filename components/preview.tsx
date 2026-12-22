"use client";

import { useRef, useState } from "react";

const MIN_HEIGHT = 120;

/** Shows the exact copied HTML in its own document, so the page's styles cannot change it. */
export function Preview({ html }: { html: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(MIN_HEIGHT);
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Signature</title><base target="_blank"></head><body style="margin:0;">${html}</body></html>`;
  return (
    <iframe
      ref={frame}
      title="Signature preview"
      sandbox="allow-same-origin allow-popups"
      srcDoc={page}
      onLoad={() => setHeight(Math.max(MIN_HEIGHT, frame.current?.contentDocument?.documentElement.scrollHeight ?? 0))}
      style={{ height }}
      className="block w-full"
    />
  );
}
