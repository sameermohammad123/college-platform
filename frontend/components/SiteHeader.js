"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";

const links = [
  ["About", "/about"], ["Departments", "/departments"],
  ["Admissions", "/admissions"], ["Campus Life", "/campus-life"],
  ["News & Events", "/#events"]
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return <header className="site-header sticky top-0 z-[1000] w-full">
    <div className="container-wide flex h-[76px] items-center justify-between">
      <Link href="/" className="flex items-center gap-3 text-[#14231F]">
        <span className="grid h-10 w-10 place-items-center border border-[#14231F]/50 text-sm font-bold tracking-tight">J</span>
        <span><strong className="block text-sm tracking-[.18em]">JITS</strong><small className="block text-[9px] tracking-[.16em] text-[#53645c]">JAYAMUKHI INSTITUTE</small></span>
      </Link>
      <nav className="hidden items-center gap-7 md:flex">
        {links.map(([label, href]) => {
          const active = href === "/campus-life" ? pathname === "/campus-life" : href.startsWith("/") && href !== "/#events" && pathname === href;
          return <Link className={`nav-link ${active ? "nav-link-active" : ""}`} key={label} href={href}>{label}</Link>;
        })}
        <Link href="/admin/login" className="nav-link">Admin</Link>
        <Link href="/admissions" className="inline-flex items-center gap-2 bg-[#FBD037] px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#14231F] transition-transform hover:-translate-y-0.5">Apply now <ArrowUpRight size={14}/></Link>
      </nav>
      <button className="grid h-10 w-10 place-items-center text-[#14231F] md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
    </div>
    {open && <nav className="border-t border-[#14231F]/10 bg-white px-6 py-4 shadow-xl md:hidden">{links.map(([label, href]) => <Link onClick={() => setOpen(false)} className={`block border-b border-[#14231F]/10 py-4 text-sm ${pathname === href ? "font-bold text-[#8a6a20]" : "text-[#14231F]"}`} key={label} href={href}>{label}</Link>)}<Link onClick={() => setOpen(false)} className="block py-4 text-sm text-[#14231F]" href="/admin/login">Admin login</Link></nav>}
  </header>;
}
