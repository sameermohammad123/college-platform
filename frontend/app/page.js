"use client";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  MoveDown,
  ArrowRight,
  BookOpen,
  Microscope,
  Users,
  Globe2,
} from "lucide-react";
import SectionHeading from "../components/SectionHeading";

const departments = [
  [
    "Computer Science & Engineering",
    "CSE",
    "Technology, systems and software for a connected world.",
  ],
  [
    "Electronics & Communication",
    "ECE",
    "Designing intelligent devices and communication systems.",
  ],
  [
    "Electrical & Electronics",
    "EEE",
    "Power, automation and sustainable engineering.",
  ],
  [
    "Mechanical Engineering",
    "ME",
    "Engineering design, manufacturing and applied mechanics.",
  ],
];
const campusImage =
  "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=2200&q=85";

export default function HomePage() {
  return (
    <main>
      <section className="relative flex min-h-[760px] items-end overflow-hidden bg-[#14231F] pb-20 pt-40 text-white md:min-h-[850px]">
        <Image
          src={campusImage}
          alt="Contemporary university campus architecture"
          fill
          priority
          unoptimized
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D211B]/95 via-[#0D211B]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D211B]/75 via-transparent to-[#0D211B]/30" />
        <div className="container-wide relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="eyebrow mb-8 text-[#D8BD8A]">
              Jayamukhi Institute of Technological Sciences · Telangana
            </p>
            <h1 className="display max-w-5xl">
              Shaping futures.
              <br />
              <span className="font-serif italic font-normal text-[#D8BD8A]">
                Building
              </span>{" "}
              excellence.
            </h1>
            <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <p className="max-w-md text-sm leading-7 text-white/70">
                A place to question, discover and create. Explore an academic
                community built around knowledge, ambition and the possibilities
                ahead.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-3 bg-[#C7A66A] px-6 py-4 text-xs font-bold uppercase tracking-wider text-ink"
                >
                  Discover JITS <ArrowUpRight size={16} />
                </Link>
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-3 border border-white/50 px-6 py-4 text-xs font-bold uppercase tracking-wider"
                >
                  Admissions <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </motion.div>
          <div className="mt-20 flex items-center justify-between border-t border-white/25 pt-5 text-[10px] tracking-[.2em] text-white/55">
            <span>LEARN · LEAD · TRANSFORM</span>
            <span className="flex items-center gap-2">
              SCROLL TO EXPLORE <MoveDown size={13} />
            </span>
          </div>
        </div>
      </section>

      <section className="container-wide grid gap-12 py-24 md:grid-cols-[.8fr_1.2fr] md:py-32">
        <div>
          <p className="eyebrow text-[#8A7047]">The JITS perspective</p>
          <p className="mt-6 text-2xl leading-snug tracking-tight md:text-3xl">
            Education is more than a qualification. It is the confidence to
            shape what comes next.
          </p>
        </div>
        <div>
          <p className="text-3xl leading-tight tracking-tight md:text-5xl">
            An environment where curiosity becomes capability, and ideas find
            their way into the world.
          </p>
          <p className="mt-8 max-w-xl text-sm leading-7 text-muted">
            Discover academic pathways, campus experiences and opportunities.
            This website is a demonstration build; institutional facts and
            approved messaging should be confirmed by JITS before publication.
          </p>
          <Link
            href="/about"
            className="mt-8 inline-flex items-center gap-3 border-b border-ink pb-3 text-xs font-bold uppercase tracking-widest"
          >
            Explore our story <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="bg-[#E8E9E1] py-20 md:py-28">
        <div className="container-wide">
          <SectionHeading
            eyebrow="A community in motion"
            title="A campus built around possibility."
            description="Replace these illustrative highlights with verified institutional information before launch."
          />
          <div className="mt-14 grid gap-px bg-[#CFD3C9] sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["01", "Academic pathways", "Explore programmes and departments"],
              ["02", "Faculty community", "Meet educators and mentors"],
              [
                "03",
                "Campus experience",
                "Discover spaces to learn and connect",
              ],
              [
                "04",
                "Future pathways",
                "Explore career and higher-study support",
              ],
            ].map(([n, t, d]) => (
              <div key={n} className="bg-[#E8E9E1] p-8">
                <span className="text-xs text-[#967B4C]">{n} /</span>
                <h3 className="mt-12 text-xl tracking-tight">{t}</h3>
                <p className="mt-3 text-xs leading-6 text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-wide py-24 md:py-32">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Academic pathways"
            title="Knowledge across disciplines."
            description="Explore the departments and academic areas that make up the JITS learning experience."
          />
          <Link
            href="/departments"
            className="inline-flex items-center gap-3 border-b border-ink pb-3 text-xs font-bold uppercase tracking-widest"
          >
            All departments <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          {departments.map(([name, code, desc], i) => (
            <Link
              href="/departments"
              key={code}
              className="group border-t border-[#C9CEC5] py-7 transition-colors hover:border-[#9A7A45]"
            >
              <div className="flex items-start justify-between">
                <span className="eyebrow text-[#8A7047]">
                  {code} / 0{i + 1}
                </span>
                <ArrowUpRight
                  className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  size={18}
                />
              </div>
              <h3 className="mt-8 text-2xl tracking-tight md:text-3xl">
                {name}
              </h3>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted">
                {desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section
        id="campus"
        className="relative overflow-hidden bg-[#17372D] py-24 text-white md:py-32"
      >
        <div className="container-wide grid items-center gap-14 md:grid-cols-2">
          <div>
            <SectionHeading
              light
              eyebrow="Beyond the classroom"
              title="Find your place. Make your mark."
              description="A vibrant campus experience brings together learning spaces, collaboration, student communities and moments that stay with you."
            />
            <Link
              href="/campus-life"
              className="mt-9 inline-flex items-center gap-3 border-b border-[#C7A66A] pb-3 text-xs font-bold uppercase tracking-widest"
            >
              Explore campus life <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="relative h-[440px]">
            <Image
              src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=85"
              alt="Students walking through a university campus"
              fill
              unoptimized
              className="object-cover"
            />
            <div className="absolute -bottom-5 -left-5 bg-[#C7A66A] p-6 text-ink">
              <p className="eyebrow">Your next chapter</p>
              <p className="mt-2 text-2xl">Starts here.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="events" className="container-wide py-24 md:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Stay connected"
            title="Stories, ideas and campus moments."
            description="News and events will be managed through the college administration dashboard."
          />
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            ["Campus updates", "The latest from across the institution"],
            ["Student experiences", "Projects, clubs and achievements"],
            ["Academic events", "Workshops, talks and learning opportunities"],
          ].map(([a, b], i) => (
            <div key={a} className="border-t border-[#C9CEC5] pt-6">
              <span className="eyebrow text-[#8A7047]">
                0{i + 1} / JITS JOURNAL
              </span>
              <h3 className="mt-8 text-2xl">{a}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{b}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-[#E6E3D8] py-20">
        <div className="container-wide flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="eyebrow text-[#8A7047]">Take the next step</p>
            <h2 className="mt-4 max-w-2xl text-4xl leading-tight tracking-tight md:text-6xl">
              Your future is a story still being written.
            </h2>
          </div>
          <Link
            href="/admissions"
            className="inline-flex shrink-0 items-center gap-3 bg-forest px-7 py-5 text-xs font-bold uppercase tracking-widest text-white"
          >
            Enquire about admissions <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
