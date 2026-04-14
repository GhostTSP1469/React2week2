import { useAtom, useAtomValue } from 'jotai'
import { infoUserAtom, isInfoModalOpenAtom } from '@/atoms/usersAtom'
import { Button } from '@/components/ui/Button'

export function InfoUserModal() {
  const [isOpen, setIsOpen] = useAtom(isInfoModalOpenAtom)
  const infoUser = useAtomValue(infoUserAtom)

  if (!isOpen || !infoUser) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-lg p-6 max-w-md w-full">
        <h2 className="text-xl font-bold text-white mb-4">User Information</h2>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-400">Name</p>
            <p className="text-white font-medium">{infoUser.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">Email</p>
            <p className="text-white font-medium">{infoUser.email}</p>
          </div>
          {infoUser.phone && (
            <div>
              <p className="text-sm text-gray-400">Phone</p>
              <p className="text-white font-medium">{infoUser.phone}</p>
            </div>
          )}
          {infoUser.role && (
            <div>
              <p className="text-sm text-gray-400">Role</p>
              <p className="text-white font-medium">{infoUser.role}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-400">Status</p>
            <p className="text-white font-medium">
              {infoUser.status ? '✓ Active' : '✗ Inactive'}
            </p>
          </div>
        </div>
        <Button
          onClick={() => setIsOpen(false)}
          className="w-full mt-6"
        >
          Close
        </Button>
      </div>
    </div>
  )
}
