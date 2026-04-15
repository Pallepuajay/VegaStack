"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { ChevronLeft, Ban, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface BlockedUser {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
}

export default function BlockedUsersPage() {
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBlockedUsers = async () => {
      try {
        const res = await fetch("/api/users/blocked");
        if (res.ok) {
          const data = await res.json();
          setBlockedUsers(data);
        }
      } catch (error) {
        console.error("Failed to fetch blocked users:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlockedUsers();
  }, []);

  const handleUnblock = async (blockedId: string) => {
    try {
      const res = await fetch(`/api/users/blocked/${blockedId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBlockedUsers(prev => prev.filter(user => user.id !== blockedId));
        toast.success("User unblocked");
      } else {
        toast.error("Failed to unblock user");
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-slate-50/0 dark:bg-slate-950/0">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3">
          <Link href="/settings" className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </Link>
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-600 to-slate-900 dark:from-slate-100 dark:to-slate-400">Blocked Users</h2>
        </div>
        
        <div className="p-4 md:p-8 space-y-8 pb-32 max-w-2xl mx-auto w-full">
          <section className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/5 dark:shadow-black/20">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2 bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 rounded-xl">
                <Ban className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Blocked Accounts</h3>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800/50 min-h-[200px]">
              {isLoading ? (
                <div className="p-8 text-center text-slate-500">Loading...</div>
              ) : blockedUsers.length === 0 ? (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                  <Ban className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-4" />
                  <p>You haven't blocked anyone.</p>
                </div>
              ) : (
                blockedUsers.map(user => (
                  <div key={user.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                        {user.avatar_url ? (
                          <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-bold text-slate-500">{user.username.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-[15px] text-slate-800 dark:text-slate-200">{user.first_name} {user.last_name}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">@{user.username}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleUnblock(user.id)}
                      className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/30 text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 rounded-full text-sm font-medium transition-colors"
                    >
                      Unblock
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
