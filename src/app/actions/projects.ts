// @ts-nocheck
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createProject(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Not authenticated')
  }

  const name = formData.get('name') as string
  const description = formData.get('description') as string

  if (!name) {
    throw new Error('Project name is required')
  }

  // Generate the UUID here so we don't need to .select() it back
  const projectId = crypto.randomUUID()

  const { error } = await supabase
    .from('projects')
    .insert({
      id: projectId,
      name,
      description,
      owner_id: user.id
    } as any)

  if (error) {
    console.error('Error creating project:', error)
    throw new Error('Failed to create project')
  }

  // Create default columns
  const defaultColumns = [
    { project_id: projectId, name: 'To Do', position: 0 },
    { project_id: projectId, name: 'In Progress', position: 1 },
    { project_id: projectId, name: 'Review', position: 2 },
    { project_id: projectId, name: 'Done', position: 3 }
  ]

  const { error: columnsError } = await supabase
    .from('columns')
    .insert(defaultColumns as any)

  if (columnsError) {
    console.error('Error creating default columns:', columnsError)
    // We don't necessarily throw here so we don't break project creation,
    // but it should ideally succeed.
  }

  revalidatePath('/projects')
  return { id: projectId }
}

export async function deleteProject(projectId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  // Verify owner
  const { data: project } = await supabase
    .from('projects')
    .select('owner_id')
    .eq('id', projectId)
    .single()

  if (project?.owner_id !== user.id) {
    throw new Error('Only the project owner can delete this project')
  }

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId)

  if (error) throw new Error('Failed to delete project')

  revalidatePath('/projects')
}
