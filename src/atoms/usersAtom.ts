import { atom } from 'jotai'
import { User } from '@/types/user'

// Initialize users from localStorage or with default data
const getInitialUsers = (): User[] => {
  const stored = localStorage.getItem('users')
  if (stored) {
    return JSON.parse(stored)
  }
  return [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      status: true,
      role: 'Admin'
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+0987654321',
      status: true,
      role: 'User'
    },
    {
      id: 3,
      name: 'Bob Johnson',
      email: 'bob@example.com',
      phone: '+1122334455',
      status: false,
      role: 'User'
    }
  ]
}

// Users list atom
export const usersAtom = atom<User[]>(getInitialUsers())

// Edit modal state
export const editingUserAtom = atom<User | null>(null)
export const isEditModalOpenAtom = atom(false)

// Add modal state
export const isAddModalOpenAtom = atom(false)

// Info modal state
export const infoUserAtom = atom<User | null>(null)
export const isInfoModalOpenAtom = atom(false)

// Save users to localStorage
export const saveUsersAtom = atom(
  null,
  (get, set) => {
    const users = get(usersAtom)
    localStorage.setItem('users', JSON.stringify(users))
  }
)

// Add user
export const addUserAtom = atom(
  null,
  (get, set, newUser: Omit<User, 'id'>) => {
    const users = get(usersAtom)
    const id = Math.max(...users.map(u => u.id), 0) + 1
    const user: User = { ...newUser, id }
    set(usersAtom, [...users, user])
    set(isAddModalOpenAtom, false)
    localStorage.setItem('users', JSON.stringify([...users, user]))
  }
)

// Update user
export const updateUserAtom = atom(
  null,
  (get, set, updatedUser: User) => {
    const users = get(usersAtom)
    const updated = users.map(u => u.id === updatedUser.id ? updatedUser : u)
    set(usersAtom, updated)
    set(editingUserAtom, null)
    set(isEditModalOpenAtom, false)
    localStorage.setItem('users', JSON.stringify(updated))
  }
)

// Delete user
export const deleteUserAtom = atom(
  null,
  (get, set, userId: number) => {
    const users = get(usersAtom)
    const filtered = users.filter(u => u.id !== userId)
    set(usersAtom, filtered)
    localStorage.setItem('users', JSON.stringify(filtered))
  }
)

// Toggle user status
export const toggleUserStatusAtom = atom(
  null,
  (get, set, userId: number) => {
    const users = get(usersAtom)
    const updated = users.map(u =>
      u.id === userId ? { ...u, status: !u.status } : u
    )
    set(usersAtom, updated)
    localStorage.setItem('users', JSON.stringify(updated))
  }
)
