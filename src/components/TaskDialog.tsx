'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createTask, updateTask, deleteTask } from '@/app/actions/kanban'

type Member = { id: string, full_name: string, avatar_url: string, email: string }

export default function TaskDialog({ 
  open, 
  onOpenChange, 
  projectId, 
  columnId,
  task = null,
  members = []
}: { 
  open: boolean, 
  onOpenChange: (open: boolean) => void,
  projectId: string,
  columnId: string,
  task?: any,
  members?: Member[]
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(formData: FormData) {
    setLoading(true)
    setError('')
    try {
      if (task) {
        await updateTask(
          projectId,
          task.id,
          formData.get('title') as string, 
          formData.get('description') as string,
          formData.get('urgency') as string,
          formData.get('assignee') as string === 'unassigned' ? null : formData.get('assignee') as string,
          formData.get('deadline') ? new Date(formData.get('deadline') as string).toISOString() : null,
          formData.get('attachment_url') as string || null
        )
      } else {
        await createTask(
          projectId, 
          columnId, 
          formData.get('title') as string, 
          formData.get('description') as string,
          formData.get('urgency') as string,
          formData.get('assignee') as string === 'unassigned' ? null : formData.get('assignee') as string,
          formData.get('deadline') ? new Date(formData.get('deadline') as string).toISOString() : null,
          formData.get('attachment_url') as string || null
        )
      }
      onOpenChange(false)
    } catch (err: any) {
      setError(err.message || 'Failed to save task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form action={onSubmit}>
          <DialogHeader>
            <DialogTitle>{task ? 'Edit Task' : 'Create Task'}</DialogTitle>
            <DialogDescription>
              {task ? 'Make changes to your task here.' : 'Add a new task to your column.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {error && <div className="text-sm font-medium text-red-500">{error}</div>}
            
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="Fix the navigation bug"
                defaultValue={task?.title || ''}
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Add more details about this task..."
                defaultValue={task?.description || ''}
                className="resize-none"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Urgency</Label>
                <Select name="urgency" defaultValue={task?.urgency || 'medium'}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select urgency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label>Assignee</Label>
                <Select name="assignee" defaultValue={task?.assignee_id || 'unassigned'}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {members?.map(m => (
                      <SelectItem key={m.id} value={m.id}>{m.full_name || m.email}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  id="deadline"
                  name="deadline"
                  type="date"
                  defaultValue={task?.deadline ? new Date(task.deadline).toISOString().split('T')[0] : ''}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="attachment_url">Attachment URL</Label>
                <Input
                  id="attachment_url"
                  name="attachment_url"
                  type="url"
                  placeholder="https://example.com/file"
                  defaultValue={task?.attachment_url || ''}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="flex items-center justify-between">
            {task && (
              <Button type="button" variant="destructive" disabled={loading} onClick={async () => {
                setLoading(true)
                await deleteTask(projectId, task.id)
                onOpenChange(false)
                setLoading(false)
              }}>
                Delete Task
              </Button>
            )}
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
