"use client";

import { Heart, MessageCircle, Share2, Trash2, CheckCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function PostCard({ post, currentUserId }: { post: any, currentUserId?: string }) {
  const router = useRouter();
  const [isLiked, setIsLiked] = useState(false); // In real app: init based on liked state
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [showHeart, setShowHeart] = useState(false);

  const isOwner = currentUserId === post.author_id;
  const isVerified = true; // For demo aesthetics, all users get a blue check!

  const handleLike = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const method = isLiked ? 'DELETE' : 'POST';
      const res = await fetch(`/api/posts/${post.id}/like`, { method });
      if (res.ok) {
        setIsLiked(!isLiked);
        setLikeCount(isLiked ? Math.max(0, likeCount - 1) : likeCount + 1);
      }
    } catch (e) {
      toast.error("Action failed");
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this post?")) return;
    
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success("Post deleted");
        router.refresh();
      }
    } catch(e) {
      toast.error("Failed to delete post");
    }
  }

  const handleDoubleTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLiked) {
      handleLike();
    }
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 800);
  };

  return (
    <article 
      onClick={() => router.push(`/post/${post.id}`)}
      className="p-5 border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors cursor-pointer bg-white dark:bg-slate-950"
    >
      <div className="flex gap-4">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full shrink-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-100 dark:border-slate-800">
          {post.author?.avatar_url ? (
            <img src={post.author.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold">
              {post.author?.first_name?.[0] || "U"}
            </div>
          )}
        </div>
        
        {/* Content Column */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-bold text-slate-900 dark:text-slate-100 hover:underline truncate flex items-center gap-1">
                {post.author?.first_name} {post.author?.last_name}
                {isVerified && <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500/10" />}
              </span>
              <span className="text-slate-500 truncate ml-1">@{post.author?.username}</span>
              <span className="text-slate-500 shrink-0">·</span>
              <span className="text-slate-500 shrink-0 text-sm">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </span>
            </div>
            {isOwner && (
              <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50 dark:hover:bg-red-950/30">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <p className="mt-1 text-slate-900 dark:text-slate-200 text-[15px] leading-snug whitespace-pre-wrap break-words">
            {post.content}
          </p>
          
          {post.image_url && (
            <div 
              onDoubleClick={handleDoubleTap}
              className="mt-3 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 select-none"
            >
              <img src={post.image_url} alt="Post content" className="w-full max-h-[500px] object-cover pointer-events-none" />
              
              {/* Instagram-like floating heart overlay */}
              {showHeart && (
                <div className="absolute inset-0 flex items-center justify-center animate-out fade-out zoom-out duration-700 pointer-events-none">
                  <Heart className="w-24 h-24 text-white fill-white drop-shadow-2xl opacity-90 scale-150 transition-all" />
                </div>
              )}
            </div>
          )}
          
          <div className="flex justify-between items-center mt-3 pt-1 text-slate-500 max-w-md">
            <button className="flex items-center gap-1.5 hover:text-blue-500 group transition-colors">
              <div className="p-2 rounded-full group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 transition-colors">
                <MessageCircle className="w-[18px] h-[18px]" />
              </div>
              <span className="text-sm">{post.comment_count}</span>
            </button>
            
            <button 
              onClick={handleLike}
              className={`flex items-center gap-1.5 group transition-colors ${isLiked ? 'text-pink-600' : 'hover:text-pink-600'}`}
            >
              <div className={`p-2 rounded-full transition-colors ${isLiked ? 'bg-pink-50 dark:bg-pink-900/30' : 'group-hover:bg-pink-50 dark:group-hover:bg-pink-900/30'}`}>
                <Heart className={`w-[18px] h-[18px] transition-transform ${isLiked ? 'fill-current scale-110' : ''}`} />
              </div>
              <span className="text-sm">{likeCount}</span>
            </button>
            
            <button className="flex items-center gap-1.5 hover:text-green-500 group transition-colors">
              <div className="p-2 rounded-full group-hover:bg-green-50 dark:group-hover:bg-green-900/30">
                <Share2 className="w-[18px] h-[18px]" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
