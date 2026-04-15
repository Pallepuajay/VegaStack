"use client";

import { useEffect, useState } from "react";
import { PostCard } from "@/components/PostCard";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function SinglePostViewer({ postId }: { postId: string }) {
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPostAndComments();
  }, [postId]);

  const fetchPostAndComments = async () => {
    try {
      setLoading(true);
      // Fetch Post Details
      const postRes = await fetch(`/api/posts/${postId}`);
      if (!postRes.ok) {
        if (postRes.status === 404) {
          toast.error("Post not found");
          router.push("/");
          return;
        }
        throw new Error("Failed to load post");
      }
      const postData = await postRes.json();
      setPost(postData);

      // Fetch Comments
      const commentsRes = await fetch(`/api/posts/${postId}/comments`);
      if (commentsRes.ok) {
        const commentsData = await commentsRes.json();
        setComments(commentsData.data || []);
      }
    } catch (e) {
      toast.error("Error loading content");
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim()) return;
    
    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment })
      });
      
      if (!res.ok) throw new Error();
      
      const added = await res.json();
      setComments(prev => [...prev, added]);
      setNewComment("");
      toast.success("Comment added");
    } catch(e) {
      toast.error("Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="flex-1 pb-20 relative">
      <div className="border-b-4 border-slate-100 dark:border-slate-800 pointer-events-none">
        {/* We reuse PostCard but disable its internal navigation clicks by wrapping it with pointer-events-none, but wait, PostCard has interactive buttons. It's better to just render the specific UI but reusing PostCard is fine, we just want it to be distinct. Actually, let's keep it interactive. */}
      </div>
      
      <div className="pointer-events-auto">
        <PostCard post={post} />
      </div>

      {/* Add Comment Section */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0 overflow-hidden flex items-center justify-center font-bold text-slate-500">
           U
        </div>
        <input 
          type="text"
          placeholder="Post your reply"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="flex-1 bg-slate-100 dark:bg-slate-900 border-transparent rounded-full px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-slate-100 placeholder:text-slate-500"
          onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
        />
        <button 
          onClick={handlePostComment}
          disabled={!newComment.trim() || submitting}
          className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>

      {/* Comments List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {comments.map((comment) => (
          <div key={comment.id} className="p-4 bg-white dark:bg-slate-950 flex gap-4">
            <div className="w-10 h-10 rounded-full shrink-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
              {comment.user?.avatar_url ? (
                <img src={comment.user.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-slate-500 font-bold">{comment.user?.first_name?.[0] || "U"}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-slate-100 hover:underline cursor-pointer truncate">
                  {comment.user?.first_name} {comment.user?.last_name}
                </span>
                <span className="text-slate-500 text-sm truncate">@{comment.user?.username}</span>
                <span className="text-slate-500 text-sm shrink-0">· {formatDistanceToNow(new Date(comment.created_at))}</span>
              </div>
              <p className="mt-1 text-slate-800 dark:text-slate-200 break-words">{comment.content}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && (
          <div className="p-12 text-center text-slate-500">
            No comments yet. Be the first to reply!
          </div>
        )}
      </div>
    </div>
  );
}
