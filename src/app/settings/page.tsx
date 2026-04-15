"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { Settings as SettingsIcon, Bell, Lock, User, Palette, Shield, CreditCard, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

export default function SettingsPage() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [privateAccount, setPrivateAccount] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const isDarkMode = mounted ? theme === 'dark' : true;
  const handleDarkModeToggle = (v: boolean) => {
    setTheme(v ? 'dark' : 'light');
  };
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/users/me");
        if (res.ok) {
          const data = await res.json();
          setPrivateAccount(data.is_private || false);
        }
      } catch (error) {
        console.error("Failed to fetch settings", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handlePrivacyToggle = async (v: boolean) => {
    setPrivateAccount(v);
    try {
      const res = await fetch("/api/users/me/privacy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_private: v })
      });
      if (!res.ok) {
        setPrivateAccount(!v);
        toast.error("Failed to update privacy settings");
      } else {
        toast.success(v ? "Account is now private" : "Account is now public");
      }
    } catch (err) {
      setPrivateAccount(!v);
      toast.error("An error occurred");
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-slate-50/0 dark:bg-slate-950/0">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-600 to-slate-900 dark:from-slate-100 dark:to-slate-400">Settings</h2>
        </div>
        
        <div className="p-4 md:p-8 space-y-8 pb-32">
          
          {/* Account Settings */}
          <section className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/5 dark:shadow-black/20">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-xl">
                <User className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Account Info</h3>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800/50">
               <SettingsRow title="Personal Information" subtitle="Update your name, email, and bio" href="/profile" />
               <SettingsRow title="Change Password" subtitle="Ensure your account is using a secure password" href="/profile" />
               <SettingsRow title="Deactivate Account" subtitle="Temporarily disable your account" isDanger href="/settings/deactivate" />
            </div>
          </section>

          {/* Privacy & Safety */}
          <section className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/5 dark:shadow-black/20">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-xl">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Privacy & Safety</h3>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800/50">
               <ToggleRow title="Private Account" subtitle="Only approved followers can see your posts" state={privateAccount} setState={handlePrivacyToggle} />
               <SettingsRow title="Blocked Users" subtitle="Manage accounts you've blocked" href="/settings/blocked" />
               <SettingsRow title="Muted Accounts" subtitle="Manage accounts you've muted" href="/settings/muted" />
            </div>
          </section>

          {/* Preferences */}
          <section className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/5 dark:shadow-black/20">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2 bg-pink-100 dark:bg-pink-900/50 text-pink-600 dark:text-pink-400 rounded-xl">
                <Palette className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">App Preferences</h3>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800/50">
               <ToggleRow title="Push Notifications" subtitle="Receive alerts when you're not using the app" state={pushEnabled} setState={setPushEnabled} />
               <ToggleRow title="Dark Mode" subtitle="Switch between Light and Dark cosmic phases" state={isDarkMode} setState={handleDarkModeToggle} />
            </div>
          </section>

        </div>
      </div>
    </AppLayout>
  );
}

import Link from "next/link";

function SettingsRow({ title, subtitle, href = "#", isDanger = false }: { title: string, subtitle: string, href?: string, isDanger?: boolean }) {
  return (
    <Link href={href} className="p-5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors group">
      <div>
        <p className={`font-semibold text-[15px] ${isDanger ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'}`}>{title}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors" />
    </Link>
  );
}

function ToggleRow({ title, subtitle, state, setState }: { title: string, subtitle: string, state: boolean, setState: (v: boolean) => void }) {
  return (
    <div className="p-5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer" onClick={() => setState(!state)}>
      <div>
        <p className="font-semibold text-[15px] text-slate-800 dark:text-slate-200">{title}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <div className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${state ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
        <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 shadow-sm ${state ? 'translate-x-6' : 'translate-x-0'}`} />
      </div>
    </div>
  );
}
