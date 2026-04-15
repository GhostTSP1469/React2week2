export type Status = 'active' | 'inactive'

export interface User {
  id: number
  name: string
  status: Status
}