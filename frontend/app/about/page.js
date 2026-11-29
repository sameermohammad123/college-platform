"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Compass, Lightbulb, Target } from "lucide-react";

const milestones = [
  ["01","Institutional beginnings","Add the verified year of establishment and the founding story approved by JITS."],
  ["02","Academic growth","Add verified milestones covering programme introductions and department development."],
  ["03","Campus development","Add approved information about facilities, laboratories and learning spaces."],
  ["04","Looking ahead","Share the institution's current priorities, aspirations and future plans."]
];
const fadeUp = { hidden:{opacity:0,y:32}, visible:{opacity:1,y:0} };
const campusImage = "https://cache.careers360.mobi/media/presets/720X480/colleges/social-media/media-gallery/4120/2020/8/20/Campus%20View%20of%20Jayamukhi%20Institute%20of%20Technological%20Sciences%20Narsampet_Campus-View.jpg";

export default function AboutPage() {
  return <main className="overflow-hidden bg-[#F7F6F0]">
    <section className="relative isolate flex min-h-[650px] items-end overflow-hidden bg-[#14231F] py-20 text-white md:min-h-[760px] md:py-28">
      <motion.div initial={{scale:1.12,filter:"brightness(.72)"}} animate={{scale:1,filter:"brightness(1)"}} transition={{duration:2.2,ease:[0.16,1,0.3,1]}} className="absolute inset-0">
        <Image src={campusImage} alt="Jayamukhi Institute of Technological Sciences campus building in Narsampet" fill priority unoptimized sizes="100vw" className="object-cover object-center opacity-90"/>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#10231D]/90 via-[#10231D]/55 to-[#10231D]/10"/>
      <div className="absolute inset-0 bg-gradient-to-t from-[#10231D]/80 via-[#10231D]/10 to-[#10231D]/20"/>
      <div className="container-wide relative z-10">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{duration:1.05,delay:.25,ease:[0.16,1,0.3,1]}}>
          <motion.p initial={{opacity:0,letterSpacing:"0.45em"}} animate={{opacity:1,letterSpacing:"0.22em"}} transition={{duration:1.1,delay:.45}} className="eyebrow mb-8 text-[#D8BD8A]">The JITS story · About the institution</motion.p>
          <motion.h1 initial={{opacity:0,y:70,filter:"blur(12px)"}} animate={{opacity:1,y:0,filter:"blur(0px)"}} transition={{duration:1.15,delay:.55,ease:[0.16,1,0.3,1]}} className="max-w-5xl text-5xl leading-[.96] tracking-[-.065em] md:text-7xl lg:text-[6.7rem]">A place to learn.<br/><span className="font-serif italic font-normal text-[#D8BD8A]">A future to shape.</span></motion.h1>
          <div className="mt-12 flex flex-col justify-between gap-8 border-t border-white/25 pt-7 md:flex-row md:items-end">
            <p className="max-w-xl text-sm leading-7 text-white/85 md:text-base">Discover the purpose, people and possibilities behind Jayamukhi Institute of Technological Sciences. This institutional profile is ready for verified college-approved content.</p>
            <a href="#our-purpose" className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[.16em] text-[#D8BD8A]">Discover our purpose <ArrowDownRight size={17}/></a>
          </div>
        </motion.div>
      </div>
      <motion.div animate={{rotate:360}} transition={{duration:42,repeat:Infinity,ease:"linear"}} className="absolute right-[7%] top-[16%] hidden h-64 w-64 rounded-full border border-white/20 md:block"/><motion.div animate={{rotate:-360}} transition={{duration:34,repeat:Infinity,ease:"linear"}} className="absolute right-[11%] top-[20%] hidden h-48 w-48 rounded-full border border-[#D8BD8A]/45 md:block"/><motion.div animate={{y:[0,-16,0],opacity:[.45,.9,.45]}} transition={{duration:5,repeat:Infinity}} className="absolute right-[19%] top-[31%] hidden h-3 w-3 rounded-full bg-[#D8BD8A] md:block"/>
    </section>

    <section id="our-purpose" className="container-wide grid gap-12 py-20 md:grid-cols-[.8fr_1.2fr] md:py-28">
      <motion.div initial="hidden" whileInView="visible" viewport={{once:true}} variants={fadeUp}><p className="eyebrow text-[#987C4E]">Our perspective</p><h2 className="mt-5 text-4xl leading-tight tracking-[-.045em] md:text-5xl">Education should open doors to <span className="font-serif italic text-[#987C4E]">possibility.</span></h2></motion.div>
      <motion.div initial="hidden" whileInView="visible" viewport={{once:true}} variants={fadeUp} transition={{delay:.12}}><p className="text-xl leading-relaxed tracking-tight md:text-2xl">A strong learning community gives people the confidence to question, experiment and contribute.</p><p className="mt-6 max-w-xl text-sm leading-7 text-muted">Use this space to introduce the approved institutional profile, history and educational approach of Jayamukhi Institute of Technological Sciences. The wording below is intentionally a placeholder until the college confirms its official statements.</p></motion.div>
    </section>

    <section className="grid min-h-[480px] md:grid-cols-2">
      <div className="relative min-h-[360px]"><Image src="https://d13loartjoc1yn.cloudfront.net/upload/institute/images/large/240528030927_banner5.webp" alt="Jayamukhi Institute entrance and students" fill unoptimized className="object-cover"/></div>
      <div className="flex flex-col justify-center bg-[#17372D] px-8 py-16 text-white md:px-16 lg:px-24"><p className="eyebrow text-[#D8BD8A]">Learning beyond limits</p><h2 className="mt-6 text-4xl leading-tight tracking-tight md:text-5xl">Ideas grow when people come together.</h2><p className="mt-6 max-w-lg text-sm leading-7 text-white/65">Showcase the learning environment, student experiences, faculty guidance and campus opportunities that define the JITS community.</p></div>
    </section>

    <section className="container-wide py-20 md:py-28"><div className="mb-12"><p className="eyebrow text-[#987C4E]">What guides us</p><h2 className="mt-4 text-4xl tracking-tight md:text-5xl">Purpose in every possibility.</h2></div><div className="grid gap-px bg-[#D6D9D0] md:grid-cols-3">
      {[[Compass,"Vision","Insert the official JITS vision statement."],[Target,"Mission","Insert the official JITS mission statement and approved objectives."],[Lightbulb,"Our approach","Describe the institution's approved approach to teaching, learning and student development."]].map(([Icon,title,desc],i)=><motion.article key={title} initial="hidden" whileInView="visible" viewport={{once:true}} variants={fadeUp} transition={{delay:i*.1,duration:.55}} className="bg-[#F7F6F0] p-8 md:p-10"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#EAE4D6] text-[#80643A]"><Icon size={21}/></span><h3 className="mt-10 text-2xl">{title}</h3><p className="mt-4 text-sm leading-7 text-muted">{desc}</p></motion.article>)}
    </div></section>

    <section className="bg-[#E9E8DF] py-20 md:py-28"><div className="container-wide"><motion.div initial="hidden" whileInView="visible" viewport={{once:true}} variants={fadeUp}><p className="eyebrow text-[#987C4E]">Our journey</p><h2 className="mt-4 max-w-3xl text-4xl tracking-tight md:text-5xl">Every chapter moves us forward.</h2><p className="mt-5 max-w-xl text-sm leading-7 text-muted">Add verified history, achievements and key developments to bring the institutional story to life.</p></motion.div><div className="mt-14 max-w-4xl">{milestones.map(([n,title,desc],i)=><motion.div key={n} initial="hidden" whileInView="visible" viewport={{once:true,amount:.4}} variants={fadeUp} transition={{delay:i*.08,duration:.5}} className="grid grid-cols-[64px_1fr] gap-5 border-t border-[#C9CEC5] py-8 md:grid-cols-[100px_1fr] md:py-10"><span className="font-serif text-3xl italic text-[#987C4E]">{n}</span><div><h3 className="text-2xl tracking-tight md:text-3xl">{title}</h3><p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{desc}</p></div></motion.div>)}</div></div></section>
    <section className="container-wide flex flex-col justify-between gap-8 py-16 md:flex-row md:items-center md:py-20"><div><p className="eyebrow text-[#987C4E]">Take the next step</p><h2 className="mt-3 text-3xl tracking-tight md:text-4xl">Your journey can begin here.</h2></div><a href="/admissions" className="inline-flex items-center gap-3 bg-[#C7A66A] px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#14231F]">Explore admissions <ArrowUpRight size={16}/></a></section>
  </main>;
}
