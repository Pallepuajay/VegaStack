"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Failed to login");
      } else {
        router.push("/");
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
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-fuchsia-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
      
      <div className="w-full max-w-sm bg-white/60 dark:bg-slate-900/60 backdrop-blur-3xl p-8 rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.06)] dark:shadow-black/50 border border-white/80 dark:border-slate-800 z-10">
        <div className="text-center mb-10">
          <div className="mb-6 flex justify-center">
             <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 via-fuchsia-500 to-indigo-500 shadow-xl shadow-fuchsia-500/30 flex items-center justify-center text-white text-2xl font-extrabold">
                V
             </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2">Welcome Back</h1>
          <p className="text-slate-500 dark:text-slate-400 text-[15px]">Sign into your VegaConnect account.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="p-4 text-sm font-medium text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400 rounded-2xl border border-rose-100 dark:border-rose-900/50">{error}</div>}
          
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Email or Username</label>
            <input name="loginId" placeholder="johndoe123" required className="w-full bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white" />
          </div>
          
          <div className="space-y-1.5">
            <div className="flex justify-between items-center ml-1">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
              <Link href="/forgot" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium">Forgot details?</Link>
            </div>
            <input name="password" type="password" required className="w-full bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white" />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none transition-all flex justify-center items-center gap-2"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            {loading ? "Logging in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
          Don't have an account?{" "}
          <Link href="/register" className="text-blue-600 dark:text-blue-400 hover:underline">
            Sign up here
          </Link>
        </div>
      </div>
    </main>
  );
}
