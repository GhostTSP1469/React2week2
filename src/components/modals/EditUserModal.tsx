import { useAtom, useSetAtom } from 'jotai'
import { useEffect, useState } from 'react'
import { User } from '@/types/user'
import { isEditModalOpenAtom, editingUserAtom, updateUserAtom } from '@/atoms/usersAtom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function EditUserModal() {
  const [isOpen, setIsOpen] = useAtom(isEditModalOpenAtom)
  const [editingUser, setEditingUser] = useAtom(editingUserAtom)
  const updateUser = useSetAtom(updateUserAtom)
  const [formData, setFormData] = useState<User | null>(null)

  useEffect(() => {
    if (isOpen && editingUser) {
      setFormData(editingUser)
    }
  }, [isOpen, editingUser])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData && formData.name && formData.email) {
      updateUser(formData)
    }
  }

  if (!isOpen || !formData) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-lg p-6 max-w-md w-full">
        <h2 className="text-xl font-bold text-white mb-4">Edit User</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Name</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full"
              placeholder="Enter name"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Email</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full"
              placeholder="Enter email"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Phone</label>
            <Input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full"
              placeholder="Enter phone"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Role</label>
            <Input
              type="text"
              value={formData.role || ''}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full"
              placeholder="Enter role"
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              onClick={() => {
                setIsOpen(false)
                setEditingUser(null)
              }}
              className="flex-1 bg-gray-600 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Update User
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
