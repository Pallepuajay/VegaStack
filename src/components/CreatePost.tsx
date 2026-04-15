"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ImageIcon, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase Client for storage
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export function CreatePost({ userAvatar }: { userAvatar?: string | null }) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;
      
      // Validate file type - JPEG and PNG only
      const allowedTypes = ['image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Only JPEG and PNG images are allowed");
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        toast.error("File size must be less than 2MB");
        return;
      }

      if (!supabase) {
        toast.error("Supabase not configured completely");
        return;
      }

      setIsUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `posts/${fileName}`; // Storing inside 'posts' folder within avatars bucket

      // Assuming 'avatars' bucket is configured as per previous steps
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      setUploadedImageUrl(data.publicUrl);
      toast.success("Image attached!");
    } catch (error) {
      console.error(error);
      toast.error("Error uploading image");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !uploadedImageUrl) {
      toast.error("Add some text or an image!");
      return;
    }
    
    // API throws 400 if strictly empty content without bypass, so we supply a blank space if only image
    const postContent = content.trim() ? content : " ";
    
    if (postContent.length > 280) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          content: postContent,
          image_url: uploadedImageUrl 
        }),
      });
      
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to create post");
      }
      
      setContent("");
      setUploadedImageUrl(null);
      toast.success("Post created successfully!");
      router.refresh();
    } catch (e: any) {
      toast.error(e.message || "Error creating post.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0 overflow-hidden flex items-center justify-center font-bold text-slate-500">
          {userAvatar ? (
            <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            "U"
          )}
        </div>
        <div className="flex-1">
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening?" 
            className="w-full bg-transparent text-xl outline-none resize-none placeholder:text-slate-500 dark:text-slate-100 min-h-[50px]"
            maxLength={280}
            rows={2}
          />
          
          {uploadedImageUrl && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-80 group">
              <img src={uploadedImageUrl} alt="Upload preview" className="w-full object-cover" />
              <button 
                onClick={() => setUploadedImageUrl(null)}
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/80 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
          
          {content.length > 0 && (
            <div className={`text-sm text-right mt-2 font-medium ${content.length >= 280 ? 'text-red-500' : 'text-slate-400'}`}>
              {content.length} / 280
            </div>
          )}

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {/* Hidden file input for file selection */}
            <input 
              type="file" 
              accept="image/jpeg, image/png" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              className="hidden" 
            />
            
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-2 rounded-full transition-colors disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
            </button>
            
            <Button 
              onClick={handleSubmit} 
              disabled={(!content.trim() && !uploadedImageUrl) || isSubmitting || content.length > 280 || isUploading}
              className="rounded-full px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:bg-blue-300 dark:disabled:bg-blue-900/50"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
