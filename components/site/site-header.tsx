"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { PAGES } from "@/lib/web/site";

export function SiteHeader() {
  const menu = useId();
  // The self-hosted version ends its addresses with a slash.
  const path = usePathname().replace(/(.)\/$/, "$1");
  // Remembering the page the menu was opened on closes it after a visit to another page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  return (
    <header className="bg-stage text-white" onKeyDown={(event) => event.key === "Escape" && setOpenOn(null)}>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-5">
        <Link href="/" aria-label="AniSigMail home">
          <Image src="/logo-dark.svg" alt="" width={983} height={161} className="h-6 w-auto sm:h-8" unoptimized loading="eager" />
        </Link>
        <button type="button" aria-expanded={open} aria-controls={menu} onClick={() => setOpenOn(open ? null : path)} className="button-stage lg:hidden">
          {open ? "Close" : "Menu"}
        </button>
        <nav id={menu} aria-label="Main" className={`site-nav ${open ? "" : "max-lg:hidden"}`}>
          {PAGES.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="nav-link">
              {label}
            </Link>
          ))}
          <Link href="/create" className="button-main button-center">
            Open the editor
          </Link>
        </nav>
      </div>
    </header>
  );
}
