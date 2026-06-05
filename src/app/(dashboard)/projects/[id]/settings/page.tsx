import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import InviteMemberForm from '@/components/InviteMemberForm'
import RemoveMemberButton from '@/components/RemoveMemberButton'
import DeleteProjectButton from '@/components/DeleteProjectButton'

export default async function ProjectSettingsPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const { id } = resolvedParams
  const supabase = await createClient()

  // 1. Get current user
  const { data: { user } } = await supabase.auth.getUser()

  // 2. Get project owner to see if current user is owner
  const { data: projectData } = await supabase
    .from('projects')
    .select('owner_id, profiles!projects_owner_id_fkey(email, full_name, avatar_url)')
    .eq('id', id)
    .single()

  const project = projectData as any
  const isOwner = project?.owner_id === user?.id

  // 3. Get members
  const { data: members } = await supabase
    .from('project_members')
    .select('role, profiles!inner(id, email, full_name, avatar_url)')
    .eq('project_id', id)

  // Typecast because Supabase TS types sometimes wrap related tables weirdly
  const typedMembers = members as unknown as { role: string, profiles: { id: string, email: string, full_name: string, avatar_url: string } }[]

  return (
    <div className="max-w-4xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Project Members</CardTitle>
          <CardDescription>
            Manage who has access to this project. 
            {isOwner ? ' As the owner, you can add and remove members.' : ' Only the project owner can manage members.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isOwner && (
            <div className="mb-6">
              <InviteMemberForm projectId={id} />
            </div>
          )}

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Render Owner */}
                <TableRow>
                  <TableCell className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={project?.profiles?.avatar_url || ''} />
                      <AvatarFallback>{project?.profiles?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{project?.profiles?.full_name || 'Unknown'}</div>
                      <div className="text-sm text-zinc-500">{project?.profiles?.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>Owner</TableCell>
                  <TableCell className="text-right"></TableCell>
                </TableRow>
                
                {/* Render Members */}
                {typedMembers?.map((member) => (
                  <TableRow key={member.profiles.id}>
                    <TableCell className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={member.profiles.avatar_url || ''} />
                        <AvatarFallback>{member.profiles.email?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{member.profiles.full_name || 'Unknown'}</div>
                        <div className="text-sm text-zinc-500">{member.profiles.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{member.role}</TableCell>
                    <TableCell className="text-right">
                      {isOwner && (
                        <RemoveMemberButton projectId={id} userId={member.profiles.id} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {isOwner && (
        <Card className="border-red-200 dark:border-red-900/50">
          <CardHeader>
            <CardTitle className="text-red-600">Danger Zone</CardTitle>
            <CardDescription>
              Permanently remove this project and all of its tasks, columns, and members.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeleteProjectButton projectId={id} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
