"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { 
  Loader2, 
  MapPin, 
  Link as LinkIcon, 
  Calendar, 
  UserPlus, 
  UserMinus,
  MessageCircle,
  Heart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserListModal } from "@/components/UserListModal";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface UserProfile {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  bio: string | null;
  avatar_url: string | null;
  website: string | null;
  location: string | null;
  _count: {
    posts: number;
    followers: number;
    following: number;
  };
}

interface Post {
  id: string;
  content: string;
  image_url: string | null;
  created_at: string;
  like_count: number;
  comment_count: number;
  author: {
    username: string;
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  };
}

export default function PublicProfile() {
  const { id } = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"followers" | "following">("followers");

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, postsRes, meRes] = await Promise.all([
        fetch(`/api/users/${id}`),
        fetch(`/api/posts?author_id=${id}`),
        fetch(`/api/users/me`) // to check if following
      ]);

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setProfile(profileData);
        
        // Check if I am following this user
        if (meRes.ok) {
           const myId = (await meRes.json()).id;
           if (myId === id) {
             // It's my own profile
           } else {
             const followingRes = await fetch(`/api/users/${myId}/following`);
             if (followingRes.ok) {
               const followingData = await followingRes.json();
               setIsFollowing(followingData.data.some((u: any) => u.id === id));
             }
           }
        }
      }

      if (postsRes.ok) {
        const postsData = await postsRes.json();
        setPosts(postsData.data || []);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!profile) return;
    setFollowLoading(true);
    try {
      const res = await fetch(`/api/users/${id}/follow`, {
        method: isFollowing ? "DELETE" : "POST"
      });
      if (res.ok) {
        setIsFollowing(!isFollowing);
        // Refresh profile to update counts
        const pRes = await fetch(`/api/users/${id}`);
        if (pRes.ok) setProfile(await pRes.json());
        toast.success(isFollowing ? "Unfollowed" : "Following");
      }
    } catch (err) {
      toast.error("Action failed");
    } finally {
      setFollowLoading(false);
    }
  };

  const openModal = (type: "followers" | "following") => {
    setModalType(type);
    setModalOpen(true);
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

  if (!profile) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-full p-8 text-slate-500">
          <h2 className="text-2xl font-bold mb-2">User not found</h2>
          <p>The user you are looking for does not exist or has been deactivated.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
        {/* Header Photo Placeholder */}
        <div className="h-48 bg-gradient-to-tr from-blue-600 to-indigo-600 w-full relative">
           {/* Go Back button can be added here */}
        </div>
        
        <div className="px-4 md:px-8 pb-8 -mt-16 sm:-mt-20">
          <div className="relative">
            {/* Avatar */}
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-white dark:border-slate-950 bg-slate-200 dark:bg-slate-800 overflow-hidden mb-4">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl font-bold text-slate-400">
                  {profile.first_name?.[0]}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="absolute top-20 right-0 py-4 flex gap-2">
              <Button 
                onClick={handleFollowToggle}
                disabled={followLoading}
                className={`rounded-full px-6 font-bold ${isFollowing ? 'bg-slate-200 text-slate-900 hover:bg-slate-300 dark:bg-slate-800 dark:text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                {followLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isFollowing ? <UserMinus className="w-4 h-4 mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
                {isFollowing ? "Unfollow" : "Follow"}
              </Button>
            </div>
          </div>

          <div className="mt-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {profile.first_name} {profile.last_name}
            </h1>
            <p className="text-slate-500 text-lg">@{profile.username}</p>
          </div>

          {profile.bio && (
            <p className="mt-4 text-slate-700 dark:text-slate-300 text-[17px] leading-relaxed max-w-2xl">
              {profile.bio}
            </p>
          )}

          <div className="flex flex-wrap gap-4 mt-6 text-slate-500 text-sm font-medium">
            {profile.location && (
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <MapPin className="w-4 h-4" />
                {profile.location}
              </div>
            )}
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-500 hover:underline whitespace-nowrap">
                <LinkIcon className="w-4 h-4" />
                {profile.website.replace(/^https?:\/\//, '')}
              </a>
            )}
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Calendar className="w-4 h-4" />
              Joined SocialConnect
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mt-6 border-y border-slate-200 dark:border-slate-800 py-4 font-medium">
            <div className="cursor-default">
              <span className="text-slate-900 dark:text-white font-bold">{profile._count.posts}</span> 
              <span className="text-slate-500 ml-1">Posts</span>
            </div>
            <button onClick={() => openModal("followers")} className="hover:underline bg-transparent border-none">
              <span className="text-slate-900 dark:text-white font-bold">{profile._count.followers}</span> 
              <span className="text-slate-500 ml-1">Followers</span>
            </button>
            <button onClick={() => openModal("following")} className="hover:underline bg-transparent border-none">
              <span className="text-slate-900 dark:text-white font-bold">{profile._count.following}</span> 
              <span className="text-slate-500 ml-1">Following</span>
            </button>
          </div>

          {/* User's Posts Feed */}
          <div className="mt-8 space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Posts</h3>
            {posts.length === 0 ? (
              <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800 p-12 text-center text-slate-500">
                This user hasn&apos;t posted anything yet.
              </div>
            ) : (
              posts.map((post) => (
                <div key={post.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        {post.author.avatar_url ? (
                          <img src={post.author.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">
                            {post.author.first_name?.[0]}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {post.author.first_name} {post.author.last_name}
                        </p>
                        <p className="text-xs text-slate-500">{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</p>
                      </div>
                    </div>
                    
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-[17px]">
                      {post.content}
                    </p>

                    {post.image_url && (
                      <div className="mt-4 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
                        <img src={post.image_url} alt="Post content" className="w-full h-auto max-h-[500px] object-cover" />
                      </div>
                    )}

                    <div className="mt-6 flex gap-6 text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Heart className="w-5 h-5" />
                        <span className="text-sm font-medium">{post.like_count}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MessageCircle className="w-5 h-5" />
                        <span className="text-sm font-medium">{post.comment_count}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <UserListModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        userId={id as string} 
        type={modalType} 
      />
    </AppLayout>
  );
}
