import { SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">{SITE.name}</h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">{SITE.description}</p>
        </div>

        <div>
          <h3 className="text-base font-semibold uppercase tracking-[0.12em] text-slate-200">Quick Links</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li><a href="/" className="transition hover:text-white">Home</a></li>
            <li><a href="/about" className="transition hover:text-white">About</a></li>
            <li><a href="/contact" className="transition hover:text-white">Contact</a></li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-semibold uppercase tracking-[0.12em] text-slate-200">Categories</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>PPE &amp; Safety</li>
            <li>Power Tools</li>
            <li>Bearings &amp; Fasteners</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-sm text-slate-400">
        {SITE.copyright}
      </div>
    </footer>
  );
}