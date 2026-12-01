"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { 
  GraduationCap, Award, Users, BookOpen, 
  ArrowRight, ArrowLeft, CheckCircle2, Download, 
  Mail, Phone, Laptop, Sparkles, Building2
} from "lucide-react";
import SectionHeading from "../../../components/SectionHeading";
import { apiRequest } from "../../../lib/api";

const departmentsData = {
  "cse": {
    name: "Computer Science & Engineering",
    shortName: "CSE",
    code: "Branch Code: 05",
    intake: "180 Seats",
    established: "2001",
    accreditation: "Accredited by NBA & NAAC",
    tagline: "Building scalable architectures, intelligent algorithms, and secure cloud platforms.",
    vision: "To be a recognized center of excellence in computer science education and research, producing ethical technocrats capable of solving complex societal challenges.",
    mission: [
      "Provide state-of-the-art computational infrastructure and experiential learning pedagogies.",
      "Cultivate strong industry-institute partnerships for real-world internships and career readiness.",
      "Inculcate research mindset, professional ethics and lifelong learning capabilities."
    ],
    hod: {
      name: "Dr. K. Srinivas Rao",
      qualification: "Ph.D in AI & Computer Vision (IIT Madras)",
      designation: "Professor & Head of Department",
      email: "hod.cse@jits.ac.in",
      phone: "+91 8718-223456",
      message: "The Department of CSE at JITS is driven by the conviction that computing empowers every facet of human endeavor. Our students work on active open-source software, competitive coding, and enterprise cloud deployments from year two."
    },
    programs: [
      { name: "B.Tech in Computer Science & Engineering", duration: "4 Years (8 Semesters)", intake: "180 Seats" },
      { name: "M.Tech in Computer Science & Engineering", duration: "2 Years (4 Semesters)", intake: "18 Seats" }
    ],
    labs: [
      { name: "Advanced AI & GPU Deep Learning Lab", desc: "Equipped with high-end NVIDIA workstations and PyTorch/TensorFlow environments." },
      { name: "Cloud & Distributed Systems Lab", desc: "Configured with Linux clusters, Docker containerization, and AWS Academy sandbox access." },
      { name: "Full-Stack Software Engineering Studio", desc: "Dual-monitor developer setups running React, Node.js, Spring Boot and automated test runners." },
      { name: "Cybersecurity & Cryptography Testbed", desc: "Isolated network sandboxes for ethical hacking, vulnerability scanning and packet forensics." }
    ],
    placementStats: {
      highest: "44.0 LPA",
      average: "7.8 LPA",
      rate: "96.4%",
      topRecruiters: ["Amazon", "Microsoft", "Oracle", "Cisco", "TCS Digital", "Infosys"]
    }
  },
  "aiml": {
    name: "CSE – Artificial Intelligence & Machine Learning",
    shortName: "CSE (AI & ML)",
    code: "Branch Code: 66",
    intake: "120 Seats",
    established: "2020",
    accreditation: "AICTE Approved & NBA Aligned",
    tagline: "Pioneering intelligent decision systems, computer vision, and cognitive computing.",
    vision: "To cultivate machine intelligence leaders proficient in data engineering, algorithmic reasoning, and responsible generative AI.",
    mission: [
      "Equip students with deep mathematical foundations in linear algebra, statistics and optimization.",
      "Deliver project-based learning in neural networks, natural language processing and robotics.",
      "Foster ethical standards for fair, transparent and safe artificial intelligence deployments."
    ],
    hod: {
      name: "Dr. V. Ravinder",
      qualification: "Ph.D in NLP & Machine Learning (JNTUH)",
      designation: "Professor & Head of Department",
      email: "hod.aiml@jits.ac.in",
      phone: "+91 8718-223458",
      message: "Our AI & ML curriculum bridges foundational mathematical rigour with bleeding-edge generative AI, empowering students to build intelligent solutions for real-world enterprise applications."
    },
    programs: [
      { name: "B.Tech in CSE (Artificial Intelligence & Machine Learning)", duration: "4 Years (8 Semesters)", intake: "120 Seats" }
    ],
    labs: [
      { name: "Cognitive Computing & NLP Lab", desc: "Optimised for large language model fine-tuning, speech synthesis, and vector databases." },
      { name: "Computer Vision & Edge AI Lab", desc: "Embedded Jetson Nano boards, high-speed camera rigs, and autonomous robotics perception setups." },
      { name: "Statistical Modeling & Big Data Lab", desc: "Hadoop and Apache Spark clusters dedicated to distributed machine learning pipelines." }
    ],
    placementStats: {
      highest: "42.5 LPA",
      average: "8.1 LPA",
      rate: "95.2%",
      topRecruiters: ["Amazon", "Microsoft", "Tech Mahindra AI Lab", "Cognizant", "Wipro Turbo"]
    }
  },
  "ece": {
    name: "Electronics & Communication Engineering",
    shortName: "ECE",
    code: "Branch Code: 04",
    intake: "120 Seats",
    established: "2001",
    accreditation: "Accredited by NBA & NAAC",
    tagline: "Connecting modern hardware, silicon architectures, and wireless communications.",
    vision: "To be recognized as a premier department in electronics hardware, microelectronics, and signal processing.",
    mission: [
      "Provide state-of-the-art laboratory facilities in VLSI design, DSP, and embedded microcontrollers.",
      "Facilitate hands-on training with industry-standard EDA software (Cadence, Xilinx, MATLAB).",
      "Encourage multidisciplinary innovations across IoT, biomedical electronics, and 5G communications."
    ],
    hod: {
      name: "Dr. G. Ramesh Kumar",
      qualification: "Ph.D in VLSI System Design (Osmania University)",
      designation: "Professor & Head of Department",
      email: "hod.ece@jits.ac.in",
      phone: "+91 8718-223460",
      message: "Electronics is the backbone of the physical computing world. From semiconductor chip design to 5G infrastructure, our graduates drive vital engineering solutions globally."
    },
    programs: [
      { name: "B.Tech in Electronics & Communication Engineering", duration: "4 Years (8 Semesters)", intake: "120 Seats" },
      { name: "M.Tech in VLSI System Design", duration: "2 Years (4 Semesters)", intake: "18 Seats" }
    ],
    labs: [
      { name: "Cadence VLSI & ASIC Design Lab", desc: "Industry licensed EDA suites for digital and analog integrated circuit design and tape-out simulations." },
      { name: "Advanced Microwave & Antenna Lab", desc: "Vector network analyzers, spectrum analyzers, and RF patch antenna testing benches." },
      { name: "Industrial IoT & Embedded Systems Lab", desc: "ARM Cortex processors, FPGA boards, Zigbee, LoRa and sensor interfacing suites." }
    ],
    placementStats: {
      highest: "24.0 LPA",
      average: "6.9 LPA",
      rate: "92.8%",
      topRecruiters: ["Cisco", "Bosch", "Texas Instruments Partner", "Capgemini", "TCS Digital"]
    }
  },
  "eee": {
    name: "Electrical & Electronics Engineering",
    shortName: "EEE",
    code: "Branch Code: 02",
    intake: "60 Seats",
    established: "2001",
    accreditation: "Accredited by NBA",
    tagline: "Powering smart grids, green energy transitions, and electric mobility.",
    vision: "To generate competent electrical engineers equipped to innovate in renewable energy, power systems, and electric transportation.",
    mission: [
      "Provide comprehensive practical training in power electronics, electrical machines, and microgrids.",
      "Promote green energy research in solar photovoltaics and battery management systems."
    ],
    hod: {
      name: "Dr. T. Chandra Shekar",
      qualification: "Ph.D in Power Systems (NIT Trichy)",
      designation: "Professor & Head of Department",
      email: "hod.eee@jits.ac.in",
      phone: "+91 8718-223462",
      message: "With the global revolution in Electric Vehicles and Renewable Energy, Electrical Engineering has re-emerged as one of the most high-impact disciplines in technology."
    },
    programs: [
      { name: "B.Tech in Electrical & Electronics Engineering", duration: "4 Years (8 Semesters)", intake: "60 Seats" }
    ],
    labs: [
      { name: "Power Systems Simulation Lab", desc: "Equipped with PSCAD, ETAP and MATLAB for high-voltage grid simulations." },
      { name: "Electric Vehicle & Battery Systems Lab", desc: "BMS testing benches, BLDC motor drive controllers, and regenerative braking models." }
    ],
    placementStats: {
      highest: "12.5 LPA",
      average: "6.2 LPA",
      rate: "90.5%",
      topRecruiters: ["Schneider Electric", "L&T Power", "TCS", "Accenture"]
    }
  },
  "me": {
    name: "Mechanical Engineering",
    shortName: "ME",
    code: "Branch Code: 03",
    intake: "60 Seats",
    established: "2001",
    accreditation: "Accredited by NBA",
    tagline: "Designing smart machines, advanced manufacturing systems, and aerospace dynamics.",
    vision: "To excel in mechanical engineering education through design thinking, precision manufacturing, and thermal sciences.",
    mission: [
      "Deliver rigorous hands-on laboratory experiences in CAD/CAM, CNC machining, and robotics.",
      "Encourage student participation in national competitions like BAJA SAE and Formula Student."
    ],
    hod: {
      name: "Dr. M. Ashok Kumar",
      qualification: "Ph.D in Thermal Engineering (IIT Hyderabad)",
      designation: "Professor & Head of Department",
      email: "hod.mech@jits.ac.in",
      phone: "+91 8718-223464",
      message: "Mechanical engineering at JITS combines classic precision mechanics with Industry 4.0 automation, CNC programming, and 3D additive manufacturing."
    },
    programs: [
      { name: "B.Tech in Mechanical Engineering", duration: "4 Years (8 Semesters)", intake: "60 Seats" }
    ],
    labs: [
      { name: "CNC Machining & CAM Lab", desc: "Production-grade CNC lathe, milling machines, and MasterCAM programming suites." },
      { name: "Thermal Engineering & IC Engines Lab", desc: "Computerised multi-cylinder engine test rigs with emission analyzer modules." }
    ],
    placementStats: {
      highest: "10.5 LPA",
      average: "5.8 LPA",
      rate: "88.2%",
      topRecruiters: ["Hyundai", "Bosch", "L&T Infotech", "Tata Technologies"]
    }
  },
  "ce": {
    name: "Civil Engineering",
    shortName: "CE",
    code: "Branch Code: 01",
    intake: "60 Seats",
    established: "2002",
    accreditation: "Accredited by NBA",
    tagline: "Building sustainable infrastructure, smart cities, and resilient structures.",
    vision: "To produce competent civil engineers dedicated to sustainable urbanization and infrastructural excellence.",
    mission: [
      "Train students in geotechnical analysis, structural engineering, and modern GIS surveying.",
      "Promote green building materials and disaster-resistant design methodologies."
    ],
    hod: {
      name: "Dr. B. Venkanna",
      qualification: "Ph.D in Structural Engineering (JNTUH)",
      designation: "Professor & Head of Department",
      email: "hod.civil@jits.ac.in",
      phone: "+91 8718-223466",
      message: "Civil engineers shape the skyline and foundational infrastructure of nations. Our curriculum blends field work with advanced software like STAAD.Pro and Revit."
    },
    programs: [
      { name: "B.Tech in Civil Engineering", duration: "4 Years (8 Semesters)", intake: "60 Seats" }
    ],
    labs: [
      { name: "Structural Engineering & Concrete Technology Lab", desc: "Compression testing machines, ultrasonic pulse velocity instruments, and non-destructive testing kits." },
      { name: "Total Station & GIS Surveying Lab", desc: "High-precision electronic total stations, GPS mapping units, and ArcGIS desktop software." }
    ],
    placementStats: {
      highest: "8.5 LPA",
      average: "5.4 LPA",
      rate: "86.5%",
      topRecruiters: ["Larsen & Toubro", "Afcons", "MEIL", "Sobha Developers"]
    }
  }
};

export default function DepartmentDetailPage() {
  const params = useParams();
  const slug = (params?.slug || "cse").toLowerCase();

  const [dept, setDept] = useState(departmentsData[slug] || departmentsData["cse"]);

  useEffect(() => {
    let active = true;
    apiRequest(`/departments/${slug}`)
      .then(res => {
        if (active && res?.department) {
          setDept(prev => ({ ...prev, ...res.department }));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, [slug]);

  return (
    <main className="bg-[#F7F6F0] text-[#14231F] min-h-screen pb-24">
      {/* Hero Section */}
      <section className="bg-[#183D32] text-white pt-20 pb-20 md:pt-28 md:pb-24 border-b border-[#14231F]/20 relative overflow-hidden">
        <div className="container-wide relative z-10">
          <Link 
            href="/departments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Departments
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C7A66A]/40 bg-[#C7A66A]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#C7A66A] uppercase">
              {dept.shortName} • {dept.code}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs font-medium">
              {dept.accreditation}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs font-medium">
              Est. {dept.established}
            </span>
          </div>

          <h1 className="mt-6 display max-w-4xl font-normal leading-tight">
            {dept.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base md:text-lg text-white/70 leading-relaxed font-light">
            {dept.tagline}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 rounded-md bg-[#C7A66A] px-6 py-3 text-sm font-semibold text-[#14231F] hover:bg-[#d6b77e] transition-all"
            >
              Enquire for Admission <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/faculty"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-all"
            >
              View Branch Faculty
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="-mt-8 relative z-20 container-wide">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-6 shadow-soft border border-[#14231F]/10">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Annual Intake</span>
            <div className="mt-2 text-2xl font-bold text-ink">{dept.intake}</div>
            <p className="mt-1 text-xs text-muted">Approved by AICTE & JNTUH</p>
          </div>
          <div className="rounded-xl bg-white p-6 shadow-soft border border-[#14231F]/10">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Highest Branch Package</span>
            <div className="mt-2 text-2xl font-bold text-[#8A7047]">{dept.placementStats?.highest}</div>
            <p className="mt-1 text-xs text-muted">Tier-1 Corporate Placement</p>
          </div>
          <div className="rounded-xl bg-white p-6 shadow-soft border border-[#14231F]/10">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Placement Record</span>
            <div className="mt-2 text-2xl font-bold text-[#183D32]">{dept.placementStats?.rate}</div>
            <p className="mt-1 text-xs text-muted">Average CTC: {dept.placementStats?.average}</p>
          </div>
          <div className="rounded-xl bg-white p-6 shadow-soft border border-[#14231F]/10">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Degree Programs</span>
            <div className="mt-2 text-2xl font-bold text-ink">{dept.programs?.length} Tracks</div>
            <p className="mt-1 text-xs text-muted">Undergraduate & Postgraduate</p>
          </div>
        </div>
      </section>

      {/* Vision, Mission & HOD Desk */}
      <section className="pt-20 container-wide">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHeading 
              eyebrow="Academic Philosophy"
              title="Department Vision & Mission"
              description="Guided by a commitment to technical precision, industry alignment, and scientific curiosity."
            />

            <div className="mt-8 p-6 rounded-2xl bg-white border border-[#14231F]/10 shadow-soft">
              <h3 className="font-bold text-sm text-[#183D32] uppercase tracking-wider">Vision</h3>
              <p className="mt-2 text-sm text-ink/80 leading-relaxed">{dept.vision}</p>
            </div>

            <div className="mt-6 p-6 rounded-2xl bg-white border border-[#14231F]/10 shadow-soft">
              <h3 className="font-bold text-sm text-[#183D32] uppercase tracking-wider">Mission</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-ink/80 leading-relaxed">
                {dept.mission?.map((m, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#C7A66A] shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Programs Offered */}
            <div className="mt-10">
              <h3 className="text-xl font-bold text-ink">Academic Programs Offered</h3>
              <div className="mt-4 grid gap-4">
                {dept.programs?.map((prog, i) => (
                  <div key={i} className="p-5 rounded-xl bg-white border border-[#14231F]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-base text-ink">{prog.name}</h4>
                      <p className="text-xs text-muted mt-0.5">{prog.duration}</p>
                    </div>
                    <span className="px-3 py-1 rounded bg-[#DCE8DF] text-[#183D32] text-xs font-bold shrink-0">
                      Intake: {prog.intake}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* HOD Desk Profile Card */}
          <div className="h-fit rounded-2xl bg-white p-8 border border-[#14231F]/15 shadow-soft">
            <span className="eyebrow text-[#8A7047]">Head of Department</span>
            <div className="mt-6 flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-[#183D32] text-[#C7A66A] font-bold text-xl flex items-center justify-center border border-[#C7A66A]/30">
                {dept.hod?.name.split(" ").slice(1, 3).map(n => n[0]).join("")}
              </div>
              <div>
                <h3 className="font-bold text-lg text-ink leading-snug">{dept.hod?.name}</h3>
                <p className="text-xs font-semibold text-[#8A7047]">{dept.hod?.designation}</p>
                <p className="text-[11px] text-muted mt-0.5">{dept.hod?.qualification}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-[#14231F]/10">
              <p className="text-xs text-ink/80 italic leading-relaxed">
                &ldquo;{dept.hod?.message}&rdquo;
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#14231F]/10 space-y-2 text-xs text-muted">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#183D32]" />
                <a href={`mailto:${dept.hod?.email}`} className="hover:underline text-ink font-medium">
                  {dept.hod?.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#183D32]" />
                <span>{dept.hod?.phone}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialized Laboratories */}
      <section className="mt-24 py-20 bg-[#122720] text-white">
        <div className="container-wide">
          <SectionHeading 
            light
            eyebrow="R&D Infrastructure"
            title="Specialized Laboratory Facilities"
            description="Hands-on learning environments equipped with modern workstations, hardware testbeds, and licensed software."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {dept.labs?.map((lab, i) => (
              <div key={i} className="p-7 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="p-2.5 rounded-xl bg-[#C7A66A]/15 text-[#C7A66A]">
                      <Laptop className="h-5 w-5" />
                    </span>
                    <h3 className="font-bold text-lg text-white leading-snug">{lab.name}</h3>
                  </div>
                  <p className="mt-4 text-xs sm:text-sm text-white/70 leading-relaxed font-light">
                    {lab.desc}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#C7A66A]">
                  <span>Dedicated Academic & Research Lab</span>
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recruiter Footprint & CTA */}
      <section className="pt-24 container-wide">
        <div className="rounded-2xl bg-white p-8 md:p-12 border border-[#14231F]/10 shadow-soft flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <span className="eyebrow text-[#8A7047]">Branch Recruiters</span>
            <h3 className="mt-2 text-2xl font-bold text-ink">Ready to start your journey in {dept.shortName}?</h3>
            <p className="mt-2 text-xs sm:text-sm text-muted max-w-xl">
              Major recruiting partners for this branch include: {dept.placementStats?.topRecruiters?.join(", ")}.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#183D32] text-white text-xs font-semibold hover:bg-[#204e40] transition-all"
            >
              Apply for {dept.shortName} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
