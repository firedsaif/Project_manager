import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import CreateProjectDialog from '@/components/CreateProjectDialog'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function ProjectsPage() {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  const projects = data as any[]

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Projects</h2>
          <p className="text-zinc-500 mt-1">Manage your workspaces and boards.</p>
        </div>
        <CreateProjectDialog />
      </div>

      {projects && projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <Card className="hover:border-zinc-400 transition-colors cursor-pointer h-full">
                <CardHeader>
                  <CardTitle>{project.name}</CardTitle>
                  {project.description && (
                    <CardDescription className="line-clamp-2">
                      {project.description}
                    </CardDescription>
                  )}
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h3 className="text-lg font-medium">No projects yet</h3>
          <p className="mt-1 text-sm text-zinc-500 mb-4">Get started by creating a new project.</p>
          <CreateProjectDialog />
        </div>
      )}
    </div>
  )
}
