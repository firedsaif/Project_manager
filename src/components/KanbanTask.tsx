'use client'

import { useState } from 'react'
import { Draggable } from '@hello-pangea/dnd'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Calendar, AlertCircle } from 'lucide-react'
import TaskDialog from './TaskDialog'

type Task = any
type Member = { id: string, full_name: string, avatar_url: string, email: string }

export default function KanbanTask({ task, index, members }: { task: Task, index: number, members: Member[] }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  
  const getUrgencyColor = (urgency: string) => {
    switch(urgency) {
      case 'critical': return 'bg-gradient-to-r from-red-500/15 to-rose-500/15 text-red-600 dark:text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.1)]'
      case 'high': return 'bg-gradient-to-r from-orange-500/15 to-amber-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30'
      case 'medium': return 'bg-gradient-to-r from-blue-500/15 to-cyan-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'
      case 'low': return 'bg-gradient-to-r from-zinc-500/15 to-slate-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30'
      default: return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20'
    }
  }

  return (
    <>
      <Draggable draggableId={task.id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`group focus:outline-none ${snapshot.isDragging ? 'z-50' : ''}`}
            onClick={() => setIsDialogOpen(true)}
          >
            <Card className={`border shadow-sm bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md hover:border-zinc-300 dark:hover:border-zinc-600 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer ${
              snapshot.isDragging ? 'shadow-2xl rotate-[2deg] scale-105 border-primary/50 dark:border-primary/50 ring-2 ring-primary/20' : ''
            }`}>
              <CardContent className="p-3 space-y-3">
                {/* Badges Row */}
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className={`text-xs font-medium capitalize ${getUrgencyColor(task.urgency)}`}>
                    {task.urgency}
                  </Badge>
                </div>

                {/* Title */}
                <div className="text-sm font-medium leading-tight">
                  {task.title}
                </div>

                {/* Footer row */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-3 text-zinc-500 text-xs">
                    {task.deadline && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    )}
                    {task.description && (
                      <div className="flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                      </div>
                    )}
                    {task.attachment_url && (
                      <div className="flex items-center gap-1">
                        <a href={task.attachment_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-paperclip"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                        </a>
                      </div>
                    )}
                  </div>
                  
                  {task.assignee ? (
                    <Avatar className="h-6 w-6 border border-zinc-200 dark:border-zinc-800">
                      <AvatarImage src={task.assignee.avatar_url || ''} />
                      <AvatarFallback className="text-[10px]">{task.assignee.full_name?.charAt(0) || task.assignee.email?.charAt(0)}</AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="h-6 w-6 rounded-full border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900" />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </Draggable>

      <TaskDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        projectId={task.project_id} 
        columnId={task.column_id} 
        task={task} 
        members={members}
      />
    </>
  )
}
