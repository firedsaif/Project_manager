import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import CreateProjectDialog from '@/components/CreateProjectDialog'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { FolderKanban, Activity, ArrowRight, LayoutDashboard } from 'lucide-react'

export default async function ProjectsPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  const projects = data as any[] || []
  const userName = user?.email?.split('@')[0] || 'User'

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500">
      
      {/* Hero Section */}
      <section className="relative rounded-2xl bg-card border border-border p-8 md:p-12 overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <LayoutDashboard className="w-64 h-64 text-foreground" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Welcome back, <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-zinc-500 dark:from-white dark:to-zinc-400 capitalize">{userName}</span>
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            You have <strong className="text-foreground">{projects.length}</strong> active {projects.length === 1 ? 'project' : 'projects'} in your workspace. Ready to conquer your tasks today?
          </p>
          <CreateProjectDialog />
        </div>
      </section>

      {/* Projects Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-muted-foreground" />
            Your Workspaces
          </h3>
        </div>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`} className="group h-full block">
                <Card className="h-full border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors"></div>
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="p-2 rounded-lg bg-secondary text-secondary-foreground inline-flex">
                        <Activity className="w-5 h-5" />
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </div>
                    <CardTitle className="text-xl font-bold">{project.name}</CardTitle>
                    {project.description && (
                      <CardDescription className="line-clamp-2 mt-2 text-sm text-muted-foreground leading-relaxed">
                        {project.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="pb-4">
                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden mt-4">
                      {/* Fake progress bar to make it look alive */}
                      <div className="h-full bg-primary rounded-full w-2/3 opacity-70 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0 text-xs text-muted-foreground font-medium flex justify-between">
                    <span>Updated recently</span>
                    <span>View Board</span>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center bg-card shadow-sm flex flex-col items-center justify-center">
            <div className="p-4 rounded-full bg-secondary/50 mb-4">
              <FolderKanban className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No projects found</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              You haven't set up any projects yet. Create your first workspace to start organizing your tasks.
            </p>
            <CreateProjectDialog />
          </div>
        )}
      </section>
    </div>
  )
}
