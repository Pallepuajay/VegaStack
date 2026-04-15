import { AppLayout } from "@/components/layout/AppLayout";
import { SinglePostViewer } from "./SinglePostViewer";
import Link from "next/link";

export default async function PostPage({ params }: { params: { post_id: string } }) {
  const { post_id } = await params;
  
  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-white dark:bg-slate-950">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4">
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 hover:opacity-80 transition-opacity">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-slate-800 dark:text-slate-200">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Post
          </Link>
        </div>
        
        <SinglePostViewer postId={post_id} />
      </div>
    </AppLayout>
  );
}
