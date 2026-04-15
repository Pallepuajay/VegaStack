"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function WhoToFollow() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users?limit=3");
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

  const handleFollow = async (userId: string) => {
    try {
      // Optimistic update
      setUsers(users.filter(u => u.id !== userId));
      toast.success("Followed successfully!");
      
      const res = await fetch(`/api/users/${userId}/follow`, { method: "POST" });
      if (!res.ok) {
        throw new Error("Failed to follow");
      }
    } catch (e) {
      toast.error("Failed to follow user");
      // Could re-fetch if we wanted to revert optimistic update securely
      fetchUsers();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    );
  }

  if (users.length === 0) {
    return null; // hide if no suggestions
  }

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex shrink-0 justify-center items-center text-white font-bold overflow-hidden">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                user.first_name?.[0] || 'U'
              )}
            </div>
            <div className="min-w-0 pr-2">
              <p className="font-semibold text-sm truncate text-slate-900 dark:text-slate-100">{user.first_name} {user.last_name}</p>
              <p className="text-xs text-slate-500 truncate">@{user.username}</p>
            </div>
          </div>
          <button 
            onClick={() => handleFollow(user.id)}
            className="shrink-0 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Follow
          </button>
        </div>
      ))}
    </div>
  );
}
