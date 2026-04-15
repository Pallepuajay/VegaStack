"use client";

import { useEffect, useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, UserPlus, UserMinus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface UserItem {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  bio: string | null;
}

interface UserListModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  type: "followers" | "following";
}

export function UserListModal({ isOpen, onClose, userId, type }: UserListModalProps) {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [myFollowing, setMyFollowing] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen && userId) {
      fetchUsers();
      fetchMyfollowing();
    }
  }, [isOpen, userId, type]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${userId}/${type}`);
      if (res.ok) {
        const json = await res.json();
        setUsers(json.data || []);
      }
    } catch (e) {
      console.error(e);
      toast.error(`Failed to fetch ${type}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyfollowing = async () => {
     try {
       const meRes = await fetch("/api/users/me");
       if (meRes.ok) {
         const me = await meRes.json();
         const res = await fetch(`/api/users/${me.id}/following`);
         if (res.ok) {
           const json = await res.json();
           setMyFollowing(json.data.map((u: UserItem) => u.id));
         }
       }
     } catch (e) {}
  }

  const handleFollowToggleInList = async (targetId: string, isCurrentlyFollowing: boolean) => {
    try {
      const res = await fetch(`/api/users/${targetId}/follow`, {
        method: isCurrentlyFollowing ? "DELETE" : "POST"
      });
      if (res.ok) {
        if (isCurrentlyFollowing) {
          setMyFollowing(myFollowing.filter(id => id !== targetId));
          toast.success("Unfollowed");
        } else {
          setMyFollowing([...myFollowing, targetId]);
          toast.success("Following");
        }
      }
    } catch (e) {
      toast.error("Action failed");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <DialogHeader className="p-4 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="capitalize text-lg font-bold">
            {type}
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[70vh]">
          <div className="p-2">
            {loading ? (
              <div className="flex justify-center p-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center text-slate-500 italic">
                No {type} yet.
              </div>
            ) : (
              <div className="space-y-1">
                {users.map((user) => {
                  const isFollowing = myFollowing.includes(user.id);
                  return (
                    <div key={user.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                      <Link 
                        href={`/users/${user.id}`} 
                        onClick={onClose}
                        className="flex items-center gap-3 overflow-hidden"
                      >
                        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex shrink-0 justify-center items-center text-white font-bold overflow-hidden shadow-sm">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            user.first_name?.[0] || 'U'
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[15px] truncate text-slate-900 dark:text-white group-hover:underline">
                            {user.first_name} {user.last_name}
                          </p>
                          <p className="text-sm text-slate-500 truncate">@{user.username}</p>
                        </div>
                      </Link>
                      
                      <button 
                        onClick={() => handleFollowToggleInList(user.id, isFollowing)}
                        className={`shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${
                          isFollowing 
                            ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-white' 
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {isFollowing ? <UserMinus className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                        {isFollowing ? "Unfollow" : "Follow"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
