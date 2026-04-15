"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (!token) {
      setError("Invalid or missing reset token.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to reset password");
      }

      setSuccess("Your password has been successfully reset! You can now log in.");
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="space-y-6 text-center animate-in fade-in zoom-in duration-500">
        <div className="flex justify-center">
          <CheckCircle2 className="w-16 h-16 text-emerald-400" />
        </div>
        <p className="text-emerald-300 font-medium leading-relaxed bg-emerald-950/30 p-4 rounded-2xl border border-emerald-900/50">
          {success}
        </p>
        <Link href="/login" className="w-full inline-block bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-300">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-slate-300 ml-1">New Password</label>
        <input 
          name="password" 
          type="password"
          placeholder="••••••••" 
          required 
          className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder-slate-600" 
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-slate-300 ml-1">Confirm New Password</label>
        <input 
          name="confirmPassword" 
          type="password"
          placeholder="••••••••" 
          required 
          className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder-slate-600" 
        />
      </div>
      
      <button 
        type="submit" 
        disabled={loading || !token}
        className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none transition-all flex justify-center items-center gap-2"
      >
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        {loading ? "Resetting..." : "Reset Password"}
      </button>
    </form>
  );
}

export default function ResetPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-400/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-fuchsia-400/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
      
      <div className="w-full max-w-sm bg-slate-900/40 backdrop-blur-3xl p-8 rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.2)] border border-white/10 z-10">
        <div className="text-center mb-8">
          <div className="mb-6 flex justify-center">
             <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 via-fuchsia-500 to-indigo-500 shadow-xl shadow-fuchsia-500/30 flex items-center justify-center text-white text-2xl font-extrabold">
                V
             </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">New Password</h1>
          <p className="text-slate-400 text-[15px]">Create a new secure password.</p>
        </div>

        <Suspense fallback={<div className="flex justify-center p-6"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>}>
          <ResetPasswordForm />
        </Suspense>

        <div className="mt-8 text-center">
          <Link href="/login" className="text-sm font-medium text-slate-400 hover:text-white hover:underline transition-colors block">
            ← Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}
