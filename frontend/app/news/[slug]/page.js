"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { 
  ArrowLeft, Calendar, FileText, Download, 
  Printer, Share2, CheckCircle2, AlertCircle, Building2
} from "lucide-react";
import { apiRequest } from "../../../lib/api";

const fallbackNoticesMap = {
  "end-semester-regular-exam-timetable-2024": {
    title: "B.Tech II, III & IV Year End-Semester Regular & Supplementary Exam Timetable",
    category: "examination",
    refNumber: "JITS/EB/2024/CIR-148",
    date: "2024-11-20T00:00:00.000Z",
    isUrgent: true,
    summary: "Detailed branch-wise examination schedule, hall ticket download instructions, and university examination center guidelines.",
    body: [
      "All students of B.Tech II, III, and IV Years (Regular & Supplementary) are hereby informed that the university end-semester examinations will commence from December 12, 2024.",
      "The examinations will be conducted in two shifts: Morning Shift (10:00 AM to 01:00 PM) and Afternoon Shift (02:00 PM to 05:00 PM) in designated examination halls on campus.",
      "Key Instructions for Candidates:",
      "1. Hall tickets will be issued through the college examination branch starting December 05, 2024, subject to clearance of tuition dues and minimum 75% attendance.",
      "2. Electronic gadgets, smart watches, and programmable calculators are strictly prohibited inside the examination halls.",
      "3. Students must report to their respective exam halls at least 20 minutes before the commencement of the exam.",
      "For any queries regarding clash of supplementary papers or roll number verification, contact the Examination Branch Officer immediately."
    ]
  },
  "amazon-super-dream-campus-hiring-drive": {
    title: "Amazon Campus Recruitment Drive for SDE-1 (Batch of 2025)",
    category: "placements",
    refNumber: "JITS/T&P/2024/DRIVE-38",
    date: "2024-11-18T00:00:00.000Z",
    isUrgent: true,
    summary: "Eligible branches: CSE, AI&ML, ECE with CGPA 7.5 and above. Online coding assessment registration deadline is Nov 26.",
    body: [
      "The Training & Placement Cell is pleased to announce that Amazon will be conducting an on-campus Super Dream hiring drive for the position of Software Development Engineer (SDE-1) with a package of 44.0 LPA.",
      "Eligibility Criteria:",
      "• B.Tech Final Year (CSE, AI&ML, ECE) graduating in 2025.",
      "• Minimum aggregate CGPA of 7.5 or 70% with no active backlogs.",
      "Hiring Rounds:",
      "1. Online Proctored Coding & DSA Assessment (90 minutes, 2 coding problems + debugging).",
      "2. Technical Interview Round 1 (Data Structures, Algorithms, Problem Solving).",
      "3. Technical Interview Round 2 (System Design, OS, DBMS, Computer Networks).",
      "4. Bar Raiser Round & Amazon Leadership Principles Evaluation.",
      "Interested and eligible students must register on the placement portal on or before November 26, 2024, 5:00 PM."
    ]
  }
};

export default function NoticeDetailPage() {
  const params = useParams();
  const slug = params?.slug;

  const [notice, setNotice] = useState(fallbackNoticesMap[slug] || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    apiRequest(`/notices/${slug}`)
      .then(res => {
        if (active && res?.notice) {
          setNotice(res.notice);
        }
      })
      .catch(() => {
        // Fallback already pre-selected
      });
    return () => { active = false; };
  }, [slug]);

  if (!notice) {
    return (
      <main className="bg-[#F7F6F0] min-h-screen py-24 text-center">
        <div className="container-wide max-w-xl mx-auto bg-white p-12 rounded-2xl border border-[#14231F]/10 shadow-soft">
          <FileText className="h-12 w-12 mx-auto text-muted" />
          <h1 className="mt-4 text-2xl font-bold text-ink">Circular Not Found</h1>
          <p className="mt-2 text-sm text-muted">The requested notice may have been archived or updated.</p>
          <Link
            href="/news"
            className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#183D32] text-white text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Notice Board
          </Link>
        </div>
      </main>
    );
  }

  const formattedDate = new Date(notice.date || Date.now()).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <main className="bg-[#F7F6F0] text-[#14231F] min-h-screen py-16">
      <div className="container-wide max-w-4xl">
        {/* Back link */}
        <Link 
          href="/news"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-ink transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> Back to All Notices
        </Link>

        {/* Official Letterhead Container */}
        <article className="rounded-2xl bg-white border border-[#14231F]/15 shadow-soft overflow-hidden">
          {/* Institutional Header */}
          <div className="bg-[#183D32] text-white p-8 md:p-10 border-b border-[#C7A66A]/30">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center border border-[#C7A66A] text-[#C7A66A] text-sm font-bold">
                  JITS
                </span>
                <div>
                  <h3 className="font-bold text-sm tracking-wide">Jayamukhi Institute of Technological Sciences</h3>
                  <p className="text-[11px] text-white/60">Office of Academic & Administrative Affairs</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded bg-[#C7A66A] text-[#14231F] text-xs font-bold uppercase tracking-wider">
                Official Circular
              </span>
            </div>
          </div>

          {/* Document Metadata Bar */}
          <div className="p-6 md:p-8 bg-[#F7F6F0]/60 border-b border-[#14231F]/10 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-mono text-muted">
                <strong className="text-ink">Ref:</strong> {notice.refNumber || "JITS/OFFICE/CIR"}
              </span>
              <span className="text-muted">•</span>
              <span className="text-muted flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {formattedDate}
              </span>
              <span className="text-muted">•</span>
              <span className="px-2.5 py-0.5 rounded font-bold uppercase text-[10px] bg-[#DCE8DF] text-[#183D32]">
                {notice.category}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#14231F]/20 text-[11px] font-semibold text-ink hover:bg-white"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
            </div>
          </div>

          {/* Document Content */}
          <div className="p-8 md:p-12 space-y-6">
            <h1 className="text-2xl md:text-3xl font-bold text-[#14231F] leading-tight">
              {notice.title}
            </h1>

            {notice.summary && (
              <div className="p-4 rounded-xl bg-[#DCE8DF]/40 border-l-4 border-[#183D32] text-xs sm:text-sm text-ink leading-relaxed font-medium">
                {notice.summary}
              </div>
            )}

            <div className="space-y-4 text-sm sm:text-base text-[#14231F]/85 leading-relaxed pt-4 border-t border-[#14231F]/10">
              {Array.isArray(notice.body) ? (
                notice.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))
              ) : (
                <p>{notice.content || notice.summary}</p>
              )}
            </div>

            {/* Official Sign-off */}
            <div className="mt-12 pt-8 border-t border-[#14231F]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-muted">
              <div>
                <p className="font-bold text-ink">By Order of the Principal</p>
                <p>JITS Narsampet, Warangal District</p>
                <p className="text-[11px] mt-0.5">Accredited by NBA & NAAC | Affiliated to JNTUH</p>
              </div>
              <div className="p-4 rounded-xl border border-[#14231F]/10 bg-[#F7F6F0] text-center">
                <span className="text-[11px] font-bold text-[#183D32] block">OFFICIAL COPY</span>
                <span className="text-[10px] text-muted">Digitally Verified</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
