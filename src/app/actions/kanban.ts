// @ts-nocheck
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// --- COLUMNS ---

export async function createColumn(projectId: string, name: string) {
  const supabase = await createClient()

  // Find max position
  const { data: cols } = await supabase
    .from('columns')
    .select('position')
    .eq('project_id', projectId)
    .order('position', { ascending: false })
    .limit(1)

  const position = cols && cols.length > 0 ? (cols as any[])[0].position + 1 : 0

  const { data, error } = await supabase
    .from('columns')
    .insert({ project_id: projectId, name, position } as any)
    .select()
    .single()

  if (error) throw new Error('Failed to create column')
  
  revalidatePath(`/projects/${projectId}`)
  return data
}

export async function updateColumnsOrder(projectId: string, columnIds: string[]) {
  const supabase = await createClient()

  // Perform bulk update of positions using Promise.all
  const promises = columnIds.map((id, index) => 
    supabase
      .from('columns')
      .update({ position: index } as any)
      .eq('id', id)
      .eq('project_id', projectId) // safety check
  )

  await Promise.all(promises)

  revalidatePath(`/projects/${projectId}`)
}

export async function deleteColumn(projectId: string, columnId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('columns').delete().eq('id', columnId)
  if (error) throw new Error('Failed to delete column')
  revalidatePath(`/projects/${projectId}`)
}

// --- TASKS ---

export async function createTask(
  projectId: string, 
  columnId: string, 
  title: string, 
  description?: string,
  urgency: string = 'medium',
  assigneeId: string | null = null,
  deadline: string | null = null,
  attachmentUrl: string | null = null
) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  // Find max position in column
  const { data: maxPosTask } = await supabase
    .from('tasks')
    .select('position')
    .eq('column_id', columnId)
    .order('position', { ascending: false })
    .limit(1)
    .single()

  const nextPos = maxPosTask ? (maxPosTask as any).position + 1 : 0

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      project_id: projectId,
      column_id: columnId,
      title,
      description,
      urgency,
      position: nextPos,
      assignee_id: assigneeId,
      reporter_id: user.id,
      deadline,
      attachment_url: attachmentUrl
    } as any)
    .select()
    .single()

  if (error) throw new Error('Failed to create task')

  revalidatePath(`/projects/${projectId}`)
  return data
}

export async function updateTaskOrder(projectId: string, columnId: string, taskIds: string[]) {
  const supabase = await createClient()

  // Perform bulk update of task positions within a column
  const promises = taskIds.map((id, index) => 
    supabase
      .from('tasks')
      .update({
        column_id: columnId,
        position: index,
        updated_at: new Date().toISOString()
      } as any)
      .eq('id', id)
      .eq('project_id', projectId)
  )

  await Promise.all(promises)

  revalidatePath(`/projects/${projectId}`)
}

export async function moveTaskBetweenColumns(
  projectId: string, 
  sourceColumnId: string, 
  sourceTaskIds: string[], 
  destinationColumnId: string, 
  destinationTaskIds: string[]
) {
  const supabase = await createClient()

  // Create an array of update promises for source column
  const sourcePromises = sourceTaskIds.map((id, index) => 
    supabase
      .from('tasks')
      .update({
        column_id: sourceColumnId,
        position: index,
        updated_at: new Date().toISOString()
      } as any)
      .eq('id', id)
      .eq('project_id', projectId)
  )

  // Create an array of update promises for dest column
  const destPromises = destinationTaskIds.map((id, index) => 
    supabase
      .from('tasks')
      .update({
        column_id: destinationColumnId,
        position: index,
        updated_at: new Date().toISOString()
      } as any)
      .eq('id', id)
      .eq('project_id', projectId)
  )

  // Await all updates
  await Promise.all([...sourcePromises, ...destPromises])

  revalidatePath(`/projects/${projectId}`)
}

export async function deleteTask(projectId: string, taskId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('tasks').delete().eq('id', taskId)
  if (error) throw new Error('Failed to delete task')
  revalidatePath(`/projects/${projectId}`)
}

export async function updateTask(
  projectId: string, 
  taskId: string, 
  title: string, 
  description: string, 
  urgency: string,
  assigneeId: string | null = null,
  deadline: string | null = null,
  attachmentUrl: string | null = null
) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('tasks')
    .update({
      title,
      description,
      urgency,
      assignee_id: assigneeId,
      deadline,
      attachment_url: attachmentUrl,
      updated_at: new Date().toISOString()
    } as any)
    .eq('id', taskId)

  if (error) throw new Error('Failed to update task')
  revalidatePath(`/projects/${projectId}`)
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
