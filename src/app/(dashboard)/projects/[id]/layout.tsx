import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const resolvedParams = await params
  const { id } = resolvedParams

  // Verify access to project
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  const project = data as any

  if (error || !project) {
    notFound()
  }

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{project.name}</h2>
          {project.description && (
            <p className="text-sm text-zinc-500">{project.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Link 
            href={`/projects/${id}`}
            className="px-4 py-2 text-sm font-medium rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Board
          </Link>
          <Link 
            href={`/projects/${id}/settings`}
            className="px-4 py-2 text-sm font-medium rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Settings & Members
          </Link>
        </div>
      </div>
      
      <div className="flex-1">
        {children}
      </div>
    </div>
  )
}
