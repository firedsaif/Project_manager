'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addMember } from '@/app/actions/members'

export default function InviteMemberForm({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function action(formData: FormData) {
    setLoading(true)
    setError('')
    setSuccess('')
    
    const email = formData.get('email') as string
    
    try {
      await addMember(projectId, email)
      setSuccess(`User ${email} added successfully!`)
      // The form will reset automatically as we are using native form submission slightly modified
    } catch (err: any) {
      setError(err.message || 'Failed to add user')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form action={action} className="space-y-3">
      <div className="flex gap-3">
        <Input 
          type="email" 
          name="email" 
          placeholder="user@example.com" 
          required 
          className="max-w-sm"
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Member'}
        </Button>
      </div>
      {error && <p className="text-sm font-medium text-red-500">{error}</p>}
      {success && <p className="text-sm font-medium text-green-600">{success}</p>}
    </form>
  )
}
