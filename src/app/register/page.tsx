"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Register() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");

  const reqs = {
    length: password.length >= 8,
    capital: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const isPasswordValid = Object.values(reqs).every(Boolean);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isPasswordValid) return;
    
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Failed to register");
      } else {
        router.push("/login?registered=true");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50/40 via-white to-blue-50/40 dark:from-slate-950 dark:via-indigo-950/20 dark:to-slate-950 p-4 font-sans relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
      <div className="absolute -left-20 top-1/2 w-72 h-72 bg-pink-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000" />

      <div className="w-full max-w-md bg-white/60 dark:bg-slate-900/60 backdrop-blur-3xl p-8 rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.06)] dark:shadow-black/50 border border-white/80 dark:border-slate-800 z-10">
        <div className="text-center mb-10">
          <div className="mb-6 flex justify-center">
             <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 via-fuchsia-500 to-indigo-500 shadow-xl shadow-fuchsia-500/30 flex items-center justify-center text-white text-2xl font-extrabold">
                V
             </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2">Create an account</h1>
          <p className="text-slate-500 dark:text-slate-400 text-[15px]">Join the future of social connection.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="p-4 text-sm font-medium text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400 rounded-2xl border border-rose-100 dark:border-rose-900/50">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">First Name</label>
              <input name="first_name" placeholder="John" required className="w-full bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Last Name</label>
              <input name="last_name" placeholder="Doe" required className="w-full bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white" />
            </div>
          </div>
          
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Username</label>
            <input name="username" placeholder="johndoe123" required minLength={3} maxLength={30} className="w-full bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Email</label>
            <input name="email" type="email" placeholder="m@example.com" required className="w-full bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white" />
          </div>
          
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Password</label>
            <input 
              name="password" 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white" 
            />
            {/* Password Strength Indicators */}
            {password.length > 0 && (
              <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl space-y-1.5 text-xs text-slate-500 shrink-0">
                <div className="flex items-center gap-2">
                  {reqs.length ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-slate-300" />}
                  <span>At least 8 characters</span>
                </div>
                <div className="flex items-center gap-2">
                  {reqs.capital ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-slate-300" />}
                  <span>One uppercase letter</span>
                </div>
                <div className="flex items-center gap-2">
                  {reqs.number ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-slate-300" />}
                  <span>One number</span>
                </div>
                <div className="flex items-center gap-2">
                  {reqs.special ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-slate-300" />}
                  <span>One special character (@, #, $, etc.)</span>
                </div>
              </div>
            )}
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !isPasswordValid || password.length === 0}
            className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none transition-all flex justify-center items-center gap-2"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div className="mt-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600 dark:text-blue-400 hover:underline">
            Log in here
          </Link>
        </div>
      </div>
    </main>
  );
}
