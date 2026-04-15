import Link from "next/link";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { Users, Heart, ImageIcon } from "lucide-react";
import { CreatePost } from "@/components/CreatePost";
import { Feed } from "@/components/Feed";
import { StoriesBar } from "@/components/StoriesBar";
import jwt from "jsonwebtoken";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  let currentUserId: string | undefined;
  
  if (token) {
    try {
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.id) {
        currentUserId = decoded.id;
      }
    } catch(e) {}
  }

  if (token) {
    return (
      <AppLayout>
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4">
            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Home</h2>
          </div>

          <StoriesBar />
          <CreatePost />
          <Feed currentUserId={currentUserId} />
        </div>
      </AppLayout>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-24 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm flex flex-col gap-6">
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 drop-shadow-sm text-center">
          VegaConnect
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-300 text-center max-w-2xl font-sans mt-4">
          A powerful social platform built to connect humans together. Join the conversation, share your updates, and explore personalized content.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/login" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto px-10 shadow-lg hover:shadow-blue-500/25 transition-all text-lg font-bold h-14 rounded-full">Login to Account</Button>
          </Link>
          <Link href="/register" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-auto px-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md text-lg font-bold h-14 rounded-full border-2 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700">Create Account</Button>
          </Link>
        </div>
      </div>
      
      <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full px-4">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-white/20 dark:border-white/5 hover:-translate-y-1 transition-all duration-300 group">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/40 flex items-center justify-center mb-6 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Connect Globally</h3>
          <p className="text-slate-600 dark:text-slate-400 font-sans leading-relaxed">Follow creators and friends. Build your network and receive personalized updates in real-time straight to your feed.</p>
        </div>
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-white/20 dark:border-white/5 hover:-translate-y-1 transition-all duration-300 group">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center mb-6 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Express Freely</h3>
          <p className="text-slate-600 dark:text-slate-400 font-sans leading-relaxed">Post your thoughts and share hi-res media securely with edge-network storage. Tell your story the way you want.</p>
        </div>
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-white/20 dark:border-white/5 hover:-translate-y-1 transition-all duration-300 group">
          <div className="w-14 h-14 rounded-2xl bg-cyan-50 dark:bg-cyan-900/40 flex items-center justify-center mb-6 text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform">
            <Heart className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Engage Deeply</h3>
          <p className="text-slate-600 dark:text-slate-400 font-sans leading-relaxed">Like, reply, and engage in meaningful conversations with a passionate community built around shared interests.</p>
        </div>
      </div>
    </main>
  );
}
