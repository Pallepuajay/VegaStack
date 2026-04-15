"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { ChevronLeft, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function DeactivateAccountPage() {
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleDeactivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/users/me/deactivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        toast.success("Account deactivated successfully");
        router.push("/login");
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to deactivate account");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-slate-50/0 dark:bg-slate-950/0">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3">
          <Link href="/settings" className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </Link>
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-600 to-slate-900 dark:from-slate-100 dark:to-slate-400">Deactivate Account</h2>
        </div>
        
        <div className="p-4 md:p-8 space-y-8 pb-32 max-w-2xl mx-auto w-full">
          <section className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-rose-100 dark:border-rose-900/30 rounded-3xl overflow-hidden shadow-xl shadow-rose-200/5 dark:shadow-rose-900/10">
            <div className="p-5 border-b border-rose-50 dark:border-rose-900/20 flex flex-col items-center justify-center py-10 gap-4 text-center">
              <div className="p-4 bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 rounded-full">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-2xl text-slate-900 dark:text-white">Deactivate your account?</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-md">
                Deactivating your account will hide your profile, posts, and interactions. You can reactivate it anytime by logging back in.
              </p>
            </div>
            <div className="p-6 bg-slate-50/50 dark:bg-slate-900/50">
              <form onSubmit={handleDeactivate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm your password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all text-slate-900 dark:text-white"
                    placeholder="Enter your password"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || !password}
                  className="w-full bg-rose-500 hover:bg-rose-600 disabled:opacity-50 disabled:hover:bg-rose-500 text-white font-semibold rounded-xl py-3 px-4 transition-colors shadow-lg shadow-rose-500/20"
                >
                  {isSubmitting ? "Deactivating..." : "Deactivate Account"}
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
