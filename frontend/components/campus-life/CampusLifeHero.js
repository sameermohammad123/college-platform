import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export default function CampusLifeHero() {
  return (
    <section className="campus-hero relative flex min-h-[680px] items-end overflow-hidden bg-[#10251f] pb-16 pt-36 text-white md:min-h-[780px]">
      <Image
        src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=2200&q=90"
        alt="University campus buildings surrounded by landscaped grounds"
        fill priority unoptimized
        className="campus-hero-image object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b211b]/95 via-[#0b211b]/55 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b211b]/80 via-transparent to-[#0b211b]/20" />
      <div className="container-wide relative z-10">
        <p className="campus-reveal eyebrow mb-7 text-[#f4d68d]">Life at JITS · Learn beyond the classroom</p>
        <h1 className="campus-reveal max-w-5xl text-[clamp(3.6rem,9vw,8rem)] font-semibold leading-[.88] tracking-[-.075em]">
          Make room<br /><span className="font-serif font-normal italic text-[#f4d68d]">for more.</span>
        </h1>
        <div className="campus-reveal mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-lg text-sm leading-7 text-white/75 md:text-base">
            Discover the people, places and experiences that make campus life
            an important part of the student journey.
          </p>
          <Link href="#campus-experiences" className="inline-flex w-fit items-center gap-3 border-b border-[#f4d68d] pb-3 text-xs font-bold uppercase tracking-[.18em]">
            Explore campus <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="mt-16 flex items-center justify-between border-t border-white/25 pt-5 text-[10px] tracking-[.2em] text-white/60">
          <span>CONNECT · PARTICIPATE · GROW</span><span className="flex items-center gap-2">SCROLL TO DISCOVER <ArrowDown size={13}/></span>
        </div>
      </div>
    </section>
  );
}