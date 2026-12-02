"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
const links = [["About","/about"],["Colleges & Academics","/departments"],["Placements","/placements"],["Faculty","/faculty"],["Campus Life","/campus-life"],["News & Notices","/news"],["Student / Faculty Login","/login"]];
export default function SiteHeader(){
 const [open,setOpen]=useState(false); const pathname=usePathname();
 return <header className="site-header sticky top-0 z-[1000] w-full"><div className="container-wide flex h-[76px] items-center justify-between">
 <Link href="/" className="flex items-center gap-3 text-[#14231F]"><span className="grid h-10 w-10 place-items-center border border-[#14231F]/50 text-sm font-bold">J</span><span><strong className="block text-sm tracking-[.18em]">JITS</strong><small className="block text-[9px] tracking-[.16em] text-[#53645c]">JAYAMUKHI INSTITUTE</small></span></Link>
 <nav className="hidden items-center gap-5 lg:flex">{links.map(([label,href])=><Link key={href} href={href} className={`nav-link text-xs ${pathname.startsWith(href)?"nav-link-active font-semibold":""}`}>{label}</Link>)}<Link href="/admin/login" className="nav-link text-xs">Admin</Link><Link href="/admissions" className="inline-flex items-center gap-1 bg-[#C7A66A] px-4 py-2.5 text-[11px] font-bold uppercase text-[#14231F]">Apply now <ArrowUpRight size={14}/></Link></nav>
 <button className="lg:hidden rounded-md p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#987C4E]" onClick={()=>setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open} aria-controls="mobile-site-navigation">{open?<X/>:<Menu/>}</button></div>
 {open&&<nav id="mobile-site-navigation" className="max-h-[85vh] overflow-y-auto border-t bg-white px-6 py-4 shadow-xl lg:hidden">{links.map(([label,href])=><Link key={href} onClick={()=>setOpen(false)} className="block border-b py-3 text-sm" href={href}>{label}</Link>)}<Link onClick={()=>setOpen(false)} className="block py-3 text-sm" href="/admin/login">Admin portal</Link></nav>}</header>
}