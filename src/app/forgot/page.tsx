"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";

export default function ForgotPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'password' | 'username'>('password');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");

    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, type: activeTab }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send email");
      }

      if (activeTab === 'password') {
        setSuccess('If an account exists for that email, a password reset link has been sent to your inbox.');
      } else {
        setSuccess('If an account exists for that email, your username has been sent to your inbox.');
      }

      if (data.previewUrl) {
        setPreviewUrl(data.previewUrl);
      } else {
        setPreviewUrl('');
      }
    } catch (err) {
      alert("Error sending email. Please check your .env credentials and server logs.");
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">Recovery</h1>
          <p className="text-slate-400 text-[15px]">Get back into your account.</p>
        </div>

        {/* Custom Tabs */}
        <div className="flex bg-slate-950/50 rounded-xl p-1 mb-8 border border-white/5">
          <button 
            type="button"
            onClick={() => { setActiveTab('password'); setSuccess(''); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'password' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Forgot Password
          </button>
          <button 
            type="button"
            onClick={() => { setActiveTab('username'); setSuccess(''); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'username' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Forgot Username
          </button>
        </div>

        {success ? (
          <div className="space-y-6 text-center animate-in fade-in zoom-in duration-500">
            <div className="flex justify-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-400" />
            </div>
            <div className="bg-emerald-950/30 p-4 rounded-2xl border border-emerald-900/50 flex flex-col gap-3">
              <p className="text-emerald-300 font-medium leading-relaxed">
                {success}
              </p>
              {previewUrl && (
                <a 
                  href={previewUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-block bg-emerald-900/40 text-emerald-300 border border-emerald-800 rounded-lg px-4 py-2 text-sm font-semibold hover:bg-emerald-800/50 hover:text-white transition-all w-fit mx-auto"
                >
                  View Mock Email ↗
                </a>
              )}
            </div>
            <ButtonBack />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-300">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Recovery Email Address</label>
              <input 
                name="email" 
                type="email"
                placeholder="m@example.com" 
                required 
                className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder-slate-600" 
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none transition-all flex justify-center items-center gap-2"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              {loading ? "Sending link..." : (activeTab === 'password' ? 'Reset Password' : 'Find Username')}
            </button>
          </form>
        )}

        {!success && <div className="mt-8 text-center"><ButtonBack /></div>}
      </div>
    </main>
  );
}

function ButtonBack() {
  return (
    <Link href="/login" className="text-sm font-medium text-slate-400 hover:text-white hover:underline transition-colors block">
      ← Back to Login
    </Link>
  );
}
