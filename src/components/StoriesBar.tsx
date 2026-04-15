"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import Link from "next/link";

export function StoriesBar() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users?limit=8");
        const json = await res.json();
        if (json.data) {
          setUsers(json.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    );
  }

  if (users.length === 0) return null;

  return (
    <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-x-auto no-scrollbar">
      <div className="flex gap-4 items-center">
        {/* Current user's Add Story button */}
        <div className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group">
          <div className="w-16 h-16 rounded-full p-[2px] bg-slate-200 dark:bg-slate-800 relative">
            <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-900 flex justify-center items-center border-[3px] border-white dark:border-slate-950">
               <span className="text-xl font-bold text-slate-400">+</span>
            </div>
          </div>
          <span className="text-xs text-slate-500 font-medium">Add Story</span>
        </div>

        {/* Suggested Users' stories */}
        {users.map((user) => (
          <Link href={`/explore`} key={user.id} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group">
            <div className="w-16 h-16 rounded-full p-[3px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500 transition-transform group-hover:scale-105">
              <div className="w-full h-full rounded-full overflow-hidden border-[3px] border-white dark:border-slate-950 bg-slate-200 dark:bg-slate-800 flex justify-center items-center">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-slate-500">{user.first_name?.[0] || 'U'}</span>
                )}
              </div>
            </div>
            <span className="text-xs text-slate-800 dark:text-slate-200 font-medium truncate w-16 text-center">
              {user.first_name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
