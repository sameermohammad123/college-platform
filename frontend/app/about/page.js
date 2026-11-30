"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, BookOpen, Compass, Lightbulb, Target, Users } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const campusImage = "https://www.targetadmission.com/storage/img/colleges/IMG-1-7351531.webp";
const campusLifeImage = "https://d13loartjoc1yn.cloudfront.net/upload/institute/images/large/240528030927_banner5.webp";

const principles = [
  {
    icon: Compass,
    number: "01",
    title: "Learn with purpose",
    description:
      "Build a strong foundation through focused learning, curiosity and a commitment to continuous improvement.",
  },
  {
    icon: Target,
    number: "02",
    title: "Put knowledge into practice",
    description:
      "Connect classroom concepts with practical work, projects and opportunities to solve real-world problems.",
  },
  {
    icon: Lightbulb,
    number: "03",
    title: "Keep moving forward",
    description:
      "Encourage fresh ideas, thoughtful exploration and the confidence to adapt to a changing world.",
  },
];

const experiences = [
  {
    icon: BookOpen,
    title: "Academic learning",
    description:
      "A learning environment focused on understanding concepts, developing skills and building strong foundations.",
  },
  {
    icon: Users,
    title: "Guidance and community",
    description:
      "Learning is strengthened through faculty guidance, peer collaboration and participation in campus life.",
  },
  {
    icon: Lightbulb,
    title: "A future-focused outlook",
    description:
      "Students are encouraged to stay curious, explore emerging technologies and prepare for new opportunities.",
  },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-[#F8F7F2] text-[#192820]">
      <section className="relative isolate flex min-h-[620px] items-end overflow-hidden bg-[#14251F] py-20 text-white md:min-h-[720px] md:py-24">
        <motion.div
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={campusImage}
            alt="Jayamukhi Institute of Technological Sciences campus"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#10231D]/90 via-[#10231D]/55 to-[#10231D]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10231D]/75 via-transparent to-[#10231D]/15" />

        {/* Decorative orbit animation */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[7%] top-[18%] z-[1] hidden h-[clamp(220px,30vw,390px)] w-[clamp(220px,30vw,390px)] opacity-70 md:block"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 34, ease: "linear", repeat: Infinity }}
            className="absolute inset-0 rounded-full border border-[#E2C995]/55"
          >
            <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E2C995] shadow-[0_0_22px_rgba(226,201,149,0.8)]" />
          </motion.div>
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 48, ease: "linear", repeat: Infinity }}
            className="absolute inset-[13%] rounded-full border border-dashed border-white/35"
          />
          <motion.div
            animate={{ y: [0, -13, 0], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 3.8, ease: "easeInOut", repeat: Infinity }}
            className="absolute bottom-[18%] right-[13%] h-3 w-3 rounded-full bg-[#E2C995] shadow-[0_0_26px_rgba(226,201,149,0.75)]"
          />
        </div>

        <div className="container-wide relative z-10 w-full">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.8, staggerChildren: 0.12 }}
          >
            <motion.p
              variants={fadeUp}
              className="mb-6 text-xs font-semibold uppercase tracking-[0.24em] text-[#E2C995]"
            >
              Jayamukhi Institute of Technological Sciences
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="max-w-5xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] md:text-7xl lg:text-[6rem]"
            >
              Learn today.
              <br />
              <span className="font-serif font-normal italic text-[#E2C995]">
                Shape tomorrow.
              </span>
            </motion.h1>
            <motion.div
              variants={fadeUp}
              className="mt-10 flex max-w-3xl flex-col justify-between gap-7 border-t border-white/30 pt-6 sm:flex-row sm:items-end"
            >
              <p className="max-w-xl text-base leading-7 text-white/90 md:text-lg">
                A place to discover knowledge, develop practical skills and
                prepare for the opportunities of tomorrow.
              </p>
              <a
                href="#about-jits"
                className="inline-flex shrink-0 items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-[#E2C995] transition hover:text-white"
              >
                Explore JITS <ArrowDown size={17} />
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section
        id="about-jits"
        className="container-wide grid gap-8 py-16 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:py-20"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={fadeUp}
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#947342]">
            About the institution
          </p>
          <h2 className="mt-5 max-w-md text-4xl font-semibold leading-tight tracking-[-0.045em] md:text-5xl">
            Education that builds confidence and capability.
          </h2>
        </motion.div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={fadeUp}
          transition={{ delay: 0.12 }}
          className="self-end"
        >
          <p className="text-xl leading-relaxed text-[#263B31] md:text-2xl">
            At Jayamukhi Institute of Technological Sciences, learning is about
            more than gaining information. It is about developing the
            understanding, skills and confidence to take the next step.
          </p>
          <p className="mt-6 max-w-2xl text-base leading-8 text-[#5C685F]">
            The JITS experience brings together academic learning, practical
            exploration and a supportive campus community. Students are
            encouraged to ask questions, work together and turn what they learn
            into meaningful outcomes.
          </p>
        </motion.div>
      </section>

      <section className="grid bg-[#17372D] md:grid-cols-[1.12fr_0.88fr]">
        <div className="relative min-h-[300px] w-full overflow-hidden bg-[#D8D4CB] md:min-h-[520px]">
          <Image
            src={campusLifeImage}
            alt="Jayamukhi Institute campus environment"
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>
        <div className="flex flex-col justify-center px-7 py-16 text-white sm:px-12 md:px-14 lg:px-20">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E2C995]">
            The JITS experience
          </p>
          <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-tight tracking-[-0.04em] md:text-5xl">
            A campus where learning moves beyond the classroom.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-8 text-white/85">
            Learning grows through practical experiences, shared ideas and
            guidance from the academic community. Every opportunity to explore,
            collaborate and create can help students discover what they are
            capable of achieving.
          </p>
          <a
            href="/campus-life"
            className="mt-9 inline-flex w-fit items-center gap-3 border-b border-[#E2C995]/70 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E2C995] transition hover:border-white hover:text-white"
          >
            Explore campus life <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      <section className="container-wide py-20 md:py-28">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#947342]">
            What guides us
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.045em] md:text-5xl">
            Learning with direction. Growing with purpose.
          </h2>
          <p className="mt-5 text-base leading-7 text-[#5C685F]">
            The values behind a meaningful educational experience.
          </p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-3">
          {principles.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.number}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                transition={{ delay: index * 0.1 }}
                className="border border-[#E1E2D9] bg-white p-8 shadow-[0_12px_40px_rgba(24,43,33,0.04)] md:p-9"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#F0EBDD] text-[#80643A]">
                    <Icon size={21} />
                  </span>
                  <span className="font-serif text-2xl italic text-[#A78A5A]">
                    {item.number}
                  </span>
                </div>
                <h3 className="mt-9 text-2xl font-semibold tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#5C685F]">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="bg-[#EEEDE5] py-20 md:py-24">
        <div className="container-wide">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="max-w-2xl"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#947342]">
              The learning experience
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.045em] md:text-5xl">
              More than a place to study.
            </h2>
            <p className="mt-5 text-base leading-7 text-[#5C685F]">
              An educational journey shaped by knowledge, people and the
              confidence to explore new possibilities.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-8 border-t border-[#D1D2C8] pt-9 md:grid-cols-3 md:gap-10">
            {experiences.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeUp}
                  transition={{ delay: index * 0.1 }}
                >
                  <Icon size={25} className="text-[#947342]" />
                  <h3 className="mt-5 text-xl font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#5C685F]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-wide flex flex-col justify-between gap-8 py-16 md:flex-row md:items-center md:py-20">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#947342]">
            Take the next step
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Your journey starts here.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#5C685F]">
            Explore the programmes and opportunities available at JITS.
          </p>
        </div>
        <a
          href="/admissions"
          className="inline-flex w-fit items-center gap-3 bg-[#C7A66A] px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#14231F] transition hover:bg-[#D8BD8A]"
        >
          Explore admissions <ArrowUpRight size={16} />
        </a>
      </section>
    </main>
  );
}
