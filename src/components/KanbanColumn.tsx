'use client'

import { useState } from 'react'
import { Droppable } from '@hello-pangea/dnd'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Plus, Trash2 } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import KanbanTask from './KanbanTask'
import TaskDialog from './TaskDialog'

type Task = any
type Column = any
type Member = { id: string, full_name: string, avatar_url: string, email: string }

export default function KanbanColumn({ 
  column, 
  tasks, 
  dragHandleProps,
  projectId,
  members
}: { 
  column: Column
  tasks: Task[]
  dragHandleProps: any
  projectId: string
  members: Member[]
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  return (
    <>
      <Card className="flex h-full flex-col bg-zinc-50/50 dark:bg-zinc-900/30 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm transition-all duration-300">
        <CardHeader className="p-3 py-4 flex flex-row items-center justify-between" {...dragHandleProps}>
          <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
            {column.name}
            <span className="bg-zinc-200/50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 text-xs px-2 py-0.5 rounded-full font-medium">
              {tasks.length}
            </span>
          </CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger className="h-8 w-8 text-zinc-500 inline-flex items-center justify-center rounded-md hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 outline-none">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                className="text-red-600 focus:bg-red-50 focus:text-red-600 dark:focus:bg-red-950 dark:focus:text-red-400 cursor-pointer"
                onClick={async () => {
                  if (confirm('Are you sure you want to delete this column?')) {
                    const { deleteColumn } = await import('@/app/actions/kanban')
                    await deleteColumn(projectId, column.id)
                  }
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Column
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>
        
        <Droppable droppableId={column.id} type="task">
          {(provided, snapshot) => (
            <CardContent 
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={`flex-1 p-3 pt-0 flex flex-col gap-3 min-h-[150px] transition-colors ${
                snapshot.isDraggingOver ? 'bg-zinc-100 dark:bg-zinc-900 rounded-lg' : ''
              }`}
            >
              {tasks.map((task, index) => (
                <KanbanTask key={task.id} task={task} index={index} members={members} />
              ))}
              {provided.placeholder}
              
              <Button 
                variant="outline" 
                className="w-full justify-start text-zinc-500 mt-2 border-dashed hover:border-solid hover:text-zinc-900 dark:hover:text-zinc-50 transition-all duration-300 bg-transparent"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Task
              </Button>
            </CardContent>
          )}
        </Droppable>
      </Card>

      <TaskDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        projectId={projectId} 
        columnId={column.id} 
        members={members}
      />
    </>
  )
}
