import { AppLayout } from "@/components/layout/AppLayout";
import { Users, UserPlus } from "lucide-react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

async function getExploreUsers() {
  // Use absolute URL since fetch cannot resolve relative URL on nextjs server runtime easily in all environments,
  // but since we're in Next 15+ we can just call prisma directly if we want, or define fetch correctly.
  // Actually, let's just use prisma directly here for SSR since it's cleaner
  const { prisma } = await import('@/lib/prisma');
  
  const users = await prisma.user.findMany({
    take: 20,
    select: {
      id: true,
      username: true,
      first_name: true,
      last_name: true,
      avatar_url: true,
      bio: true,
      _count: {
        select: { followers: true, following: true }
      }
    },
    orderBy: {
      created_at: 'desc'
    }
  });
  
  return users;
}

export default async function ExplorePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token');
  
  if (!token) {
    redirect('/login');
  }

  const users = await getExploreUsers();

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-white dark:bg-slate-950">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Explore Users</h2>
        </div>

        <div className="p-4 grid gap-4 grid-cols-1 md:grid-cols-2">
          {users.map((user) => (
            <div key={user.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition-shadow bg-slate-50 dark:bg-slate-900/50">
               <div className="flex items-start justify-between">
                 <div className="flex items-center gap-3">
                   <Link href={`/users/${user.id}`} className="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 overflow-hidden flex items-center justify-center text-white font-bold text-xl hover:opacity-80 transition-opacity">
                     {user.avatar_url ? (
                       <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                     ) : (
                       user.first_name?.[0] || 'U'
                     )}
                   </Link>
                   <div>
                     <Link href={`/users/${user.id}`}>
                       <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 hover:underline cursor-pointer">
                         {user.first_name} {user.last_name}
                       </h3>
                     </Link>
                     <p className="text-slate-500">@{user.username}</p>
                   </div>
                 </div>
                 
                 <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium rounded-full hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors">
                   <UserPlus className="w-4 h-4" />
                   Follow
                 </button>
               </div>
               
               {user.bio && (
                 <p className="mt-4 text-slate-700 dark:text-slate-300">
                   {user.bio}
                 </p>
               )}
               
               <div className="flex gap-4 mt-4 text-sm font-medium text-slate-500">
                 <div><strong className="text-slate-900 dark:text-slate-100">{user._count.followers}</strong> Followers</div>
                 <div><strong className="text-slate-900 dark:text-slate-100">{user._count.following}</strong> Following</div>
               </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
