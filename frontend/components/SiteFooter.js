import Link from "next/link";
export default function SiteFooter() {
  return <footer className="bg-[#122720] text-white">
    <div className="container-wide grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
      <div><div className="eyebrow text-[#C7A66A]">Jayamukhi Institute of Technological Sciences</div><h2 className="mt-5 max-w-md text-4xl leading-tight tracking-tight">Knowledge that moves the world forward.</h2><p className="mt-5 max-w-sm text-sm leading-7 text-white/55">An institution-focused digital experience. Replace this introductory copy with the approved institutional profile.</p></div>
      <div><div className="eyebrow text-[#C7A66A]">Explore</div><div className="mt-5 grid gap-3 text-sm text-white/70"><Link href="/about">About JITS</Link><Link href="/departments">Departments</Link><Link href="/admissions">Admissions</Link><Link href="/campus-life">Campus life</Link></div></div>
      <div><div className="eyebrow text-[#C7A66A]">Connect</div><p className="mt-5 text-sm leading-7 text-white/70">Warangal, Telangana, India<br/>Add official phone and email details here.</p><Link href="/admissions" className="mt-5 inline-block border-b border-[#C7A66A] pb-2 text-sm">Make an enquiry ↗</Link></div>
    </div>
    <div className="container-wide flex flex-col justify-between gap-3 border-t border-white/15 py-6 text-[10px] tracking-wider text-white/45 md:flex-row"><span>© {new Date().getFullYear()} JITS. ALL RIGHTS RESERVED.</span><span>OFFICIAL CONTENT TO BE VERIFIED BY THE INSTITUTION</span></div>
  </footer>;
}
