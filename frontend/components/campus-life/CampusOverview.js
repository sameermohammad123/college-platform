import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

const spaces = [
  { title: "Spaces to focus", text: "Find room for independent study, research and thoughtful work.", image: "https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=1000&q=85", alt: "Bright university library study space", tag: "LEARNING" },
  { title: "Spaces to connect", text: "Meet peers, exchange ideas and build meaningful connections.", image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=85", alt: "Students working together on campus", tag: "COMMUNITY" },
  { title: "Spaces to recharge", text: "Take a break, enjoy the outdoors and return with fresh energy.", image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=85", alt: "Outdoor university campus environment", tag: "WELLBEING" },
];

export default function CampusOverview() {
  return (
    <section id="campus-overview" className="campus-section container-wide py-24 md:py-32">
      <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-end">
        <div className="campus-reveal"><p className="eyebrow text-[#947344]">01 / Campus overview</p><h2 className="mt-5 text-5xl leading-[.98] tracking-[-.06em] md:text-7xl">A campus for<br/><span className="font-serif italic font-normal text-[#987b4c]">every side</span> of you.</h2></div>
        <p className="campus-reveal max-w-xl text-base leading-8 text-[#64716b] md:justify-self-end">Campus life is shaped by more than classrooms. It is the everyday mix of learning, collaboration, discovery and time spent together. Explore the spaces and experiences that support a well-rounded student journey.</p>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {spaces.map((item, i) => <article key={item.title} className="campus-card group">
          <div className="relative h-[310px] overflow-hidden bg-[#e4e7df]">
            <Image src={item.image} alt={item.alt} fill unoptimized className="campus-card-image object-cover transition-transform duration-700 group-hover:scale-105"/>
            <span className="absolute left-5 top-5 bg-white/90 px-3 py-2 text-[9px] font-bold tracking-[.2em] text-[#24372f]">{item.tag}</span>
          </div>
          <div className="flex items-start justify-between border-b border-[#cfd5cb] py-6">
            <div><h3 className="text-2xl tracking-tight">{item.title}</h3><p className="mt-3 max-w-xs text-sm leading-6 text-[#69756e]">{item.text}</p></div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#cfd5cb] transition-all group-hover:border-[#d5b66e] group-hover:bg-[#f2d98f]"><ArrowUpRight size={17}/></span>
          </div>
        </article>)}
      </div>
    </section>
  );
}