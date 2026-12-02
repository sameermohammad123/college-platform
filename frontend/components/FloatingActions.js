"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  MessageSquare, Phone, X, MapPin, Sparkles, CheckCircle2,
  ArrowRight, Send, Bot, GraduationCap, Loader2, RotateCcw,
  ChevronLeft, Building2
} from "lucide-react";
import { apiRequest } from "../lib/api";

const HELLO = {
  role: "assistant",
  content: "Hello! I’m the JITS website assistant. Ask me about academics, admissions, placements, faculty or campus life. I’ll guide you using the information available on this website."
};

const SUGGESTIONS = [
  "Where is the JITS campus located?",
  "How can I explore campus facilities?",
  "Where can I find notices and events?"
];

export default function FloatingActions() {
  const [view, setView] = useState(null);
  const panelRootRef = useRef(null);
  const [aiMessages, setAiMessages] = useState([HELLO]);
  const [liveMessages, setLiveMessages] = useState([{ role: "assistant", content: "You are now connected to JITS Admissions Live Chat. Send your admission-related question and our team will reply here." }]);
  const messages = view === "live-chat" ? liveMessages : aiMessages;
  const setMessages = view === "live-chat" ? setLiveMessages : setAiMessages;
  const [sessionId, setSessionId] = useState("");
  const [visitorDetails, setVisitorDetails] = useState({ name: "", email: "", phone: "" });
  const [contactVerified, setContactVerified] = useState(false);
  const [contactError, setContactError] = useState("");
  const [draft, setDraft] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  
  const [chatError, setChatError] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", course: "CSE", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (view !== "menu") return;
    const closeOnOutsideClick = (event) => {
      if (panelRootRef.current && !panelRootRef.current.contains(event.target)) setView(null);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [view]);

  useEffect(() => {
    let id = window.sessionStorage.getItem("jits_chat_session");
    if (!id) {
      id = window.crypto?.randomUUID?.() || `jits-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      window.sessionStorage.setItem("jits_chat_session", id);
    }
    setSessionId(id);
    try {
      const saved = JSON.parse(window.sessionStorage.getItem("jits_chat_visitor") || "null");
      if (saved?.name && saved?.email && saved?.phone) { setVisitorDetails(saved); setContactVerified(true); }
    } catch {}
  }, []);

  useEffect(() => {
    if (view !== "live-chat" || !sessionId || !contactVerified) return;
    let active = true;
    const syncThread = async () => {
      try {
        const result = await apiRequest(`/public/assistant-conversations/${encodeURIComponent(sessionId)}`);
        if (active && Array.isArray(result.messages) && result.messages.length) {
          setLiveMessages([{ role: "assistant", content: "You are now connected to JITS Admissions Live Chat. Send your admission-related question and our team will reply here." }, ...result.messages.map(({ role, content }) => ({ role: role === "staff" ? "staff" : role, content }))]);
        }
      } catch {}
    };
    syncThread();
    const timer = setInterval(syncThread, 2500);
    return () => { active = false; clearInterval(timer); };
  }, [view, sessionId, contactVerified]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, chatLoading]);

  function saveContactDetails() {
    const name = visitorDetails.name.trim();
    const email = visitorDetails.email.trim().toLowerCase();
    const phone = visitorDetails.phone.trim();
    if (name.length < 2) return setContactError("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setContactError("Please enter a valid email address.");
    if (!/^[+0-9() -]{8,18}$/.test(phone)) return setContactError("Please enter a valid phone number.");
    const details = { name, email, phone };
    setVisitorDetails(details);
    window.sessionStorage.setItem("jits_chat_visitor", JSON.stringify(details));
    setContactVerified(true);
    setContactError("");
  }

  async function sendMessage(text = draft) {
    const question = text.trim();
    if (!question || chatLoading) return;
    if (!contactVerified) { setChatError("Please provide your name, email and phone number to start chatting."); return; }
    const activeSessionId = sessionId || window.sessionStorage.getItem("jits_chat_session") || (window.crypto?.randomUUID?.() || `jits-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    window.sessionStorage.setItem("jits_chat_session", activeSessionId);
    setSessionId(activeSessionId);
    setMessages((current) => [...current, { role: "user", content: question }]);
    setDraft("");
    setChatError("");
    setChatLoading(true);
    try {
      if (view === "live-chat") {
        await apiRequest(`/public/assistant-conversations/${encodeURIComponent(activeSessionId)}/messages`, {
          method: "POST",
          body: JSON.stringify({ message: question, visitor: visitorDetails })
        });
        const result = await apiRequest(`/public/assistant-conversations/${encodeURIComponent(activeSessionId)}`);
        setLiveMessages([{ role: "assistant", content: "You are now connected to JITS Admissions Live Chat. Our team will reply here." }, ...(result.messages || []).map(({ role, content }) => ({ role: role === "staff" ? "staff" : role, content }))]);
        return;
      }
      const result = await apiRequest("/public/assistant", {
        method: "POST",
        body: JSON.stringify({
          message: question,
          sessionId: activeSessionId,
          visitor: visitorDetails,
          history: messages.slice(-8).map(({ role, content }) => ({ role, content }))
        })
      });
      setAiMessages((current) => [...current, { role: "assistant", content: result.answer }]);
    } catch (error) {
      setChatError(error.message || "Unable to reach the assistant. Please try again.");
    } finally {
      setChatLoading(false);
      inputRef.current?.focus();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    try {
      await apiRequest("/public/enquiries", {
        method: "POST",
        body: JSON.stringify(formData)
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err.message || "Your enquiry could not be submitted. Please try again or call the campus helpline.");
    } finally {
      setSubmitting(false);
    }
  }

  function closePanel() {
    setView(null);
    setSubmitted(false);
    setErrorMsg("");
  }

  return (
    <>
      <div ref={panelRootRef} className="fixed bottom-6 right-6 z-[1200] flex flex-col items-end gap-3">
        {view === "menu" && (
          <div className="w-[min(340px,calc(100vw-32px))] overflow-hidden rounded-[24px] border border-[#D9D7CE] bg-white p-3 shadow-[0_24px_80px_rgba(15,35,29,.22)] animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="rounded-[18px] bg-[#15372E] p-4 text-white">
              <div className="flex items-center gap-2 text-[#D7B875]">
                <Sparkles className="h-4 w-4" />
                <span className="text-[10px] font-bold uppercase tracking-[.2em]">JITS Student & Visitor Support</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold">How can we help you?</h3>
              <p className="mt-1 text-xs leading-5 text-white/70">Get guidance, send an enquiry or contact our campus.</p>
            </div>
            <div className="mt-2 grid gap-1">
              <button onClick={() => setView("assistant")} className="flex items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-[#F3F5F1]">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#15372E] text-[#D7B875]"><Bot className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm text-[#182820]">JITS Smart Assistant</strong><small className="text-xs text-[#748078]">Basic JITS information and website help</small></span>
                <ArrowRight className="h-4 w-4 text-[#A98A4F]" />
              </button>
              <button onClick={() => setView("live-chat")} className="flex items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-[#F3F5F1]">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#15372E] text-[#D7B875]"><MessageSquare className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm text-[#182820]">Live Admissions Chat</strong><small className="text-xs text-[#748078]">Message the admissions team directly</small></span>
                <ArrowRight className="h-4 w-4 text-[#A98A4F]" />
              </button>
              <button onClick={() => { setView("enquiry"); setSubmitted(false); }} className="flex items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-[#F3F5F1]">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F2E8D2] text-[#80612C]"><MessageSquare className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm text-[#182820]">Admission Enquiry</strong><small className="text-xs text-[#748078]">Send your details to the college team</small></span>
                <ArrowRight className="h-4 w-4 text-[#A98A4F]" />
              </button>
              <Link href="/placements" onClick={closePanel} className="flex items-center gap-3 rounded-2xl p-3 transition hover:bg-[#F3F5F1]">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F3F5F1] text-[#15372E]"><GraduationCap className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm text-[#182820]">Placement Highlights</strong><small className="text-xs text-[#748078]">Explore placements & career support</small></span>
                <ArrowRight className="h-4 w-4 text-[#A98A4F]" />
              </Link>
              <Link href="/gallery" onClick={closePanel} className="flex items-center gap-3 rounded-2xl p-3 transition hover:bg-[#F3F5F1]">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F3F5F1] text-[#15372E]"><MapPin className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm text-[#182820]">Campus Showcase</strong><small className="text-xs text-[#748078]">Explore labs and campus facilities</small></span>
                <ArrowRight className="h-4 w-4 text-[#A98A4F]" />
              </Link>
              <a href="tel:+918718223456" className="mt-1 flex items-center gap-3 border-t border-[#E8E7E0] px-3 pt-3 pb-2">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#D2B16D] text-[#18372E]"><Phone className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm text-[#182820]">Call Campus Helpline</strong><small className="text-xs text-[#748078]">+91 8718-223456</small></span>
                <ArrowRight className="h-4 w-4 text-[#A98A4F]" />
              </a>
            </div>
          </div>
        )}

        {(view === "assistant" || view === "live-chat") && (
          <section className="flex h-[min(620px,calc(100vh-112px))] w-[min(390px,calc(100vw-28px))] flex-col overflow-hidden rounded-[26px] border border-[#D9D7CE] bg-[#FBFAF7] shadow-[0_24px_80px_rgba(15,35,29,.25)] animate-in fade-in slide-in-from-bottom-3 duration-200" aria-label={view === "live-chat" ? "JITS Admissions Live Chat" : "JITS Smart Assistant"}>
            <header className="flex items-center gap-3 bg-[#15372E] px-4 py-4 text-white">
              <button onClick={() => setView("menu")} aria-label="Back to support menu" className="rounded-full p-1.5 text-white/80 hover:bg-white/10"><ChevronLeft className="h-5 w-5" /></button>
              <div className="grid h-10 w-10 place-items-center rounded-2xl border border-[#D7B875]/40 bg-white/10 text-[#D7B875]"><Bot className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">{view === "live-chat" ? "Admissions Live Chat" : "JITS Smart Assistant"}</h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-white/65"><span className="h-1.5 w-1.5 rounded-full bg-[#8CC49A]" /> {view === "live-chat" ? "Admissions team support" : "Automated basic information"}</p>
              </div>
              <button onClick={() => setMessages(view === "live-chat" ? [{ role: "assistant", content: "Start a new message to the JITS admissions team." }] : [HELLO])} title="Start a new conversation" className="rounded-full p-2 text-white/75 hover:bg-white/10"><RotateCcw className="h-4 w-4" /></button>
              <button onClick={closePanel} aria-label="Close assistant" className="rounded-full p-2 text-white/75 hover:bg-white/10"><X className="h-4 w-4" /></button>
            </header>
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              <div className="rounded-2xl border border-[#E9E4D8] bg-white p-3 text-[11px] leading-5 text-[#68756D]">
                <div className="mb-1 flex items-center gap-2 font-semibold text-[#A17D3F]"><Building2 className="h-3.5 w-3.5" /> Official JITS website guide</div>
                {view === "live-chat" ? "This is a direct chat with the JITS admissions team. Ask about admissions, fees, eligibility, courses or seats." : "I answer basic JITS and website questions. For course-specific doubts, admission guidance, fees, eligibility or scholarships, please open Live Admissions Chat."}
              </div>
              {messages.map((item, index) => (
                <div key={index} className={item.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div className={item.role === "user" ? "max-w-[85%] rounded-2xl rounded-br-md bg-[#15372E] px-3.5 py-3 text-xs leading-5 text-white" : item.role === "staff" ? "max-w-[88%] rounded-2xl rounded-bl-md border border-[#D8C49A] bg-[#FFF9EA] px-3.5 py-3 text-xs leading-5 text-[#26352D] shadow-sm" : "max-w-[88%] rounded-2xl rounded-bl-md border border-[#E7E5DD] bg-white px-3.5 py-3 text-xs leading-5 text-[#26352D] shadow-sm"}>
                    {item.role === "staff" ? <span className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-[#9A773A]">Admissions team</span> : null}{item.content}
                  </div>
                </div>
              ))}
              {chatLoading && <div className="flex justify-start"><div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-xs text-[#68756D] shadow-sm"><Loader2 className="h-4 w-4 animate-spin text-[#A17D3F]" /> Checking JITS information…</div></div>}
              {chatError && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{chatError}</div>}
              {contactVerified && messages.length === 1 && <div className="space-y-2 pt-1">{SUGGESTIONS.map((suggestion) => <button key={suggestion} onClick={() => sendMessage(suggestion)} className="block w-full rounded-full border border-[#DCD9CF] bg-white px-3 py-2.5 text-left text-[11px] font-medium text-[#385147] transition hover:border-[#B99A5C] hover:bg-[#F5F1E8]">{suggestion}</button>)}</div>}
              <div ref={bottomRef} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="border-t border-[#E6E3DA] bg-white p-3">
              {!contactVerified ? (
                <div className="mb-2 rounded-2xl border border-[#D8C49A] bg-[#FFF9EA] p-3">
                  <p className="text-xs font-semibold text-[#314238]">Before you start chatting</p>
                  <p className="mt-1 text-[10px] leading-4 text-[#68756D]">Please provide your contact details. All three fields are required for both JITS AI Assistant and Admissions Live Chat.</p>
                  <div className="mt-3 grid gap-2">
                    <input required aria-label="Your full name" value={visitorDetails.name} onChange={e=>setVisitorDetails({...visitorDetails,name:e.target.value})} placeholder="Full name *" maxLength={120} autoComplete="name" className="min-w-0 rounded-lg border border-[#E2DED3] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#B99A5C]"/>
                    <input required aria-label="Your email" type="email" value={visitorDetails.email} onChange={e=>setVisitorDetails({...visitorDetails,email:e.target.value})} placeholder="Email address *" maxLength={160} autoComplete="email" className="min-w-0 rounded-lg border border-[#E2DED3] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#B99A5C]"/>
                    <input required aria-label="Your phone" type="tel" pattern="[+0-9() -]{8,18}" value={visitorDetails.phone} onChange={e=>setVisitorDetails({...visitorDetails,phone:e.target.value})} placeholder="Phone number *" maxLength={30} autoComplete="tel" className="min-w-0 rounded-lg border border-[#E2DED3] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#B99A5C]"/>
                    {contactError && <p role="alert" className="text-[10px] text-red-700">{contactError}</p>}
                    <button type="button" onClick={saveContactDetails} className="w-full rounded-full bg-[#15372E] px-4 py-2.5 text-xs font-semibold text-white">Save details & start chatting</button>
                  </div>
                  <p className="mt-2 text-[9px] text-[#929A92]">Your details are used by JITS to respond to your query.</p>
                </div>
              ) : (
                <div className="mb-2 flex items-center justify-between rounded-xl border border-[#DCE7DC] bg-[#F4F8F2] px-3 py-2">
                  <span className="text-[10px] font-semibold text-[#365744]">Contact details saved · {visitorDetails.name}</span>
                  <button type="button" onClick={()=>{setContactVerified(false);setContactError("");}} className="text-[10px] font-semibold text-[#8A6B32]">Edit</button>
                </div>
              )}
              <div className="flex items-center gap-2 rounded-full border border-[#DCD9CF] bg-[#FBFAF7] p-1.5 pl-4 focus-within:border-[#B99A5C]">
                <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} disabled={!contactVerified} placeholder={!contactVerified ? "Enter contact details to start…" : view === "live-chat" ? "Message admissions staff…" : "Ask a JITS website question…"} maxLength={1200} className="min-w-0 flex-1 bg-transparent py-2 text-xs text-[#24362D] outline-none placeholder:text-[#9AA29B] disabled:cursor-not-allowed disabled:opacity-50" />
                <button type="submit" disabled={!contactVerified || !draft.trim() || chatLoading} aria-label="Send message" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#15372E] text-[#D7B875] transition hover:bg-[#244C3F] disabled:cursor-not-allowed disabled:opacity-40"><Send className="h-4 w-4" /></button>
              </div>
              <p className="mt-2 text-center text-[9px] text-[#929A92]">{view === "live-chat" ? "Messages go directly to admissions staff. Replies refresh automatically." : "Need admission, course or fee details? Use Live Admissions Chat from the support menu."}</p>
            </form>
          </section>
        )}

        {view === "enquiry" && (
          <section className="max-h-[min(680px,calc(100vh-112px))] w-[min(420px,calc(100vw-28px))] overflow-y-auto rounded-[26px] border border-[#D9D7CE] bg-white p-5 shadow-[0_24px_80px_rgba(15,35,29,.25)] animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#A17D3F]">JITS Admissions</span>
                <h3 className="mt-1 text-xl font-semibold text-[#172B23]">Quick Enquiry</h3>
                <p className="mt-1 text-xs text-[#748078]">Share your details and the college team can assist you.</p>
              </div>
              <button onClick={closePanel} aria-label="Close enquiry form" className="rounded-full p-2 text-[#657168] hover:bg-[#F2F3EF]"><X className="h-5 w-5" /></button>
            </div>
            {submitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700"><CheckCircle2 className="h-7 w-7" /></div>
                <h4 className="mt-4 text-lg font-semibold text-[#172B23]">Enquiry received</h4>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-[#748078]">Thank you. Your enquiry has been saved. The admissions team can follow up using the contact details you provided.</p>
                <button onClick={closePanel} className="mt-5 rounded-full bg-[#15372E] px-6 py-2.5 text-xs font-semibold text-white">Done</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <label className="block text-xs font-semibold text-[#314238]">Full name<input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Your full name" className="mt-1.5 w-full rounded-xl border border-[#DCDDD5] px-3.5 py-3 text-xs outline-none transition focus:border-[#B99A5C]" /></label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs font-semibold text-[#314238]">Email<input required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="Email address" className="mt-1.5 w-full min-w-0 rounded-xl border border-[#DCDDD5] px-3 py-3 text-xs outline-none focus:border-[#B99A5C]" /></label>
                  <label className="block text-xs font-semibold text-[#314238]">Phone<input required type="tel" pattern="[+0-9() -]{8,18}" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="Phone number" className="mt-1.5 w-full min-w-0 rounded-xl border border-[#DCDDD5] px-3 py-3 text-xs outline-none focus:border-[#B99A5C]" /></label>
                </div>
                <label className="block text-xs font-semibold text-[#314238]">Interested programme<select value={formData.course} onChange={(e) => setFormData({ ...formData, course: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#DCDDD5] bg-white px-3.5 py-3 text-xs outline-none focus:border-[#B99A5C]"><option value="CSE">B.Tech – Computer Science & Engineering</option><option value="CSE-AIML">B.Tech – CSE (AI & ML)</option><option value="ECE">B.Tech – Electronics & Communication</option><option value="EEE">B.Tech – Electrical & Electronics</option><option value="MECH">B.Tech – Mechanical Engineering</option><option value="CIVIL">B.Tech – Civil Engineering</option><option value="Other">Other / Need guidance</option></select></label>
                <label className="block text-xs font-semibold text-[#314238]">How can we help?<textarea rows={3} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder="Write your question (optional)" className="mt-1.5 w-full resize-y rounded-xl border border-[#DCDDD5] px-3.5 py-3 text-xs outline-none focus:border-[#B99A5C]" /></label>
                {errorMsg && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{errorMsg}</p>}
                <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#15372E] px-4 py-3.5 text-xs font-semibold text-white transition hover:bg-[#244C3F] disabled:opacity-60">{submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending enquiry…</> : <>Submit enquiry <Send className="h-3.5 w-3.5 text-[#D7B875]" /></>}</button>
                <a href="tel:+918718223456" className="flex items-center justify-center gap-2 py-1 text-xs font-medium text-[#53675B]"><Phone className="h-3.5 w-3.5" /> Prefer to call? +91 8718-223456</a>
              </form>
            )}
          </section>
        )}

        <button
          onClick={() => setView(view ? null : "menu")}
          aria-label={view ? "Close JITS support" : "Open JITS support"}
          aria-expanded={Boolean(view)}
          className="group relative grid h-14 w-14 place-items-center rounded-full border border-[#D7B875]/50 bg-[#15372E] text-[#D7B875] shadow-[0_12px_32px_rgba(15,35,29,.25)] transition duration-200 hover:scale-105 hover:bg-[#244C3F] active:scale-95"
        >
          {view ? <X className="h-6 w-6 text-white" /> : <><MessageSquare className="h-6 w-6 transition group-hover:scale-110" /><span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#F7F6F1] bg-[#D7B875]" /></>}
        </button>
      </div>
    </>
  );
}
