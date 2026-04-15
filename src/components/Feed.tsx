"use client";

import { useEffect, useState } from "react";
import { PostCard } from "./PostCard";
import { Loader2 } from "lucide-react";

export function Feed({ currentUserId }: { currentUserId?: string }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const res = await fetch("/api/feed");
        const json = await res.json();
        if (json.data) {
          setPosts(json.data);
        }
      } catch (e) {
        console.error("Failed to load feed", e);
      } finally {
        setLoading(false);
      }
    };
    
    fetchFeed();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center p-12 bg-white dark:bg-slate-950 text-slate-500 border-b border-slate-200 dark:border-slate-800">
        Your feed is currently empty. Follow some users or create a post!
      </div>
    );
  }

  return (
    <div className="flex-1 pb-20 md:pb-0 relative">
      {posts.map((post) => (
         <PostCard key={post.id} post={post} currentUserId={currentUserId} />
      ))}
    </div>
  );
}
