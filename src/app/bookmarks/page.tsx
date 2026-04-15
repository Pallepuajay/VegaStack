import { AppLayout } from "@/components/layout/AppLayout";
import { Bookmark } from "lucide-react";

export default function BookmarksPage() {
  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Bookmarks</h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-500">
          <Bookmark className="w-16 h-16 mb-4 text-slate-300 dark:text-slate-700" />
          <h3 className="text-xl font-bold mb-2 text-slate-700 dark:text-slate-200">Save tweets for later</h3>
          <p className="text-center max-w-md">Don't let the good ones fly away! Bookmark Posts to easily find them again in the future.</p>
        </div>
      </div>
    </AppLayout>
  );
}
