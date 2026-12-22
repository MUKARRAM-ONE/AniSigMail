import Link from "next/link";
import { PAGES, REPOSITORY } from "@/lib/web/site";

const CREDITS = [
  [REPOSITORY, "GitHub"],
  [`${REPOSITORY}/blob/main/LICENSE`, "MIT license"],
  ["https://github.com/xinntao/Real-ESRGAN", "HD by Real-ESRGAN"],
  ["https://github.com/thekevinscott/UpscalerJS", "Flower photo from UpscalerJS"],
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-stage text-white">
      <div className="wrap pt-24 pb-20 lg:pt-32">
        <h2 className="display max-w-[12ch]">Give your name a better ending.</h2>
        <Link href="/create" className="button-main button-large mt-10 inline-flex">
          Make my signature
        </Link>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-x-12 gap-y-6 border-t border-white/20 py-8 text-mist">
        <nav aria-label="Pages">
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {PAGES.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="nav-link">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          {CREDITS.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="nav-link">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
