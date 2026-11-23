import Image from "next/image";
import { Activity, ArrowUpRight, Dumbbell, Trophy } from "lucide-react";

const activities = [
  { title: "Team sports", text: "Build coordination, discipline and team spirit through shared play.", image: "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1000&q=85", alt: "Outdoor football game" },
  { title: "Fitness & movement", text: "Make time for movement, fitness and everyday wellbeing.", image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1000&q=85", alt: "Swimming and fitness activity" },
  { title: "Friendly competition", text: "Challenge yourself, encourage others and celebrate progress.", image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=85", alt: "Indoor basketball court" },
];

export default function SportsRecreation() {
  return (
    <section id="sports-recreation" className="campus-section container-wide py-24 md:py-32">
      <div className="grid gap-8 md:grid-cols-[1fr_.7fr] md:items-end">
        <div className="campus-reveal"><p className="eyebrow text-[#947344]">03 / Sports & recreation</p><h2 className="mt-5 text-5xl leading-[.98] tracking-[-.06em] md:text-7xl">Move together.<br/><span className="font-serif italic font-normal text-[#987b4c]">Grow stronger.</span></h2></div>
        <p className="campus-reveal max-w-md text-sm leading-7 text-[#64716b] md:justify-self-end">Sport and recreation can encourage resilience, confidence, healthy routines and friendships that extend beyond the playing field.</p>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {activities.map((item, i) => <article key={item.title} className="campus-card group relative overflow-hidden bg-[#e7e9e1]">
          <div className="relative h-[270px] overflow-hidden"><Image src={item.image} alt={item.alt} fill unoptimized className="campus-card-image object-cover transition-transform duration-700 group-hover:scale-110"/></div>
          <div className="p-6"><div className="flex items-center justify-between"><span className="eyebrow text-[#947344]">0{i + 1} / ACTIVITY</span><ArrowUpRight size={17}/></div><h3 className="mt-7 text-2xl tracking-tight">{item.title}</h3><p className="mt-3 text-sm leading-6 text-[#69756e]">{item.text}</p></div>
        </article>)}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[["Play", "Teamwork and shared goals", Trophy], ["Move", "Energy and wellbeing", Activity], ["Improve", "Practice and perseverance", Dumbbell]].map(([title, text, Icon]) => <div key={title} className="flex items-center gap-4 border-t border-[#cfd5cb] py-5"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#e8e9e1] text-[#8b7044]"><Icon size={19}/></span><div><h4 className="text-sm font-semibold">{title}</h4><p className="mt-1 text-xs text-[#69756e]">{text}</p></div></div>)}
      </div>
    </section>
  );
}