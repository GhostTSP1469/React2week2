import { useAtom, useSetAtom } from 'jotai'
import { usersAtom, editingUserAtom, isEditModalOpenAtom, infoUserAtom, isInfoModalOpenAtom, deleteUserAtom, toggleUserStatusAtom } from '@/atoms/usersAtom'
import { Button } from '@/components/ui/Button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { Eye, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'

export function UsersTable() {
  const [users] = useAtom(usersAtom)
  const setEditingUser = useSetAtom(editingUserAtom)
  const setIsEditModalOpen = useSetAtom(isEditModalOpenAtom)
  const setInfoUser = useSetAtom(infoUserAtom)
  const setIsInfoModalOpen = useSetAtom(isInfoModalOpenAtom)
  const deleteUser = useSetAtom(deleteUserAtom)
  const toggleStatus = useSetAtom(toggleUserStatusAtom)

  const handleEdit = (user: any) => {
    setEditingUser(user)
    setIsEditModalOpen(true)
  }

  const handleInfo = (user: any) => {
    setInfoUser(user)
    setIsInfoModalOpen(true)
  }

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this user?')) {
      deleteUser(id)
    }
  }

  const handleToggleStatus = (id: number) => {
    toggleStatus(id)
  }

  return (
    <div className="rounded-lg border border-gray-700 bg-slate-800 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-gray-700 hover:bg-transparent">
            <TableHead className="text-gray-300">ID</TableHead>
            <TableHead className="text-gray-300">Name</TableHead>
            <TableHead className="text-gray-300">Email</TableHead>
            <TableHead className="text-gray-300">Phone</TableHead>
            <TableHead className="text-gray-300">Role</TableHead>
            <TableHead className="text-gray-300">Status</TableHead>
            <TableHead className="text-gray-300">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow className="border-gray-700 hover:bg-slate-700">
              <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                No users found
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow key={user.id} className="border-gray-700 hover:bg-slate-700">
                <TableCell className="text-gray-200 font-medium">{user.id}</TableCell>
                <TableCell className="text-gray-200">{user.name}</TableCell>
                <TableCell className="text-gray-200">{user.email}</TableCell>
                <TableCell className="text-gray-200">{user.phone || '-'}</TableCell>
                <TableCell className="text-gray-200">{user.role || '-'}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    user.status
                      ? 'bg-green-900/50 text-green-300'
                      : 'bg-red-900/50 text-red-300'
                  }`}>
                    {user.status ? 'Active' : 'Inactive'}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleInfo(user)}
                      className="p-1 hover:bg-blue-900/50 rounded transition"
                      title="View info"
                    >
                      <Eye size={16} className="text-blue-300" />
                    </button>
                    <button
                      onClick={() => handleEdit(user)}
                      className="p-1 hover:bg-yellow-900/50 rounded transition"
                      title="Edit"
                    >
                      <Edit size={16} className="text-yellow-300" />
                    </button>
                    <button
                      onClick={() => handleToggleStatus(user.id)}
                      className="p-1 hover:bg-purple-900/50 rounded transition"
                      title="Toggle status"
                    >
                      {user.status ? (
                        <ToggleRight size={16} className="text-purple-300" />
                      ) : (
                        <ToggleLeft size={16} className="text-purple-300" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="p-1 hover:bg-red-900/50 rounded transition"
                      title="Delete"
                    >
                      <Trash2 size={16} className="text-red-300" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
