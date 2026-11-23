"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Bell, FileText, Calendar, AlertCircle, 
  ArrowRight, Download, Search, Sparkles, Filter
} from "lucide-react";
import SectionHeading from "../../components/SectionHeading";
import { apiRequest } from "../../lib/api";

const fallbackNotices = [
  {
    _id: "exam-time-table-2024",
    slug: "end-semester-regular-exam-timetable-2024",
    title: "B.Tech II, III & IV Year End-Semester Regular & Supplementary Exam Timetable",
    category: "examination",
    refNumber: "JITS/EB/2024/CIR-148",
    date: "2024-11-20T00:00:00.000Z",
    isUrgent: true,
    summary: "Detailed branch-wise examination schedule, hall ticket download instructions, and university examination center guidelines."
  },
  {
    _id: "placement-drive-amazon-2024",
    slug: "amazon-super-dream-campus-hiring-drive",
    title: "Amazon Campus Recruitment Drive for SDE-1 (Batch of 2025)",
    category: "placements",
    refNumber: "JITS/T&P/2024/DRIVE-38",
    date: "2024-11-18T00:00:00.000Z",
    isUrgent: true,
    summary: "Eligible branches: CSE, AI&ML, ECE with CGPA 7.5 and above. Online coding assessment registration deadline is Nov 26."
  },
  {
    _id: "academic-calendar-revised",
    slug: "revised-academic-calendar-odd-semester",
    title: "Revised Academic Calendar for All UG & PG Programs (2024–25)",
    category: "academic",
    refNumber: "JITS/AC/2024/CIR-092",
    date: "2024-11-14T00:00:00.000Z",
    isUrgent: false,
    summary: "Updated dates for mid-term assessments, internal lab practical exams, preparation holidays and semester break."
  },
  {
    _id: "national-conference-ai-2024",
    slug: "national-conference-on-responsible-ai-ncr-ai",
    title: "Call for Papers: 4th National Conference on Responsible AI & Edge Systems",
    category: "events",
    refNumber: "JITS/R&D/2024/CONF-05",
    date: "2024-11-10T00:00:00.000Z",
    isUrgent: false,
    summary: "Organised by Department of CSE in association with IEEE Hyderabad Section. Selected papers will be indexed in Scopus."
  },
  {
    _id: "hostel-fee-notification",
    slug: "hostel-amenities-fee-notification-even-sem",
    title: "Hostel & Transport Fee Structure for Even Semester (2024–25)",
    category: "general",
    refNumber: "JITS/ADMIN/2024/FEE-22",
    date: "2024-11-05T00:00:00.000Z",
    isUrgent: false,
    summary: "Hostel residents and bus commuters are advised to complete registration and payment via the institutional ERP portal."
  }
];

const categories = [
  { id: "all", label: "All Notices" },
  { id: "examination", label: "Examinations" },
  { id: "academic", label: "Academic" },
  { id: "placements", label: "Placements" },
  { id: "events", label: "Conferences & Events" },
  { id: "general", label: "General" }
];

export default function NewsPage() {
  const [notices, setNotices] = useState(fallbackNotices);
  const [selectedCat, setSelectedCat] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/notices")
      .then(res => {
        if (active && res?.items && res.items.length > 0) {
          setNotices(res.items);
        }
      })
      .catch(() => {
        // Fallback already pre-seeded
      });
    return () => { active = false; };
  }, []);

  const urgentNotices = notices.filter(n => n.isUrgent);

  const filteredNotices = notices.filter(n => {
    const matchesCat = selectedCat === "all" || n.category === selectedCat;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      n.title.toLowerCase().includes(q) || 
      (n.refNumber && n.refNumber.toLowerCase().includes(q)) ||
      (n.summary && n.summary.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  return (
    <main className="bg-[#F7F6F0] text-[#14231F] min-h-screen pb-24">
      {/* Header */}
      <section className="bg-[#183D32] text-white pt-20 pb-20 md:pt-28 md:pb-24 border-b border-[#14231F]/20 relative overflow-hidden">
        <div className="container-wide relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C7A66A]/40 bg-[#C7A66A]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#C7A66A] uppercase">
            <Bell className="h-3.5 w-3.5" /> Institutional Notice Board
          </div>
          <h1 className="mt-6 display max-w-4xl font-normal leading-tight">
            News, Circulars & <span className="text-[#C7A66A] italic">Announcements</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-white/70 leading-relaxed font-light">
            Stay updated with official academic circulars, examination schedules, campus recruitment alerts, and institutional milestones.
          </p>
        </div>
      </section>

      {/* Urgent Alert Banner */}
      {urgentNotices.length > 0 && (
        <section className="bg-[#122720] border-b border-[#C7A66A]/30 py-4 text-white">
          <div className="container-wide flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500/20 text-red-400">
                <AlertCircle className="h-4 w-4" />
              </span>
              <div className="text-xs">
                <span className="font-bold text-[#C7A66A] uppercase tracking-wider mr-2">Urgent Notice:</span>
                <span className="text-white/90">{urgentNotices[0].title}</span>
              </div>
            </div>
            <Link 
              href={`/news/${urgentNotices[0].slug}`}
              className="text-xs font-bold text-[#C7A66A] hover:underline flex items-center gap-1 shrink-0"
            >
              Read Circular <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>
      )}

      {/* Filter and Search Bar */}
      <section className="py-6 bg-white border-b border-[#14231F]/10 sticky top-[76px] z-30 shadow-sm">
        <div className="container-wide flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all ${
                  selectedCat === c.id
                    ? "bg-[#183D32] text-white border-[#183D32]"
                    : "bg-[#F7F6F0] text-[#14231F] border-[#14231F]/15 hover:border-[#14231F]/40"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search circulars, ref no..."
              className="w-full rounded-full border border-[#14231F]/15 bg-[#F7F6F0] pl-10 pr-4 py-2 text-xs focus:border-[#C7A66A] focus:outline-none focus:ring-1 focus:ring-[#C7A66A]"
            />
          </div>
        </div>
      </section>

      {/* Notices List */}
      <section className="pt-12 container-wide">
        <div className="flex items-center justify-between pb-6 border-b border-[#14231F]/10">
          <p className="text-xs font-semibold text-muted tracking-wider uppercase">
            Showing {filteredNotices.length} Official Circulars
          </p>
        </div>

        {filteredNotices.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-xl border border-[#14231F]/10 mt-8">
            <p className="text-base font-medium text-ink">No circulars match your filter criteria.</p>
            <p className="text-xs text-muted mt-1">Try resetting your search query or selecting All Notices.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {filteredNotices.map((notice) => {
              const formattedDate = new Date(notice.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              });

              return (
                <article
                  key={notice._id || notice.slug}
                  className="rounded-2xl bg-white p-6 sm:p-7 border border-[#14231F]/10 shadow-soft hover:border-[#C7A66A]/60 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                >
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {notice.isUrgent && (
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-red-100 text-red-700">
                          Urgent
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-[#DCE8DF] text-[#183D32]">
                        {notice.category}
                      </span>
                      <span className="text-[11px] font-mono text-muted">
                        Ref: {notice.refNumber}
                      </span>
                      <span className="text-muted text-xs">•</span>
                      <span className="text-xs text-muted flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {formattedDate}
                      </span>
                    </div>

                    <h2 className="mt-3 text-lg sm:text-xl font-bold text-[#14231F] leading-snug">
                      <Link href={`/news/${notice.slug}`} className="hover:text-[#8A7047] transition-colors">
                        {notice.title}
                      </Link>
                    </h2>

                    <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                      {notice.summary}
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-3">
                    <Link
                      href={`/news/${notice.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#14231F]/20 text-xs font-semibold text-[#14231F] hover:bg-[#183D32] hover:text-white hover:border-[#183D32] transition-all"
                    >
                      View Notice <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
