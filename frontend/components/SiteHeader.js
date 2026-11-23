"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";

const links = [
  ["About", "/about"],
  ["Departments", "/departments"],
  ["Placements", "/placements"],
  ["Faculty", "/faculty"],
  ["Gallery", "/gallery"],
  ["Campus Life", "/campus-life"],
  ["News & Notices", "/news"],
  ["Admissions", "/admissions"]
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="site-header sticky top-0 z-[1000] w-full">
      <div className="container-wide flex h-[76px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3 text-[#14231F]">
          <span className="grid h-10 w-10 place-items-center border border-[#14231F]/50 text-sm font-bold tracking-tight">
            J
          </span>
          <span>
            <strong className="block text-sm tracking-[.18em]">JITS</strong>
            <small className="block text-[9px] tracking-[.16em] text-[#53645c]">
              JAYAMUKHI INSTITUTE
            </small>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 xl:gap-7 lg:flex">
          {links.map(([label, href]) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link 
                className={`nav-link text-xs ${active ? "nav-link-active font-semibold" : ""}`} 
                key={label} 
                href={href}
              >
                {label}
              </Link>
            );
          })}
          <Link href="/admin/login" className="nav-link text-xs text-muted hover:text-ink">
            Admin
          </Link>
          <Link 
            href="/admissions" 
            className="inline-flex items-center gap-1.5 bg-[#C7A66A] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#14231F] rounded-md transition-transform hover:-translate-y-0.5 hover:shadow-md"
          >
            Apply now <ArrowUpRight size={14}/>
          </Link>
        </nav>

        {/* Mobile Menu Toggle */}
        <button 
          className="grid h-10 w-10 place-items-center text-[#14231F] lg:hidden" 
          onClick={() => setOpen(!open)} 
          aria-label="Toggle navigation" 
          aria-expanded={open}
        >
          {open ? <X/> : <Menu/>}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {open && (
        <nav className="border-t border-[#14231F]/10 bg-white px-6 py-4 shadow-xl lg:hidden max-h-[85vh] overflow-y-auto">
          {links.map(([label, href]) => (
            <Link 
              onClick={() => setOpen(false)} 
              className={`block border-b border-[#14231F]/10 py-3.5 text-sm ${
                pathname === href ? "font-bold text-[#8A7047]" : "text-[#14231F]"
              }`} 
              key={label} 
              href={href}
            >
              {label}
            </Link>
          ))}
          <Link 
            onClick={() => setOpen(false)} 
            className="block py-3.5 text-sm text-[#14231F]" 
            href="/admin/login"
          >
            Admin portal login
          </Link>
        </nav>
      )}
    </header>
  );
}
