import Image from "next/image";
import { ArrowUpRight, Code2, Cpu, Lightbulb, Users2 } from "lucide-react";

const clubs = [
  { name: "Technology & coding", focus: "Build, experiment and solve problems together.", icon: Code2, image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85", alt: "Students collaborating on technology" },
  { name: "Robotics & innovation", focus: "Explore ideas through making and prototyping.", icon: Cpu, image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=85", alt: "Robotics technology project" },
  { name: "Creative communities", focus: "Share perspectives through art and expression.", icon: Lightbulb, image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=85", alt: "Creative art and design workspace" },
  { name: "Peer communities", focus: "Connect, collaborate and support one another.", icon: Users2, image: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=85", alt: "Students meeting and talking together" },
];

export default function StudentClubs() {
  return (
    <section id="student-clubs" className="campus-section bg-[#e8e9e1] py-24 md:py-32">
      <div className="container-wide">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="campus-reveal"><p className="eyebrow text-[#947344]">04 / Student clubs</p><h2 className="mt-5 max-w-3xl text-5xl leading-[.98] tracking-[-.06em] md:text-7xl">Find your people.<br/><span className="font-serif italic font-normal text-[#987b4c]">Follow your curiosity.</span></h2></div>
          <p className="campus-reveal max-w-sm text-sm leading-7 text-[#64716b]">Clubs and student-led communities offer ways to explore interests, develop skills and create something with others.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {clubs.map(({ name, focus, icon: Icon, image, alt }, i) => <article key={name} className="campus-club group bg-[#f7f6f0]">
            <div className="relative h-56 overflow-hidden"><Image src={image} alt={alt} fill unoptimized className="campus-club-image object-cover transition-transform duration-700 group-hover:scale-110"/><span className="absolute left-4 top-4 grid h-11 w-11 place-items-center bg-white/90 text-[#21382e]"><Icon size={19}/></span></div>
            <div className="p-6"><span className="eyebrow text-[#947344]">COMMUNITY / 0{i + 1}</span><h3 className="mt-5 text-xl tracking-tight">{name}</h3><p className="mt-3 min-h-12 text-sm leading-6 text-[#69756e]">{focus}</p><div className="mt-6 flex items-center justify-between border-t border-[#d8dbd2] pt-4 text-[10px] font-bold uppercase tracking-[.16em]"><span>Explore interests</span><ArrowUpRight size={16}/></div></div>
          </article>)}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-[#cbd0c6] pt-7 md:flex-row md:items-center"><p className="text-sm text-[#64716b]">Have an idea for a student community? Start with a shared interest and bring people together.</p><span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#7e6339]">Ideas become communities <ArrowUpRight size={15}/></span></div>
      </div>
    </section>
  );
}