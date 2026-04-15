import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import type { User, Status } from '../types/user'


const fakeApi = {
  getUsers: (): Promise<User[]> =>
    new Promise((res) =>
      setTimeout(() => res([
        { id: 1, name: 'Ten', status: 'active' },
        { id: 2, name: 'Alex', status: 'inactive' }
      ]), 500)
    )
}


export const usersAtom = atomWithStorage<User[]>('users', [])


export const loadingAtom = atom(false)


export const filterAtom = atom<'all' | 'active' | 'inactive'>('all')


export const searchAtom = atom('')


export const fetchUsersAtom = atom(
  null,
  async (_, set) => {
    set(loadingAtom, true)
    const data = await fakeApi.getUsers()
    set(usersAtom, data)
    set(loadingAtom, false)
  }
)


export const addUserAtom = atom(
  null,
  (get, set, payload: { name: string; status: Status }) => {
    const users = get(usersAtom)

    set(usersAtom, [
      ...users,
      { id: Date.now(), ...payload }
    ])
  }
)


export const deleteUserAtom = atom(
  null,
  (get, set, id: number) => {
    const users = get(usersAtom)
    set(usersAtom, users.filter(u => u.id !== id))
  }
)


export const editUserAtom = atom(
  null,
  (get, set, payload: { id: number; name: string; status: Status }) => {
    const users = get(usersAtom)

    set(
      usersAtom,
      users.map(u =>
        u.id === payload.id ? { ...u, ...payload } : u
      )
    )
  }
)

// TOGGLE
export const toggleStatusAtom = atom(
  null,
  (get, set, id: number) => {
    const users = get(usersAtom)

    set(
      usersAtom,
      users.map(u =>
        u.id === id
          ? {
              ...u,
              status: u.status === 'active' ? 'inactive' : 'active'
            }
          : u
      )
    )
  }
)

export const filteredUsersAtom = atom((get) => {
  const users = get(usersAtom)
  const filter = get(filterAtom)
  const search = get(searchAtom).toLowerCase()

  return users
    .filter(u => {
      if (filter === 'active') return u.status === 'active'
      if (filter === 'inactive') return u.status === 'inactive'
      return true
    })
    .filter(u => u.name.toLowerCase().includes(search))
})