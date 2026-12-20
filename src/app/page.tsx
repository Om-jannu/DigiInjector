import Image from "next/image";
import BrowserGate from "@/components/BrowserGate";
import Builder from "@/components/Builder";
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col font-sans">
      <header className="relative border-b border-line bg-panel">
        <div className="mx-auto flex h-14 w-full max-w-[1080px] items-center justify-between px-4 sm:px-8">
          <h1>
            <Image
              src="/brand/logo-lockup.svg"
              alt="Digi Injector"
              width={240}
              height={32}
              priority
              className="h-6 w-auto sm:h-7"
            />
          </h1>
          <span className="data hidden text-dim sm:block">Digispark / ATtiny85</span>
        </div>
        <div className="ruler-edge pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true" />
      </header>
      <main className="mx-auto w-full max-w-[1080px] flex-grow px-4 py-8 sm:px-8">
        <BrowserGate>
          <Builder />
        </BrowserGate>
      </main>
      <footer className="border-t border-line px-4 py-4">
        <p className="mx-auto flex max-w-[1080px] items-center justify-center gap-2 text-center text-xs tracking-[0.01em] text-dim">
          <svg aria-hidden="true" className="shrink-0 text-caution" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2L1.5 13.5h13L8 2zM8 6.5v3.5M8 12v.01" />
          </svg>
          <span>Hardware flashing is unverified on real silicon; tested only with mocked WebUSB.</span>
        </p>
      </footer>
    </div>
  );
}
