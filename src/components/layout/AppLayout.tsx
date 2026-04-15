"use client";

import React, { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, User, Users, Settings, LogOut, Bell, Bookmark, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { WhoToFollow } from "@/components/WhoToFollow";

interface AppLayoutProps {
  children: ReactNode;
  user?: any;
}

export function AppLayout({ children, user }: AppLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login'; // use window.location to strictly clear cache states
    } catch(err) {
      setLoggingOut(false);
    }
  };

  const navItems = [
    { name: "Home", href: "/", icon: Home, color: "text-blue-500 dark:text-blue-400", activeBg: "from-blue-500/10 to-transparent", hoverBg: "hover:bg-blue-50 dark:hover:bg-blue-900/20" },
    { name: "Explore", href: "/explore", icon: Users, color: "text-purple-500 dark:text-purple-400", activeBg: "from-purple-500/10 to-transparent", hoverBg: "hover:bg-purple-50 dark:hover:bg-purple-900/20" },
    { name: "Notifications", href: "/notifications", icon: Bell, color: "text-pink-500 dark:text-pink-400", activeBg: "from-pink-500/10 to-transparent", hoverBg: "hover:bg-pink-50 dark:hover:bg-pink-900/20" },
    { name: "Bookmarks", href: "/bookmarks", icon: Bookmark, color: "text-amber-500 dark:text-amber-400", activeBg: "from-amber-500/10 to-transparent", hoverBg: "hover:bg-amber-50 dark:hover:bg-amber-900/20" },
    { name: "Profile", href: "/profile", icon: User, color: "text-emerald-500 dark:text-emerald-400", activeBg: "from-emerald-500/10 to-transparent", hoverBg: "hover:bg-emerald-50 dark:hover:bg-emerald-900/20" },
    { name: "Settings", href: "/settings", icon: Settings, color: "text-slate-500 dark:text-slate-400", activeBg: "from-slate-500/10 to-transparent", hoverBg: "hover:bg-slate-50 dark:hover:bg-slate-900/20" },
  ];

  return (
    <div className="min-h-screen bg-transparent flex justify-center">
      <div className="w-full max-w-7xl flex gap-6 px-0 sm:px-4 lg:px-8">
        {/* Left Sidebar */}
        <aside className="w-64 hidden md:flex flex-col p-6 sticky top-0 h-screen overflow-y-auto no-scrollbar">
          <div className="mb-8 px-2">
            <h1 className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-br from-rose-500 via-fuchsia-500 to-indigo-500 dark:from-rose-400 dark:to-indigo-400 tracking-tight flex items-center gap-3 drop-shadow-sm">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-500 to-indigo-500 shadow-lg shadow-fuchsia-500/30 flex items-center justify-center text-white text-lg">
                V
              </div>
              VegaConnect
            </h1>
          </div>
          
          <nav className="flex-1 space-y-2.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-4 px-4 py-3.5 rounded-2xl font-semibold transition-all duration-300 group relative overflow-hidden",
                    isActive
                      ? `bg-white dark:bg-slate-900 shadow-xl shadow-black/5 border border-slate-100 dark:border-slate-800 translate-x-1 ${item.color}`
                      : `text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 ${item.hoverBg}`
                  )}
                >
                  {isActive && <div className={cn("absolute inset-0 bg-gradient-to-r opacity-50", item.activeBg)} />}
                  <Icon
                    className={cn(
                      "w-6 h-6 transition-all duration-300 group-hover:scale-110 relative z-10",
                      isActive ? "drop-shadow-sm" : `group-hover:${item.color.split(' ')[0]}`
                    )}
                  />
                  <span className="text-[17px] tracking-wide relative z-10">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-8 flex items-center gap-4 w-full px-4 py-3.5 rounded-2xl font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all duration-300 group disabled:opacity-50"
          >
            {loggingOut ? <Loader2 className="w-6 h-6 animate-spin" /> : <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform drop-shadow-sm text-rose-500/80" />}
            <span className="text-[17px] tracking-wide">{loggingOut ? "Logging out..." : "Logout"}</span>
          </button>
        </aside>

        {/* Mobile Navigation Bar */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-800/50 z-50 flex justify-around p-3 pb-safe">
          {navItems.slice(0, 5).map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "p-3 rounded-2xl transition-all duration-300",
                  isActive
                    ? `bg-white dark:bg-slate-900 shadow-sm shadow-black/5 ${item.color}`
                    : `text-slate-400 hover:text-slate-900 dark:text-slate-500 ${item.hoverBg}`
                )}
              >
                <Icon className={cn("w-6 h-6", isActive && "drop-shadow-sm")} />
              </Link>
            );
          })}
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 md:my-6 bg-white/70 dark:bg-slate-900/50 backdrop-blur-2xl md:rounded-[2.5rem] shadow-2xl shadow-indigo-500/5 dark:shadow-black/50 border border-white dark:border-slate-800/80 overflow-hidden relative pb-20 md:pb-0 z-10">
          {children}
        </main>

        {/* Right Sidebar (Extras) */}
        <aside className="w-[22rem] hidden xl:block py-6 pr-2 sticky top-0 h-screen overflow-y-auto no-scrollbar">
          <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-5 shadow-xl shadow-indigo-500/5 border border-white dark:border-slate-800/50 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500">
            <h3 className="font-extrabold text-lg mb-5 text-slate-800 dark:text-slate-200 tracking-tight">Suggested for you</h3>
            
            <WhoToFollow />

            <Link href="/explore" className="inline-block mt-4 w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20 text-blue-600 dark:text-blue-400 font-semibold hover:from-blue-500/20 hover:to-indigo-500/20 transition-all duration-300">
              Explore more
            </Link>
          </div>

          
          <div className="mt-8 px-2 flex flex-wrap gap-x-3 gap-y-1.5 text-[13px] text-slate-400/80 font-medium">
            <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Cookie Policy</a>
            <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Accessibility</a>
            <span className="w-full mt-2">© 2026 VegaConnect</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
