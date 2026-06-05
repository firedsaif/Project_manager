'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { removeMember } from '@/app/actions/members'

export default function RemoveMemberButton({ projectId, userId }: { projectId: string, userId: string }) {
  const [loading, setLoading] = useState(false)

  async function handleRemove() {
    if (!confirm('Are you sure you want to remove this member?')) return
    
    setLoading(true)
    try {
      await removeMember(projectId, userId)
    } catch (err: any) {
      alert(err.message || 'Failed to remove member')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button 
      variant="destructive" 
      size="sm" 
      onClick={handleRemove} 
      disabled={loading}
    >
      {loading ? 'Removing...' : 'Remove'}
    </Button>
  )
}
