import { useAtom } from 'jotai'
import {
  filteredUsersAtom,
  fetchUsersAtom,
  addUserAtom,
  deleteUserAtom,
  editUserAtom,
  toggleStatusAtom,
  filterAtom,
  searchAtom,
  loadingAtom
} from '@/atoms/usersAtoms'
import { useEffect, useState } from 'react'
import type { Status } from '../types/user'

export default function UserApp() {
  const [users] = useAtom(filteredUsersAtom)
  const [loading] = useAtom(loadingAtom)

  const [, fetchUsers] = useAtom(fetchUsersAtom)
  const [, addUser] = useAtom(addUserAtom)
  const [, deleteUser] = useAtom(deleteUserAtom)
  const [, editUser] = useAtom(editUserAtom)
  const [, toggleStatus] = useAtom(toggleStatusAtom)

  const [filter, setFilter] = useAtom(filterAtom)
  const [search, setSearch] = useAtom(searchAtom)

  const [name, setName] = useState('')
  const [status, setStatus] = useState<Status>('active')
  const [editingId, setEditingId] = useState<number | null>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<'add' | 'edit' | 'info'>('add')

  
  useEffect(() => {
    const stored = localStorage.getItem('users')
    if (!stored) {
      fetchUsers()
    }
  }, [])

  const openAdd = () => {
    setMode('add')
    setName('')
    setStatus('active')
    setIsOpen(true)
  }

  const openEdit = (id: number, name: string, status: Status) => {
    setMode('edit')
    setEditingId(id)
    setName(name)
    setStatus(status)
    setIsOpen(true)
  }

  const openInfo = (name: string, status: Status) => {
    setMode('info')
    setName(name)
    setStatus(status)
    setIsOpen(true)
  }

  const handleSubmit = () => {
    if (!name.trim()) return

    if (mode === 'edit' && editingId !== null) {
      editUser({ id: editingId, name, status })
    } else if (mode === 'add') {
      addUser({ name, status })
    }

    setIsOpen(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Users CRUD</h1>

        <div className="flex gap-3 mb-4">
          <input
            className="border rounded-lg px-3 py-2 w-full"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border rounded-lg px-3 py-2"
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as 'all' | 'active' | 'inactive')
            }
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={openAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            + Add
          </button>
        </div>

        {loading && <p>Loading...</p>}

        <table className="w-full">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t">
                <td className="p-3">{user.id}</td>
                <td className="p-3">{user.name}</td>

                <td
                  onClick={() => toggleStatus(user.id)}
                  className={`p-3 cursor-pointer ${
                    user.status === 'active'
                      ? 'text-green-600'
                      : 'text-red-500'
                  }`}
                >
                  {user.status}
                </td>

                <td className="p-3 flex gap-2">
                  <button onClick={() => openInfo(user.name, user.status)}>
                    Info
                  </button>

                  <button
                    onClick={() =>
                      openEdit(user.id, user.name, user.status)
                    }
                  >
                    Edit
                  </button>

                  <button onClick={() => deleteUser(user.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        
        {isOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-xl w-[300px]">
              <h2 className="text-lg font-bold mb-3">
                {mode === 'add' && 'Add'}
                {mode === 'edit' && 'Edit'}
                {mode === 'info' && 'Info'}
              </h2>

              {mode !== 'info' ? (
                <div className="flex flex-col gap-2">
                  <input
                    className="border p-2"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />

                  <select
                    className="border p-2"
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as Status)
                    }
                  >
                    <option value="active">active</option>
                    <option value="inactive">inactive</option>
                  </select>

                  <button
                    onClick={handleSubmit}
                    className="bg-blue-500 text-white p-2"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <p>Name: {name}</p>
                  <p>Status: {status}</p>
                </>
              )}

              <button onClick={() => setIsOpen(false)} className="mt-3">
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}