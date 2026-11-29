"use client";
import { useState } from "react";
import Link from "next/link";
import { 
  Briefcase, TrendingUp, Award, Building2, CheckCircle2, 
  ArrowRight, Users, GraduationCap, Download, Star, Sparkles
} from "lucide-react";
import SectionHeading from "../../components/SectionHeading";

const stats = [
  { label: "Highest Package", value: "44.0 LPA", desc: "Offered by Tier-1 Cloud & Tech Giant", icon: Award },
  { label: "Average Package", value: "7.2 LPA", desc: "Top 25% students avg 12.8 LPA", icon: TrendingUp },
  { label: "Placement Success", value: "94.2%", desc: "Across all engineering departments", icon: CheckCircle2 },
  { label: "Recruiting Partners", value: "180+", desc: "MNCs, Unicorns & Core Engg Firms", icon: Building2 },
  { label: "Total Job Offers", value: "850+", desc: "Multiple offers for 30%+ candidates", icon: Briefcase }
];

const recruiters = [
  { name: "Amazon", tier: "Super Dream", category: "Product & Cloud", ctc: "44.0 LPA" },
  { name: "Microsoft", tier: "Super Dream", category: "Software Engg", ctc: "42.5 LPA" },
  { name: "Cisco", tier: "Super Dream", category: "Networking & Security", ctc: "24.0 LPA" },
  { name: "Oracle", tier: "Dream", category: "Enterprise Cloud", ctc: "18.5 LPA" },
  { name: "TCS (Digital / Ninja)", tier: "Core Tech", category: "IT & Digital Services", ctc: "7.5 – 11.5 LPA" },
  { name: "Infosys (SP / DSE)", tier: "Core Tech", category: "Consulting & Cloud", ctc: "6.5 – 9.5 LPA" },
  { name: "Wipro (Turbo)", tier: "Core Tech", category: "Digital Transformation", ctc: "6.5 – 8.5 LPA" },
  { name: "Cognizant", tier: "Core Tech", category: "AI & Enterprise App", ctc: "6.8 LPA" },
  { name: "Capgemini", tier: "Core Tech", category: "Engineering Services", ctc: "7.0 LPA" },
  { name: "Accenture", tier: "Core Tech", category: "Strategy & Tech", ctc: "6.5 LPA" },
  { name: "Bosch", tier: "Core Engineering", category: "Embedded & IoT", ctc: "9.0 LPA" },
  { name: "Larsen & Toubro", tier: "Core Engineering", category: "Infra & Systems", ctc: "7.5 LPA" }
];

const processSteps = [
  { step: "01", title: "Foundation & Skill Diagnostic", desc: "Aptitude benchmarks, core DSA coding assessments, and communication diagnostics start in the pre-final year." },
  { step: "02", title: "Intensive Technical Bootcamps", desc: "Full-stack development, cloud architecture, system design and specialized AI/ML tracks led by industry mentors." },
  { step: "03", title: "Mock Interviews & Soft Skills", desc: "HR round readiness, group discussions, resume engineering, and one-on-one simulated interviews with alumni panels." },
  { step: "04", title: "Pre-Placement Talks (PPT)", desc: "Corporate recruiters visit campus to introduce job roles, growth trajectories, and operational expectations." },
  { step: "05", title: "Hiring Drives & Offer Rollout", desc: "Online proctored tests, technical coding rounds, and interview panels culminating in official letters of intent." }
];

const testimonials = [
  {
    name: "P. Sneha Reddy",
    role: "Software Development Engineer at Amazon",
    package: "44.0 LPA",
    batch: "Batch 2024 (CSE)",
    quote: "The coding hackathons and mock technical interviews arranged by the JITS Training & Placement Cell made all the difference during my Amazon assessments."
  },
  {
    name: "M. Rahul Sharma",
    role: "Cloud Platform Engineer at Cisco",
    package: "24.0 LPA",
    batch: "Batch 2024 (ECE)",
    quote: "JITS gave us lab infrastructure with industrial routers and networking gear that helped me crack the core systems rounds with ease."
  },
  {
    name: "K. Akhil Varma",
    role: "Data Engineer at Oracle",
    package: "18.5 LPA",
    batch: "Batch 2023 (CSE - AI&ML)",
    quote: "Regular guest lectures by enterprise architects and hands-on projects set the foundation for my cloud data engineering career."
  }
];

export default function PlacementsPage() {
  const [selectedFilter, setSelectedFilter] = useState("All");

  const filteredRecruiters = selectedFilter === "All" 
    ? recruiters 
    : recruiters.filter(r => r.tier.toLowerCase().includes(selectedFilter.toLowerCase()) || r.category.toLowerCase().includes(selectedFilter.toLowerCase()));

  return (
    <main className="bg-[#F7F6F0] text-[#14231F] min-h-screen pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#183D32] text-white pt-20 pb-24 md:pt-28 md:pb-32 border-b border-[#14231F]/20">
        <div className="absolute inset-0 bg-[radial-gradient(#C7A66A_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
        <div className="container-wide relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C7A66A]/40 bg-[#C7A66A]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#C7A66A] uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Training & Placement Cell (T&P)
          </div>
          <h1 className="mt-6 display max-w-4xl font-normal leading-tight">
            Where Ambition Meets <span className="text-[#C7A66A] italic">Industry Recognition</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-white/70 leading-relaxed font-light">
            JITS maintains enduring campus partnerships with over 180 leading global technology corporations, R&D institutes, and core engineering enterprises.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a 
              href="#recruiters" 
              className="inline-flex items-center gap-2 rounded-md bg-[#C7A66A] px-6 py-3.5 text-sm font-semibold text-[#14231F] transition-all hover:bg-[#d6b77e] hover:shadow-lg"
            >
              Explore Top Recruiters <ArrowRight className="h-4 w-4" />
            </a>
            <Link 
              href="/admissions" 
              className="inline-flex items-center gap-2 rounded-md border border-white/30 px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-white/10"
            >
              Admissions Enquiry
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="-mt-10 relative z-20 container-wide">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                className="rounded-xl bg-white p-6 shadow-soft border border-[#14231F]/10 flex flex-col justify-between hover:border-[#C7A66A]/60 transition-all"
              >
                <div className="flex items-center justify-between text-[#8A7047]">
                  <span className="text-xs font-semibold tracking-wider uppercase text-muted">{stat.label}</span>
                  <div className="p-2 rounded-lg bg-[#DCE8DF]/40 text-[#183D32]">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-3xl md:text-4xl font-bold tracking-tight text-[#14231F]">{stat.value}</div>
                  <p className="mt-1.5 text-xs text-muted leading-relaxed">{stat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recruiters Section */}
      <section id="recruiters" className="pt-24 container-wide">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <SectionHeading 
            eyebrow="Corporate Network"
            title="Over 180+ Leading Corporate Partners"
            description="From global Big-Tech companies to engineering powerhouses, our students secure roles across competitive domains."
          />
          <div className="flex flex-wrap gap-2">
            {["All", "Super Dream", "Core Tech", "Core Engineering"].map(filter => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${selectedFilter === filter ? "border-[#183D32] bg-[#183D32] text-white" : "border-[#14231F]/15 bg-white text-[#14231F] hover:border-[#C7A66A]"}`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredRecruiters.map((rec, i) => (
            <div 
              key={i} 
              className="rounded-xl bg-white p-6 border border-[#14231F]/10 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md bg-[#DCE8DF]/60 text-[#183D32]">
                    {rec.tier}
                  </span>
                  <span className="text-xs font-semibold text-[#8A7047]">{rec.ctc}</span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-[#14231F]">{rec.name}</h3>
                <p className="mt-1 text-xs text-muted">{rec.category}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#14231F]/5 flex items-center justify-between text-xs text-[#183D32] font-semibold">
                <span>Annual Campus Recruiter</span>
                <CheckCircle2 className="h-4 w-4 text-[#183D32]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Structured Placement Process */}
      <section className="mt-24 py-20 bg-[#122720] text-white">
        <div className="container-wide">
          <SectionHeading 
            light
            eyebrow="Our Methodology"
            title="The JITS 5-Stage Placement Pipeline"
            description="Structured multi-semester training modules designed to transform ambitious undergraduates into industry-ready engineers."
          />

          <div className="mt-14 grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            {processSteps.map((step, idx) => (
              <div 
                key={idx}
                className="relative rounded-xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm flex flex-col justify-between"
              >
                <div>
                  <div className="text-3xl font-extrabold text-[#C7A66A]/80">{step.step}</div>
                  <h3 className="mt-4 text-lg font-bold text-white leading-snug">{step.title}</h3>
                  <p className="mt-3 text-xs text-white/65 leading-relaxed">{step.desc}</p>
                </div>
                <div className="mt-6 h-1 w-10 bg-[#C7A66A] rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Testimonials */}
      <section className="pt-24 container-wide">
        <SectionHeading 
          eyebrow="Alumni Voices"
          title="Stories from Our Placed Graduates"
          description="Hear directly from JITS alumni who launched their careers at premier global organisations."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <div 
              key={i}
              className="rounded-2xl bg-white p-8 border border-[#14231F]/10 shadow-soft flex flex-col justify-between hover:border-[#C7A66A]/60 transition-all"
            >
              <div>
                <div className="flex items-center gap-1 text-[#C7A66A]">
                  {[...Array(5)].map((_, starIdx) => (
                    <Star key={starIdx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-5 text-sm text-[#14231F]/80 italic leading-relaxed">
                  "{t.quote}"
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#14231F]/10 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#14231F]">{t.name}</h4>
                  <p className="text-xs text-muted">{t.role}</p>
                  <p className="text-[11px] text-muted/80 mt-0.5">{t.batch}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 rounded bg-[#DCE8DF] text-[#183D32] text-xs font-bold">
                    {t.package}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recruiter & Brochure CTA */}
      <section className="mt-24 container-wide">
        <div className="rounded-2xl bg-[#183D32] text-white p-10 md:p-14 border border-[#14231F]/20 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-[#C7A66A]">Corporate Relations & Invites</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-normal leading-tight">
              Partner with JITS for Campus Recruitment
            </h2>
            <p className="mt-3 text-sm text-white/70 leading-relaxed">
              Connect with our Training & Placement Officer (TPO) to schedule campus interviews, host hackathons, or request our detailed placement brochure.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <Link
              href="/admissions"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#C7A66A] px-6 py-3.5 text-sm font-semibold text-[#14231F] hover:bg-[#d6b77e] transition-all"
            >
              Contact T&P Office <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
