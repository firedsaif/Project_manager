import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch projects user is part of for the sidebar
  const { data } = await supabase
    .from('projects')
    .select('id, name')
    .order('created_at', { ascending: false })

  const projects = (data || []) as { id: string, name: string }[]

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r bg-white dark:bg-zinc-900 flex flex-col hidden md:flex">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold tracking-tight">Task Manager</h1>
        </div>
        <nav className="flex-1 overflow-auto p-4 space-y-2">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Menu</div>
          <Link href="/projects" className="block px-3 py-2 rounded-md text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white mb-4">
            All Projects
          </Link>
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Projects</div>
          {projects?.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="block px-3 py-2 rounded-md text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              {project.name}
            </Link>
          ))}
          {projects?.length === 0 && (
            <div className="px-3 py-2 text-sm text-zinc-500">No projects yet</div>
          )}
        </nav>
      </aside>

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="border-b bg-white px-6 py-4 dark:bg-zinc-900 flex items-center justify-between">
          <div className="md:hidden">
            <h1 className="text-xl font-bold tracking-tight">Task Manager</h1>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <span className="text-sm text-zinc-500 truncate max-w-[150px] md:max-w-none">{user.email}</span>
            <form action="/auth/signout" method="post">
              <button className="text-sm font-medium text-red-600 hover:underline">
                Sign out
              </button>
            </form>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 md:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
