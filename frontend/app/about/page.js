import Image from "next/image";
import SectionHeading from "../../components/SectionHeading";

const milestones = [
  ["Institutional beginnings", "Add the verified year of establishment and the founding story approved by JITS."],
  ["Academic growth", "Add verified milestones covering programme introductions and department development."],
  ["Campus development", "Add approved information about facilities, laboratories and learning spaces."],
  ["Looking ahead", "Share the institution's current priorities, aspirations and future plans."]
];

export default function AboutPage() {
  return <main className="pt-28">
    <section className="container-wide py-20 md:py-28"><p className="eyebrow text-[#8A7047]">About the institution</p><h1 className="display mt-7 max-w-5xl">A story of learning, <span className="font-serif italic font-normal text-[#987C4E]">ambition</span> and possibility.</h1><p className="mt-9 max-w-2xl text-base leading-8 text-muted">Introduce the approved institutional profile of Jayamukhi Institute of Technological Sciences here. This content is a placeholder until verified by the college.</p></section>
    <div className="relative h-[440px]"><Image src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1800&q=85" alt="University building" fill unoptimized className="object-cover"/></div>
    <section className="container-wide grid gap-12 py-24 md:grid-cols-2"><SectionHeading eyebrow="Our purpose" title="Learning with direction."/><div className="grid gap-8"><div className="border-t border-[#C9CEC5] pt-6"><h2 className="text-2xl">Vision</h2><p className="mt-3 text-sm leading-7 text-muted">Insert the official JITS vision statement.</p></div><div className="border-t border-[#C9CEC5] pt-6"><h2 className="text-2xl">Mission</h2><p className="mt-3 text-sm leading-7 text-muted">Insert the official JITS mission statement and approved objectives.</p></div></div></section>
    <section className="bg-[#E8E9E1] py-24"><div className="container-wide"><SectionHeading eyebrow="Our journey" title="Milestones that move us forward." description="An interactive institutional timeline can be populated with verified history, achievements and key developments."/><div className="mt-14 max-w-3xl">{milestones.map(([title,desc],i)=><div key={title} className="grid grid-cols-[55px_1fr] gap-5 border-t border-[#C9CEC5] py-8"><span className="text-sm text-[#987C4E]">0{i+1}</span><div><h3 className="text-2xl">{title}</h3><p className="mt-3 text-sm leading-7 text-muted">{desc}</p></div></div>)}</div></div></section>
  </main>;
}
