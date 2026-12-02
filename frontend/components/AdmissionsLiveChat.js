"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Headphones } from "lucide-react";
import { usePathname } from "next/navigation";
import { apiRequest } from "../lib/api";

const SESSION_KEY = "jits_admissions_chat_session";
const VISITOR_KEY = "jits_admissions_chat_visitor";

export default function AdmissionsLiveChat() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [visitor, setVisitor] = useState({ name: "", email: "", phone: "" });
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    let id = window.localStorage.getItem(SESSION_KEY);
    if (!id || !/^[A-Za-z0-9_-]{16,100}$/.test(id)) {
      id = window.crypto?.randomUUID?.() || `jits_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      window.localStorage.setItem(SESSION_KEY, id);
    }
    setSessionId(id);
    try {
      const saved = JSON.parse(window.localStorage.getItem(VISITOR_KEY) || "null");
      if (saved?.name && saved?.email && saved?.phone) {
        setVisitor(saved);
        setDetailsSaved(true);
      }
    } catch {}
  }, []);

  async function loadMessages() {
    if (!sessionId) return;
    try {
      const result = await apiRequest(`/public/assistant-conversations/${encodeURIComponent(sessionId)}`);
      setMessages(Array.isArray(result.messages) ? result.messages : []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to refresh messages.");
    }
  }

  useEffect(() => {
    if (!open || !sessionId || !detailsSaved) return;
    loadMessages();
    const timer = window.setInterval(loadMessages, 3000);
    return () => window.clearInterval(timer);
  }, [open, sessionId, detailsSaved]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  function saveDetails(event) {
    event.preventDefault();
    const clean = {
      name: visitor.name.trim(),
      email: visitor.email.trim().toLowerCase(),
      phone: visitor.phone.trim()
    };
    if (clean.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email) || !/^[+0-9() -]{8,18}$/.test(clean.phone)) {
      setError("Please enter a valid name, email address and phone number.");
      return;
    }
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify(clean));
    setVisitor(clean);
    setDetailsSaved(true);
    setError("");
  }

  async function sendMessage(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || !sessionId || loading) return;
    setLoading(true);
    setError("");
    try {
      await apiRequest(`/public/assistant-conversations/${encodeURIComponent(sessionId)}/messages`, {
        method: "POST",
        body: JSON.stringify({ message, visitor })
      });
      setDraft("");
      await loadMessages();
    } catch (err) {
      setError(err.message || "Message could not be sent. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/portal") || pathname.startsWith("/faculty/dashboard") || pathname === "/login") return null;

  return (
    <div className="fixed bottom-5 right-5 z-[1200]">
      {open && (
        <section aria-label="JITS admissions live chat" className="mb-3 flex h-[min(620px,calc(100vh-110px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[#DCE4DD] bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-[#17372D] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><Headphones size={19}/></span>
              <div><p className="text-sm font-semibold">JITS Admissions</p><p className="mt-0.5 text-[11px] text-white/70">Live support from our team</p></div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close admissions chat" title="Close chat" className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7B875]"><X size={19}/></button>
          </header>
          {!detailsSaved ? (
            <form onSubmit={saveDetails} className="flex flex-1 flex-col justify-center gap-4 p-5">
              <div><h2 className="text-lg font-semibold text-[#17372D]">Let’s get you connected</h2><p className="mt-1 text-xs leading-5 text-[#718078]">Share your contact details so the admissions team can reply to your questions.</p></div>
              <label className="text-xs font-semibold text-[#34483D]">Full name<input required minLength={2} value={visitor.name} onChange={e=>setVisitor(v=>({...v,name:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-[#DDE4DD] px-3 py-3 text-sm outline-none focus:border-[#9B8358]" placeholder="Your name"/></label>
              <label className="text-xs font-semibold text-[#34483D]">Email address<input required type="email" value={visitor.email} onChange={e=>setVisitor(v=>({...v,email:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-[#DDE4DD] px-3 py-3 text-sm outline-none focus:border-[#9B8358]" placeholder="you@example.com"/></label>
              <label className="text-xs font-semibold text-[#34483D]">Mobile number<input required type="tel" value={visitor.phone} onChange={e=>setVisitor(v=>({...v,phone:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-[#DDE4DD] px-3 py-3 text-sm outline-none focus:border-[#9B8358]" placeholder="+91 98765 43210"/></label>
              {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
              <button className="rounded-xl bg-[#17372D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#244B3D]">Continue to chat</button>
            </form>
          ) : (
            <>
              <div className="border-b border-[#EDF0EA] bg-[#F8FAF6] px-4 py-3 text-[11px] leading-5 text-[#68766D]">Hi {visitor.name.split(" ")[0]}, send your question here. An admissions team member will reply in this chat.</div>
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAF7] p-4">
                {messages.length === 0 && <div className="rounded-xl border border-[#E5EAE3] bg-white p-4 text-xs leading-5 text-[#65736A]">Welcome to JITS. Ask us about admissions, programmes, eligibility or campus information. Our team will respond here.</div>}
                {messages.map((item, index) => (
                  <div key={`${item.createdAt || "m"}-${index}`} className={item.role === "user" ? "ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-[#17372D] px-3.5 py-3 text-white" : item.role === "staff" ? "mr-auto max-w-[88%] rounded-2xl rounded-bl-sm border border-[#E8DAB9] bg-[#FFF9EB] px-3.5 py-3 text-[#26352D]" : "mr-auto max-w-[88%] rounded-2xl rounded-bl-sm border border-[#E5EAE3] bg-white px-3.5 py-3 text-[#26352D]"}>
                    <p className="mb-1 text-[9px] font-bold uppercase tracking-wider opacity-60">{item.role === "user" ? "You" : item.role === "staff" ? (item.senderName || "Admissions Team") : "JITS Assistant"}</p>
                    <p className="whitespace-pre-wrap text-xs leading-5">{item.content}</p>
                    <p className="mt-1 text-right text-[9px] opacity-50">{item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : ""}</p>
                  </div>
                ))}
                <div ref={bottomRef}/>
              </div>
              {error && <p role="alert" className="px-4 pt-2 text-[11px] text-red-600">{error}</p>}
              <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-[#E7ECE5] bg-white p-3">
                <input value={draft} onChange={e=>setDraft(e.target.value)} maxLength={2000} placeholder="Type your message..." className="min-w-0 flex-1 rounded-xl bg-[#F3F6F1] px-4 py-3 text-xs outline-none focus:ring-1 focus:ring-[#9B8358]"/>
                <button disabled={!draft.trim() || loading} aria-label="Send message" className="grid h-11 w-11 place-items-center rounded-xl bg-[#17372D] text-white disabled:opacity-40">{loading?<Loader2 className="animate-spin" size={17}/>:<Send size={17}/>}</button>
              </form>
            </>
          )}
        </section>
      )}
      <button type="button" onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-label={open ? "Close admissions live chat" : "Open admissions live chat"} className="ml-auto flex items-center gap-2 rounded-full bg-[#C7A66A] px-5 py-4 text-xs font-bold uppercase tracking-wide text-[#14231F] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#D8B978]">
        {open ? <X size={17}/> : <MessageCircle size={18}/>}<span>{open ? "Close chat" : "Live admissions chat"}</span>
      </button>
    </div>
  );
}
