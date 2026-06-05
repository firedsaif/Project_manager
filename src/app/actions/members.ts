// @ts-nocheck
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addMember(projectId: string, email: string) {
  const supabase = await createClient()

  // 1. Verify we have a user to invite
  const { data: profileToInvite, error: profileError } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single()

  if (profileError || !profileToInvite) {
    throw new Error('User not found. They must sign in to the app first.')
  }

  // 2. Add them to project_members
  // Note: RLS handles the check if the current user is the owner
  const { error: insertError } = await supabase
    .from('project_members')
    .insert({
      project_id: projectId,
      user_id: profileToInvite.id,
      role: 'member'
    })

  if (insertError) {
    if (insertError.code === '23505') {
      throw new Error('User is already a member of this project.')
    }
    console.error('Error adding member:', insertError)
    throw new Error('Failed to add member. Make sure you are the project owner.')
  }

  revalidatePath(`/projects/${projectId}/settings`)
}

export async function removeMember(projectId: string, userId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('project_members')
    .delete()
    .match({ project_id: projectId, user_id: userId })

  if (error) {
    throw new Error('Failed to remove member. Make sure you are the project owner.')
  }

  revalidatePath(`/projects/${projectId}/settings`)
}
