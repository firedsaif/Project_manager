import { createClient } from '@/utils/supabase/server'
import KanbanBoard from '@/components/KanbanBoard'

export default async function ProjectBoardPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const { id } = resolvedParams
  const supabase = await createClient()

  // Fetch columns
  const { data: columns } = await supabase
    .from('columns')
    .select('*')
    .eq('project_id', id)
    .order('position', { ascending: true })

  // Fetch tasks
  const { data: tasks } = await supabase
    .from('tasks')
    .select('*, assignee:profiles!tasks_assignee_id_fkey(id, full_name, avatar_url, email)')
    .eq('project_id', id)
    .order('position', { ascending: true })

  // Fetch project owner
  const { data: projectData } = await supabase
    .from('projects')
    .select('owner_id, profiles!projects_owner_id_fkey(id, email, full_name, avatar_url)')
    .eq('id', id)
    .single()

  // Fetch project members
  const { data: projectMembersData } = await supabase
    .from('project_members')
    .select('profiles!inner(id, email, full_name, avatar_url)')
    .eq('project_id', id)

  const project = projectData as any
  const projectMembers = projectMembersData as any

  // Deduplicate and format members
  const membersMap = new Map()
  if (project?.profiles) {
    const owner = Array.isArray(project.profiles) ? project.profiles[0] : project.profiles
    membersMap.set(owner.id, owner)
  }
  
  if (projectMembers) {
    projectMembers.forEach((pm: any) => {
      membersMap.set(pm.profiles.id, pm.profiles)
    })
  }
  
  const members = Array.from(membersMap.values())

  // Transform data for KanbanBoard
  const initialData = {
    columns: columns || [],
    tasks: tasks || []
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <KanbanBoard projectId={id} initialData={initialData} members={members} />
    </div>
  )
}
