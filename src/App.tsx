
import { useSetAtom } from 'jotai'
import { isAddModalOpenAtom } from '@/atoms/usersAtom'
import { Button } from '@/components/ui/Button'
import { UsersTable } from '@/components/UsersTable'
import { AddUserModal } from '@/components/modals/AddUserModal'
import { EditUserModal } from '@/components/modals/EditUserModal'
import { InfoUserModal } from '@/components/modals/InfoUserModal'
import { Users } from 'lucide-react'

function App() {
  const setIsAddModalOpen = useSetAtom(isAddModalOpenAtom)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 lg:p-8">
      <main className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-500/10 p-2">
                <Users className="h-6 w-6 text-blue-400" />
              </div>
              <h1 className="text-3xl font-bold text-white">Users Management</h1>
            </div>
            <p className="text-gray-400">Manage your users with full CRUD operations</p>
          </div>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            + Add User
          </Button>
        </div>

        {/* Table Content */}
        <div className="space-y-6">
          <UsersTable />
        </div>
      </main>

      {/* Modals */}
      <AddUserModal />
      <EditUserModal />
      <InfoUserModal />
    </div>
  )
}

export default App

export default App
