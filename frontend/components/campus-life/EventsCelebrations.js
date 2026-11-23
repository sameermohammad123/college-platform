import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";

const events = [
  { category: "CAMPUS CULTURE", title: "Celebrate ideas. Share the energy.", description: "Cultural gatherings, performances and shared celebrations bring the campus community together.", image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=85", alt: "Students enjoying a live campus celebration" },
  { category: "TECHNICAL MOMENTS", title: "Turn curiosity into creation.", description: "Technical showcases, project displays and collaborative challenges create opportunities to learn by doing.", image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=85", alt: "Students collaborating around a laptop" },
];

export default function EventsCelebrations() {
  return (
    <section id="events-celebrations" className="campus-section bg-[#172f27] py-24 text-white md:py-32">
      <div className="container-wide">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div className="campus-reveal"><p className="eyebrow text-[#e5c783]">02 / Events & celebrations</p><h2 className="mt-5 max-w-3xl text-5xl leading-[.98] tracking-[-.06em] md:text-7xl">Moments that<br/><span className="font-serif italic font-normal text-[#e5c783]">bring us together.</span></h2></div>
          <p className="campus-reveal max-w-sm text-sm leading-7 text-white/65">A lively campus calendar can create space for expression, teamwork, new skills and memories.</p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {events.map((event, i) => <article key={event.category} className="campus-event group relative min-h-[480px] overflow-hidden bg-[#29443a]">
            <Image src={event.image} alt={event.alt} fill unoptimized className="campus-event-image object-cover opacity-70 transition-transform duration-700 group-hover:scale-105"/>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1d17] via-[#0b1d17]/15 to-transparent"/>
            <div className="absolute inset-x-0 bottom-0 p-7 md:p-10">
              <div className="mb-5 flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-[#f0d28b]"><Sparkles size={13}/>{event.category}</div>
              <h3 className="max-w-lg text-3xl leading-tight tracking-[-.04em] md:text-4xl">{event.title}</h3>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/70">{event.description}</p>
              <div className="mt-7 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-[#f0d28b]">Discover the experience <ArrowUpRight size={15}/></div>
            </div>
          </article>)}
        </div>
      </div>
    </section>
  );
}