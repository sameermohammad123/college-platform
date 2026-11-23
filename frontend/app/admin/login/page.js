"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "../../../lib/api";

export default function AdminLogin() {
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [error,setError] = useState(""); const [loading,setLoading] = useState(false); const router = useRouter();
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError("");
    try { const data = await apiRequest("/auth/login",{method:"POST",body:JSON.stringify({email,password})}); localStorage.setItem("jits_admin_token",data.token); localStorage.setItem("jits_admin_user",JSON.stringify(data.admin)); router.push("/admin"); }
    catch(err) { setError(err.message); } finally { setLoading(false); }
  }
  return <main className="grid min-h-screen place-items-center px-6 pt-24"><div className="w-full max-w-md bg-white p-9 shadow-soft"><Link href="/" className="eyebrow text-[#8A7047]">← Back to JITS website</Link><p className="eyebrow mt-12 text-[#8A7047]">Administration portal</p><h1 className="mt-4 text-4xl tracking-tight">Welcome back.</h1><p className="mt-3 text-sm text-muted">Sign in to manage website content.</p><form onSubmit={submit} className="mt-9 space-y-6"><label className="block text-xs font-semibold">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border-b border-[#C9CEC5] py-3 text-sm outline-none focus:border-[#987C4E]"/></label><label className="block text-xs font-semibold">Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full border-b border-[#C9CEC5] py-3 text-sm outline-none focus:border-[#987C4E]"/></label>{error && <p className="text-sm text-red-700">{error}</p>}<button disabled={loading} className="w-full bg-forest py-4 text-xs font-bold uppercase tracking-widest text-white">{loading?"Signing in...":"Sign in"}</button></form></div></main>;
}
