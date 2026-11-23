"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Search, Mail, BookOpen, Award, GraduationCap, 
  ExternalLink, Sparkles, Filter, ChevronRight
} from "lucide-react";
import SectionHeading from "../../components/SectionHeading";

const departments = [
  "All",
  "Computer Science (CSE)",
  "AI & Machine Learning",
  "Electronics & Comm (ECE)",
  "Electrical & Electronics (EEE)",
  "Mechanical Engineering",
  "Civil Engineering",
  "Humanities & Sciences"
];

const facultyMembers = [
  {
    id: 1,
    name: "Dr. K. Srinivas Rao",
    designation: "Professor & Head of Department",
    department: "Computer Science (CSE)",
    deptCode: "CSE",
    qualification: "Ph.D in AI & Vision, IIT Madras; M.Tech (CSE)",
    experience: "20+ Years Teaching & Research",
    specialization: ["Artificial Intelligence", "Computer Vision", "Deep Learning"],
    email: "hod.cse@jits.ac.in",
    publications: 42,
    patents: 3
  },
  {
    id: 2,
    name: "Dr. P. Madhavi Latha",
    designation: "Professor",
    department: "Computer Science (CSE)",
    deptCode: "CSE",
    qualification: "Ph.D, NIT Warangal; M.Tech (Software Engg)",
    experience: "16 Years Experience",
    specialization: ["Cloud Architecture", "Distributed Systems", "Big Data Analytics"],
    email: "madhavi.cse@jits.ac.in",
    publications: 35,
    patents: 2
  },
  {
    id: 3,
    name: "Dr. V. Ravinder",
    designation: "Professor & Head",
    department: "AI & Machine Learning",
    deptCode: "AIML",
    qualification: "Ph.D in Natural Language Processing, JNTUH",
    experience: "18 Years Experience",
    specialization: ["NLP & LLMs", "Reinforcement Learning", "Neural Networks"],
    email: "hod.aiml@jits.ac.in",
    publications: 28,
    patents: 4
  },
  {
    id: 4,
    name: "Dr. G. Ramesh Kumar",
    designation: "Professor & Head",
    department: "Electronics & Comm (ECE)",
    deptCode: "ECE",
    qualification: "Ph.D, Osmania University; M.Tech (VLSI)",
    experience: "22 Years Experience",
    specialization: ["VLSI System Design", "Embedded Systems", "IoT Architectures"],
    email: "hod.ece@jits.ac.in",
    publications: 48,
    patents: 5
  },
  {
    id: 5,
    name: "Prof. S. Anuradha",
    designation: "Associate Professor",
    department: "Electronics & Comm (ECE)",
    deptCode: "ECE",
    qualification: "Ph.D (Pursuing), M.Tech (Digital Systems)",
    experience: "12 Years Experience",
    specialization: ["Wireless Communications", "Signal Processing", "Antenna Design"],
    email: "anuradha.ece@jits.ac.in",
    publications: 18,
    patents: 1
  },
  {
    id: 6,
    name: "Dr. T. Chandra Shekar",
    designation: "Professor & Head",
    department: "Electrical & Electronics (EEE)",
    deptCode: "EEE",
    qualification: "Ph.D, NIT Tiruchirappalli; M.Tech (Power Systems)",
    experience: "19 Years Experience",
    specialization: ["Renewable Energy Systems", "Smart Microgrids", "Electric Vehicles"],
    email: "hod.eee@jits.ac.in",
    publications: 31,
    patents: 2
  },
  {
    id: 7,
    name: "Dr. M. Ashok Kumar",
    designation: "Professor & Head",
    department: "Mechanical Engineering",
    deptCode: "MECH",
    qualification: "Ph.D in Thermal Engineering, IIT Hyderabad",
    experience: "21 Years Experience",
    specialization: ["Thermal & Fluids", "Robotics & Automation", "Additive Manufacturing"],
    email: "hod.mech@jits.ac.in",
    publications: 38,
    patents: 3
  },
  {
    id: 8,
    name: "Dr. B. Venkanna",
    designation: "Professor & Head",
    department: "Civil Engineering",
    deptCode: "CIVIL",
    qualification: "Ph.D in Structural Engineering, JNTUH",
    experience: "17 Years Experience",
    specialization: ["Earthquake Engineering", "Sustainable Concrete", "GIS & Remote Sensing"],
    email: "hod.civil@jits.ac.in",
    publications: 24,
    patents: 1
  },
  {
    id: 9,
    name: "Dr. K. Swarnalatha",
    designation: "Professor & Head",
    department: "Humanities & Sciences",
    deptCode: "H&S",
    qualification: "Ph.D in Applied Mathematics, Kakatiya University",
    experience: "19 Years Experience",
    specialization: ["Differential Equations", "Numerical Analysis", "Applied Statistics"],
    email: "hod.hs@jits.ac.in",
    publications: 29,
    patents: 0
  }
];

export default function FacultyPage() {
  const [selectedDept, setSelectedDept] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFaculty = useMemo(() => {
    return facultyMembers.filter(member => {
      const matchesDept = selectedDept === "All" || member.department === selectedDept;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        member.name.toLowerCase().includes(q) ||
        member.designation.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.specialization.some(s => s.toLowerCase().includes(q));
      return matchesDept && matchesSearch;
    });
  }, [selectedDept, searchQuery]);

  return (
    <main className="bg-[#F7F6F0] text-[#14231F] min-h-screen pb-24">
      {/* Header */}
      <section className="bg-[#183D32] text-white pt-20 pb-20 md:pt-28 md:pb-24 border-b border-[#14231F]/20 relative overflow-hidden">
        <div className="container-wide relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C7A66A]/40 bg-[#C7A66A]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#C7A66A] uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Academic Mentors & Scholars
          </div>
          <h1 className="mt-6 display max-w-4xl font-normal leading-tight">
            Faculty & <span className="text-[#C7A66A] italic">Research Mentors</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-white/70 leading-relaxed font-light">
            Learn from distinguished professors, doctoral researchers, and industry consultants committed to foundational mastery and pioneering discovery.
          </p>

          {/* Key Academic Metrics */}
          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl pt-8 border-t border-white/10">
            <div>
              <div className="text-3xl font-bold text-[#C7A66A]">140+</div>
              <p className="text-xs text-white/60 mt-1 uppercase tracking-wider">Full-Time Faculty</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#C7A66A]">48</div>
              <p className="text-xs text-white/60 mt-1 uppercase tracking-wider">Ph.D Scholars</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#C7A66A]">350+</div>
              <p className="text-xs text-white/60 mt-1 uppercase tracking-wider">Indexed Papers</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#C7A66A]">25+</div>
              <p className="text-xs text-white/60 mt-1 uppercase tracking-wider">Patents Published</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="py-6 bg-white border-b border-[#14231F]/10 sticky top-[76px] z-30 shadow-sm">
        <div className="container-wide flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Department Pills */}
          <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 max-w-3xl">
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all whitespace-nowrap ${
                  selectedDept === dept
                    ? "bg-[#183D32] text-white border-[#183D32]"
                    : "bg-[#F7F6F0] text-[#14231F] border-[#14231F]/15 hover:border-[#14231F]/40"
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search faculty, research..."
              className="w-full rounded-full border border-[#14231F]/15 bg-[#F7F6F0] pl-10 pr-4 py-2 text-xs focus:border-[#C7A66A] focus:outline-none focus:ring-1 focus:ring-[#C7A66A]"
            />
          </div>
        </div>
      </section>

      {/* Directory Grid */}
      <section className="pt-12 container-wide">
        <div className="flex items-center justify-between pb-6 border-b border-[#14231F]/10">
          <p className="text-xs font-semibold text-muted tracking-wider uppercase">
            Showing {filteredFaculty.length} Faculty Members
          </p>
          {selectedDept !== "All" && (
            <button 
              onClick={() => { setSelectedDept("All"); setSearchQuery(""); }}
              className="text-xs text-[#8A7047] font-semibold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredFaculty.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-xl border border-[#14231F]/10 mt-8">
            <p className="text-base font-medium text-ink">No faculty found matching your search.</p>
            <p className="text-xs text-muted mt-1">Try searching with a different keyword or select All departments.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFaculty.map((fac) => (
              <div 
                key={fac.id}
                className="rounded-2xl bg-white p-7 border border-[#14231F]/10 shadow-soft flex flex-col justify-between hover:border-[#C7A66A]/60 transition-all"
              >
                <div>
                  {/* Avatar & Department Pill */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-[#183D32] text-[#C7A66A] font-bold text-lg flex items-center justify-center border border-[#C7A66A]/30 shadow-sm">
                      {fac.name.split(" ").slice(1, 3).map(n => n[0]).join("")}
                    </div>
                    <span className="px-2.5 py-1 rounded bg-[#DCE8DF] text-[#183D32] text-[11px] font-bold tracking-wider uppercase">
                      {fac.deptCode}
                    </span>
                  </div>

                  {/* Name & Designation */}
                  <h3 className="mt-5 text-lg font-bold text-[#14231F] leading-snug">{fac.name}</h3>
                  <p className="text-xs font-semibold text-[#8A7047] mt-0.5">{fac.designation}</p>
                  <p className="text-xs text-muted mt-1">{fac.department}</p>

                  {/* Qualification */}
                  <div className="mt-4 pt-4 border-t border-[#14231F]/5 text-xs text-[#14231F]/80 leading-relaxed">
                    <span className="font-semibold text-ink block mb-0.5">Qualifications:</span>
                    {fac.qualification}
                  </div>

                  {/* Research Tags */}
                  <div className="mt-4">
                    <span className="text-[11px] font-semibold text-muted block mb-1.5 uppercase tracking-wider">Research Domains:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {fac.specialization.map((tag, i) => (
                        <span 
                          key={i}
                          className="px-2 py-0.5 rounded text-[11px] bg-[#F7F6F0] text-ink border border-[#14231F]/10"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer details */}
                <div className="mt-6 pt-4 border-t border-[#14231F]/10 flex items-center justify-between text-xs">
                  <div className="text-muted">
                    <span className="font-bold text-ink">{fac.publications}</span> Papers • <span className="font-bold text-ink">{fac.patents}</span> Patents
                  </div>
                  <a 
                    href={`mailto:${fac.email}`}
                    className="p-2 rounded-lg bg-[#F7F6F0] text-[#183D32] hover:bg-[#DCE8DF] transition-all"
                    title={`Email ${fac.name}`}
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
