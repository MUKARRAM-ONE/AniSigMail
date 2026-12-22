import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/hero";
import { Agents, Closing, Layouts, Motion, Questions, REPOSITORY, Sharpen, Steps } from "@/components/home/sections";

const SECTIONS = [
  ["#animations", "Animations"],
  ["#layouts", "Layouts"],
  ["#hd", "Make it HD"],
  ["#agents", "AI agents"],
] as const;

function Header() {
  return (
    <header className="bg-stage text-white">
      <div className="wrap flex items-center justify-between gap-4 py-5">
        <Image src="/logo-dark.svg" alt="anisigmail" width={983} height={161} className="h-6 w-auto sm:h-8" unoptimized loading="eager" />
        <nav aria-label="Main" className="flex items-center gap-7">
          {SECTIONS.map(([href, label]) => (
            <a key={href} href={href} className="nav-link max-lg:hidden">
              {label}
            </a>
          ))}
          <a href={REPOSITORY} className="nav-link max-sm:hidden">
            GitHub
          </a>
          <Link href="/create" className="button-stage inline-flex items-center whitespace-nowrap max-sm:px-3">
            Open the editor
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-stage text-mist">
      <div className="wrap flex flex-wrap justify-between gap-x-10 gap-y-4 border-t border-white/20 py-8">
        <p>AniSigMail is open source under the MIT license.</p>
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          <li>
            <a href={REPOSITORY} className="nav-link">
              GitHub
            </a>
          </li>
          <li>
            <a href="https://github.com/xinntao/Real-ESRGAN" className="nav-link">
              HD by Real-ESRGAN
            </a>
          </li>
          <li>
            <a href="https://github.com/thekevinscott/UpscalerJS" className="nav-link">
              Flower photo from UpscalerJS
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Motion />
        <Layouts />
        <Sharpen />
        <Steps />
        <Agents />
        <Questions />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
