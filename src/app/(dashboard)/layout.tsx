import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ThemeToggle } from '@/components/ThemeToggle'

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
    <div className="flex min-h-screen flex-col md:flex-row bg-background">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-border bg-card flex-col hidden md:flex">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h1 className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-zinc-500 dark:from-white dark:to-zinc-400">
            Task Manager
          </h1>
        </div>
        <nav className="flex-1 overflow-auto p-4 space-y-1">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-3 mt-2">Menu</div>
          <Link href="/projects" className="block px-3 py-2 rounded-lg text-sm font-semibold text-foreground hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white transition-all active:scale-[0.98] mb-4">
            All Projects
          </Link>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-3">Projects</div>
          {projects?.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-zinc-100 hover:text-foreground dark:hover:bg-zinc-800 dark:hover:text-white transition-all active:scale-[0.98]"
            >
              {project.name}
            </Link>
          ))}
          {projects?.length === 0 && (
            <div className="px-3 py-2 text-sm text-muted-foreground italic">No projects yet</div>
          )}
        </nav>
      </aside>

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between shadow-sm">
          <div className="md:hidden">
            <h1 className="text-xl font-extrabold tracking-tight">Task Manager</h1>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <ThemeToggle />
            <div className="h-6 w-px bg-border mx-1"></div>
            <span className="text-sm font-medium text-muted-foreground truncate max-w-[150px] md:max-w-none">
              {user.email}
            </span>
            <form action="/auth/signout" method="post">
              <button className="text-sm font-semibold text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors">
                Sign out
              </button>
            </form>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 md:p-10 overflow-auto bg-background">
          {children}
        </main>
      </div>
    </div>
  )
}
