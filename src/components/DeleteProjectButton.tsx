'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { deleteProject } from '@/app/actions/kanban'
import { useRouter } from 'next/navigation'

export default function DeleteProjectButton({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm('Are you absolutely sure you want to completely delete this project? This action cannot be undone.')) {
      return
    }

    setLoading(true)
    try {
      await deleteProject(projectId)
      router.push('/projects')
    } catch (error) {
      console.error(error)
      alert('Failed to delete project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button 
      variant="destructive" 
      onClick={handleDelete}
      disabled={loading}
    >
      <Trash2 className="mr-2 h-4 w-4" />
      {loading ? 'Deleting...' : 'Delete Project'}
    </Button>
  )
}
