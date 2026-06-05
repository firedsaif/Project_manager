'use client'

import React, { useState, useCallback } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { updateTaskOrder, moveTaskBetweenColumns, updateColumnsOrder } from '@/app/actions/kanban'
import KanbanColumn from './KanbanColumn'
import { Button } from './ui/button'
import { Plus } from 'lucide-react'

import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

type Task = any // Can refine type later
type Column = any
type Member = { id: string, full_name: string, avatar_url: string, email: string }

export default function KanbanBoard({ projectId, initialData, members }: { projectId: string, initialData: { columns: Column[], tasks: Task[] }, members: Member[] }) {
  const [columns, setColumns] = useState(initialData.columns)
  const [tasks, setTasks] = useState(initialData.tasks)
  const [searchQuery, setSearchQuery] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')

  // Sync state when server data changes (e.g. after createTask or revalidatePath)
  React.useEffect(() => {
    setColumns(initialData.columns)
    setTasks(initialData.tasks)
  }, [initialData])

  const onDragEnd = useCallback(async (result: DropResult) => {
    const { destination, source, draggableId, type } = result

    if (!destination) return

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    if (type === 'column') {
      const newColumns = Array.from(columns)
      const [removed] = newColumns.splice(source.index, 1)
      newColumns.splice(destination.index, 0, removed)
      
      // Optimistic update
      setColumns(newColumns)
      
      // Server action
      await updateColumnsOrder(projectId, newColumns.map(c => c.id))
      return
    }

    // Type is task
    const sourceColumnId = source.droppableId
    const destColumnId = destination.droppableId

    if (sourceColumnId === destColumnId) {
      // Reordering in the same column
      const columnTasks = tasks.filter(t => t.column_id === sourceColumnId).sort((a, b) => a.position - b.position)
      const newColumnTasks = Array.from(columnTasks)
      const [removed] = newColumnTasks.splice(source.index, 1)
      newColumnTasks.splice(destination.index, 0, removed)

      // Optimistic update
      const newTasks = tasks.map(t => {
        if (t.column_id === sourceColumnId) {
          const newPos = newColumnTasks.findIndex(nt => nt.id === t.id)
          return { ...t, position: newPos }
        }
        return t
      })
      setTasks(newTasks)

      // Server action
      await updateTaskOrder(projectId, sourceColumnId, newColumnTasks.map(t => t.id))
    } else {
      // Moving to a different column
      const sourceTasks = tasks.filter(t => t.column_id === sourceColumnId).sort((a, b) => a.position - b.position)
      const destTasks = tasks.filter(t => t.column_id === destColumnId).sort((a, b) => a.position - b.position)
      
      const newSourceTasks = Array.from(sourceTasks)
      const [removed] = newSourceTasks.splice(source.index, 1)
      removed.column_id = destColumnId // Update column_id for the optimistic update
      
      const newDestTasks = Array.from(destTasks)
      newDestTasks.splice(destination.index, 0, removed)

      // Optimistic update
      const newTasks = tasks.map(t => {
        if (t.id === draggableId) {
          return { ...t, column_id: destColumnId, position: destination.index }
        }
        if (t.column_id === sourceColumnId) {
          return { ...t, position: newSourceTasks.findIndex(nt => nt.id === t.id) }
        }
        if (t.column_id === destColumnId) {
          return { ...t, position: newDestTasks.findIndex(nt => nt.id === t.id) }
        }
        return t
      })
      setTasks(newTasks)

      // Server action
      await moveTaskBetweenColumns(
        projectId,
        sourceColumnId,
        newSourceTasks.map(t => t.id),
        destColumnId,
        newDestTasks.map(t => t.id)
      )
    }
  }, [columns, tasks, projectId])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-4 mb-6">
        <Input 
          placeholder="Search tasks..." 
          className="max-w-xs" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <Select value={urgencyFilter} onValueChange={(val) => setUrgencyFilter(val || '')}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="All Urgencies" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Urgencies</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={assigneeFilter} onValueChange={(val) => setAssigneeFilter(val || '')}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Assignees" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Assignees</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {members.map(m => (
              <SelectItem key={m.id} value={m.id}>{m.full_name || m.email}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="board" type="column" direction="horizontal">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="flex h-full gap-6 overflow-x-auto pb-4"
            >
              {columns.map((column, index) => {
                const columnTasks = tasks
                  .filter(t => t.column_id === column.id)
                  .filter(t => {
                    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
                    if (urgencyFilter !== 'all' && t.urgency !== urgencyFilter) return false
                    if (assigneeFilter === 'unassigned' && t.assignee_id) return false
                    if (assigneeFilter !== 'all' && assigneeFilter !== 'unassigned' && t.assignee_id !== assigneeFilter) return false
                    return true
                  })
                  .sort((a, b) => a.position - b.position)

                return (
                  <Draggable key={column.id} draggableId={column.id} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className="flex h-full w-[350px] shrink-0 flex-col"
                      >
                        <KanbanColumn
                          column={column}
                          tasks={columnTasks}
                          dragHandleProps={provided.dragHandleProps}
                          projectId={projectId}
                          members={members}
                        />
                      </div>
                    )}
                  </Draggable>
                )
              })}
              {provided.placeholder}
              
              <div className="w-[350px] shrink-0 pt-0">
                <Button 
                  variant="outline" 
                  className="w-full h-12 justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 border-2 border-dashed bg-zinc-50/20 dark:bg-zinc-900/10 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-all duration-300"
                  onClick={async () => {
                    const name = window.prompt('Enter column name:')
                    if (name) {
                      const { createColumn } = await import('@/app/actions/kanban')
                      await createColumn(projectId, name)
                    }
                  }}
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Add New Column
                </Button>
              </div>
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}
