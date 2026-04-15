"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AppLayout } from "@/components/layout/AppLayout";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { UserListModal } from "@/components/UserListModal";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase. Assume bucket name is 'avatars'
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export default function Profile() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
   const [profile, setProfile] = useState({
    id: "",
    first_name: "",
    last_name: "",
    bio: "",
    location: "",
    website: "",
    avatar_url: ""
  });
  const [counts, setCounts] = useState({
    posts: 0,
    followers: 0,
    following: 0
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"followers" | "following">("followers");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/users/me");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
       const data = await res.json();
      setProfile({
        id: data.id || "",
        first_name: data.first_name || "",
        last_name: data.last_name || "",
        bio: data.bio || "",
        location: data.location || "",
        website: data.website || "",
        avatar_url: data.avatar_url || ""
      });
      if (data._count) {
        setCounts(data._count);
      }
    } catch (err) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      const file = event.target.files?.[0];
      if (!file) return;
      
      if (file.size > 2 * 1024 * 1024) {
        toast.error("File size must be less than 2MB");
        return;
      }

      if (!supabase) {
        toast.error("Supabase not configured");
        return;
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      setProfile(prev => ({ ...prev, avatar_url: data.publicUrl }));
      toast.success("Avatar uploaded! Save profile to keep changes.");
    } catch (error) {
      console.error(error);
      toast.error("Error uploading avatar");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      if (!res.ok) {
        const json = await res.json();
        toast.error(json.error || "Failed to update profile");
      } else {
        toast.success("Profile updated successfully!");
        router.refresh();
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex h-full items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Edit Profile</h2>
        </div>
        
        <div className="p-4 md:p-8">
          <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            {/* Cover Photo Placeholder */}
            <div className="h-32 bg-gradient-to-tr from-blue-600 to-indigo-600 w-full" />
            
            <div className="px-8 pb-8">
              <div className="relative flex justify-between items-end -mt-12 mb-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-slate-500">
                        {profile.first_name?.[0] || 'U'}
                      </div>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 rounded-full transition-opacity cursor-pointer"
                  >
                    {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
                  </button>
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png" 
                    ref={fileInputRef} 
                    onChange={handleAvatarUpload} 
                    className="hidden" 
                  />
                 </div>

                {/* Stats Bar */}
                <div className="flex gap-6 items-center px-2 py-4 border-b border-slate-100 dark:border-slate-800 mb-6 font-medium">
                  <div className="cursor-default">
                    <span className="text-slate-900 dark:text-white font-bold">{counts.posts}</span> 
                    <span className="text-slate-500 ml-1">Posts</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => { setModalType("followers"); setModalOpen(true); }} 
                    className="hover:underline bg-transparent border-none p-0 h-auto font-medium"
                  >
                    <span className="text-slate-900 dark:text-white font-bold">{counts.followers}</span> 
                    <span className="text-slate-500 ml-1">Followers</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setModalType("following"); setModalOpen(true); }} 
                    className="hover:underline bg-transparent border-none p-0 h-auto font-medium"
                  >
                    <span className="text-slate-900 dark:text-white font-bold">{counts.following}</span> 
                    <span className="text-slate-500 ml-1">Following</span>
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="first_name" className="text-slate-600 dark:text-slate-400">First Name</Label>
                    <Input 
                      id="first_name" 
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl px-4 py-6 text-lg"
                      value={profile.first_name}
                      onChange={e => setProfile({...profile, first_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name" className="text-slate-600 dark:text-slate-400">Last Name</Label>
                    <Input 
                      id="last_name" 
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl px-4 py-6 text-lg"
                      value={profile.last_name}
                      onChange={e => setProfile({...profile, last_name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-slate-600 dark:text-slate-400">Bio</Label>
                  <Textarea 
                    id="bio" 
                    maxLength={160}
                    rows={4}
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl px-4 py-4 resize-none text-lg"
                    placeholder="Tell us about yourself..."
                    value={profile.bio}
                    onChange={e => setProfile({...profile, bio: e.target.value})}
                  />
                  <div className="flex justify-end">
                    <p className={`text-xs ${profile.bio.length >= 160 ? 'text-red-500' : 'text-slate-400'}`}>
                      {profile.bio.length}/160
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-slate-600 dark:text-slate-400">Location</Label>
                    <Input 
                      id="location" 
                      placeholder="New York, USA"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl px-4 py-6 text-lg"
                      value={profile.location}
                      onChange={e => setProfile({...profile, location: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website" className="text-slate-600 dark:text-slate-400">Website URL</Label>
                    <Input 
                      id="website" 
                      placeholder="https://example.com"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl px-4 py-6 text-lg"
                      value={profile.website}
                      onChange={e => setProfile({...profile, website: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="pt-6">
                  <Button type="submit" disabled={saving || uploading} className="w-full md:w-auto px-8 py-6 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white text-lg">
                    {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    {saving ? "Saving..." : "Save Profile"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      
      <UserListModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        userId={profile.id} 
        type={modalType} 
      />
    </AppLayout>
  );
}
