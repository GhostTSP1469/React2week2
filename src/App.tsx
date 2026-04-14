
import axios from 'axios'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import './App.css'

const API_URL = 'http://37.27.29.18:8001/api/to-dos'
const IMAGES_URL = 'http://37.27.29.18:8001/images/'

interface ApiResponse<T> {
  data: T
  errors: string[]
  statusCode: number
}

interface TodoImage {
  id: number
  imageName: string
}

interface TodoItem {
  id: number
  name: string
  description: string
  isCompleted: boolean
  images: TodoImage[]
}

const sortTodos = (items: TodoItem[]) => [...items].sort((a, b) => b.id - a.id)

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data as
      | { errors?: string[]; message?: string; title?: string }
      | undefined

    if (Array.isArray(responseData?.errors) && responseData.errors.length > 0) {
      return responseData.errors.join(', ')
    }

    if (typeof responseData?.message === 'string' && responseData.message.trim()) {
      return responseData.message
    }

    if (typeof responseData?.title === 'string' && responseData.title.trim()) {
      return responseData.title
    }

    if (error.message.trim()) {
      return error.message
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  return 'Something went wrong while talking to the API.'
}

const fetchTodos = async () => {
  const response = await axios.get<ApiResponse<TodoItem[]>>(API_URL)
  return sortTodos(response.data.data ?? [])
}

const fetchTodoById = async (id: number) => {
  const response = await axios.get<ApiResponse<TodoItem>>(`${API_URL}/${id}`)
  return response.data.data
}

const createTodo = async (name: string, description: string, files: File[]) => {
  const formData = new FormData()
  formData.append('Name', name.trim())
  formData.append('Description', description.trim())
  files.forEach((file) => formData.append('Images', file))
  await axios.post(API_URL, formData)
}

const updateTodo = async (payload: {
  id: number
  name: string
  description: string
  isCompleted: boolean
}) => {
  await axios.put(API_URL, {
    id: payload.id,
    name: payload.name.trim(),
    description: payload.description.trim(),
    isCompleted: payload.isCompleted,
  })
}

const deleteTodo = async (id: number) => {
  await axios.delete(API_URL, { params: { id } })
}

const addImages = async (id: number, files: File[]) => {
  const formData = new FormData()
  files.forEach((file) => formData.append('Images', file))
  await axios.post(`${API_URL}/${id}/images`, formData)
}

const deleteImage = async (imageId: number) => {
  await axios.delete(`${API_URL}/images/${imageId}`)
}

function App() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [lookupId, setLookupId] = useState('')
  const [lookupTodo, setLookupTodo] = useState<TodoItem | null>(null)
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null)

  const [createName, setCreateName] = useState('')
  const [createDescription, setCreateDescription] = useState('')
  const [createFiles, setCreateFiles] = useState<File[]>([])

  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCompleted, setEditCompleted] = useState(false)
  const [editFiles, setEditFiles] = useState<File[]>([])

  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const refreshTodos = async () => {
    const items = await fetchTodos()
    setTodos(items)

    if (lookupTodo) {
      const freshLookupTodo = items.find((item) => item.id === lookupTodo.id) ?? null
      setLookupTodo(freshLookupTodo)
    }

    if (editingTodo) {
      const freshEditingTodo = items.find((item) => item.id === editingTodo.id) ?? null
      setEditingTodo(freshEditingTodo)
    }

    return items
  }

  const hydrateEditor = (todo: TodoItem) => {
    setEditingTodo(todo)
    setEditName(todo.name)
    setEditDescription(todo.description)
    setEditCompleted(todo.isCompleted)
    setEditFiles([])
  }

  const runAction = async <T,>(
    actionName: string,
    task: () => Promise<T>,
    successMessage?: string,
  ) => {
    setBusyAction(actionName)
    setError(null)
    setSuccess(null)

    try {
      const result = await task()
      if (successMessage) {
        setSuccess(successMessage)
      }
      return result
    } catch (actionError) {
      setError(getErrorMessage(actionError))
      throw actionError
    } finally {
      setBusyAction(null)
    }
  }

  useEffect(() => {
    void runAction(
      'load',
      async () => {
        await refreshTodos()
      },
    )
  }, [])

  const handleCreateFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCreateFiles(Array.from(event.target.files ?? []))
  }

  const handleEditFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEditFiles(Array.from(event.target.files ?? []))
  }

  const handleLookupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const id = Number(lookupId)
    if (!Number.isInteger(id) || id <= 0) {
      setError('Enter a valid todo id.')
      setSuccess(null)
      return
    }

    try {
      const todo = await runAction('lookup', () => fetchTodoById(id))
      setLookupTodo(todo)
      setSuccess(`Todo #${id} loaded.`)
    } catch {
      setLookupTodo(null)
    }
  }

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!createName.trim() || !createDescription.trim()) {
      setError('Name and description are required.')
      setSuccess(null)
      return
    }

    if (createFiles.length === 0) {
      setError('Add at least one image before creating a todo.')
      setSuccess(null)
      return
    }

    try {
      await runAction(
        'create',
        async () => {
          await createTodo(createName, createDescription, createFiles)
          await refreshTodos()
          setCreateName('')
          setCreateDescription('')
          setCreateFiles([])
        },
        'Todo created successfully.',
      )
    } catch {
      return
    }
  }

  const handleStartEdit = async (todoId: number) => {
    try {
      const todo = await runAction('open-edit', () => fetchTodoById(todoId))
      hydrateEditor(todo)
    } catch {
      return
    }
  }

  const handleUpdateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!editingTodo) {
      return
    }

    if (!editName.trim() || !editDescription.trim()) {
      setError('Name and description are required.')
      setSuccess(null)
      return
    }

    try {
      await runAction(
        'update',
        async () => {
          await updateTodo({
            id: editingTodo.id,
            name: editName,
            description: editDescription,
            isCompleted: editCompleted,
          })

          if (editFiles.length > 0) {
            await addImages(editingTodo.id, editFiles)
          }

          const freshTodo = await fetchTodoById(editingTodo.id)
          hydrateEditor(freshTodo)
          setLookupTodo((currentTodo) =>
            currentTodo?.id === freshTodo.id ? freshTodo : currentTodo,
          )
          await refreshTodos()
        },
        'Todo updated successfully.',
      )
    } catch {
      return
    }
  }

  const handleDeleteTodo = async (todoId: number) => {
    if (!window.confirm(`Delete todo #${todoId}?`)) {
      return
    }

    try {
      await runAction(
        'delete',
        async () => {
          await deleteTodo(todoId)
          const freshTodos = await refreshTodos()

          if (lookupTodo?.id === todoId) {
            setLookupTodo(null)
          }

          if (editingTodo?.id === todoId) {
            setEditingTodo(null)
            setEditName('')
            setEditDescription('')
            setEditCompleted(false)
            setEditFiles([])
          }

          if (freshTodos.length === 0) {
            setSuccess('Todo deleted. The list is now empty.')
          }
        },
        'Todo deleted successfully.',
      )
    } catch {
      return
    }
  }

  const handleDeleteImage = async (todoId: number, imageId: number) => {
    try {
      await runAction(
        'delete-image',
        async () => {
          await deleteImage(imageId)
          const freshTodo = await fetchTodoById(todoId)
          hydrateEditor(freshTodo)
          setLookupTodo((currentTodo) =>
            currentTodo?.id === freshTodo.id ? freshTodo : currentTodo,
          )
          await refreshTodos()
        },
        'Image deleted successfully.',
      )
    } catch {
      return
    }
  }

  const isBusy = busyAction !== null

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 shadow-2xl shadow-slate-950/40">
          <div className="grid gap-6 px-6 py-8 lg:grid-cols-[1.25fr_0.75fr] lg:px-8">
            <div className="space-y-4">
              <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">
                Todo CRUD
              </span>
              <div className="space-y-3">
                
                
              </div>
            </div>

            <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 text-sm text-slate-300">
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <span>Total todos</span>
                <strong className="text-xl text-white">{todos.length}</strong>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <span>Completed</span>
                <strong className="text-xl text-emerald-300">
                  {todos.filter((todo) => todo.isCompleted).length}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  void runAction(
                    'reload',
                    async () => {
                      await refreshTodos()
                    },
                    'Todo list refreshed.',
                  )
                }}
                disabled={isBusy}
                className="inline-flex h-11 items-center justify-center rounded-2xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyAction === 'reload' || busyAction === 'load' ? 'Loading...' : 'Reload list'}
              </button>
            </div>
          </div>
        </section>

        {(error || success) && (
          <section className="grid gap-3">
            {error && (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                {success}
              </div>
            )}
          </section>
        )}

        <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
          <div className="grid gap-6">
            <form
              onSubmit={handleCreateSubmit}
              className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/20"
            >
              <div className="mb-5 space-y-2">
                <h2 className="text-2xl font-bold text-white">Create todo</h2>
                <p className="text-sm text-slate-400">
                  `POST /api/to-dos` uses multipart form data and requires images.
                </p>
              </div>

              <div className="grid gap-4">
                <label className="grid gap-2 text-sm text-slate-300">
                  <span>Name</span>
                  <input
                    value={createName}
                    onChange={(event) => setCreateName(event.target.value)}
                    disabled={isBusy}
                    className="h-11 rounded-2xl border border-slate-700 bg-slate-950 px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                    placeholder="Task title"
                  />
                </label>

                <label className="grid gap-2 text-sm text-slate-300">
                  <span>Description</span>
                  <textarea
                    value={createDescription}
                    onChange={(event) => setCreateDescription(event.target.value)}
                    disabled={isBusy}
                    rows={4}
                    className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                    placeholder="Task description"
                  />
                </label>

                <label className="grid gap-2 text-sm text-slate-300">
                  <span>Images</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleCreateFilesChange}
                    disabled={isBusy}
                    className="rounded-2xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300 file:mr-3 file:rounded-xl file:border-0 file:bg-cyan-400 file:px-3 file:py-2 file:font-semibold file:text-slate-950"
                  />
                </label>

                {createFiles.length > 0 && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
                    {createFiles.map((file) => (
                      <div key={`${file.name}-${file.lastModified}`}>{file.name}</div>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex h-11 items-center justify-center rounded-2xl bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busyAction === 'create' ? 'Creating...' : 'Create todo'}
                </button>
              </div>
            </form>

            <form
              onSubmit={handleLookupSubmit}
              className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/20"
            >
              <div className="mb-5 space-y-2">
                <h2 className="text-2xl font-bold text-white">Get by id</h2>
                <p className="text-sm text-slate-400">
                  Load one todo through `GET /api/to-dos/{'{id}'}`.
                </p>
              </div>

              <div className="grid gap-4">
                <label className="grid gap-2 text-sm text-slate-300">
                  <span>Todo id</span>
                  <input
                    type="number"
                    min="1"
                    value={lookupId}
                    onChange={(event) => setLookupId(event.target.value)}
                    disabled={isBusy}
                    className="h-11 rounded-2xl border border-slate-700 bg-slate-950 px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                    placeholder="3897"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex h-11 items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 px-4 text-sm font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busyAction === 'lookup' ? 'Searching...' : 'Find todo'}
                </button>
              </div>
            </form>

            {lookupTodo && (
              <article className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/20">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">
                      Todo #{lookupTodo.id}
                    </p>
                    <h3 className="mt-2 text-xl font-bold text-white">{lookupTodo.name}</h3>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      lookupTodo.isCompleted
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : 'bg-amber-500/15 text-amber-200'
                    }`}
                  >
                    {lookupTodo.isCompleted ? 'Completed' : 'In progress'}
                  </span>
                </div>

                <p className="text-sm leading-6 text-slate-300">{lookupTodo.description}</p>

                {lookupTodo.images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {lookupTodo.images.map((image) => (
                      <img
                        key={image.id}
                        src={`${IMAGES_URL}${image.imageName}`}
                        alt={lookupTodo.name}
                        className="aspect-square w-full rounded-2xl object-cover"
                      />
                    ))}
                  </div>
                )}
              </article>
            )}

            {editingTodo && (
              <form
                onSubmit={handleUpdateSubmit}
                className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/20"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-white">
                      Edit todo #{editingTodo.id}
                    </h2>
                    <p className="text-sm text-slate-400">
                      `PUT /api/to-dos` updates the text and status. New images are uploaded
                      separately.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingTodo(null)
                      setEditName('')
                      setEditDescription('')
                      setEditCompleted(false)
                      setEditFiles([])
                    }}
                    className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300 transition hover:border-slate-500 hover:text-white"
                  >
                    Close
                  </button>
                </div>

                <div className="grid gap-4">
                  <label className="grid gap-2 text-sm text-slate-300">
                    <span>Name</span>
                    <input
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      disabled={isBusy}
                      className="h-11 rounded-2xl border border-slate-700 bg-slate-950 px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                    />
                  </label>

                  <label className="grid gap-2 text-sm text-slate-300">
                    <span>Description</span>
                    <textarea
                      value={editDescription}
                      onChange={(event) => setEditDescription(event.target.value)}
                      disabled={isBusy}
                      rows={4}
                      className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                    />
                  </label>

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={editCompleted}
                      onChange={(event) => setEditCompleted(event.target.checked)}
                      disabled={isBusy}
                      className="h-4 w-4 rounded border-slate-500 bg-slate-950"
                    />
                    Mark as completed
                  </label>

                  {editingTodo.images.length > 0 && (
                    <div className="grid gap-3">
                      <p className="text-sm font-semibold text-white">Current images</p>
                      <div className="grid grid-cols-2 gap-3">
                        {editingTodo.images.map((image) => (
                          <div
                            key={image.id}
                            className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70"
                          >
                            <img
                              src={`${IMAGES_URL}${image.imageName}`}
                              alt={editingTodo.name}
                              className="aspect-square w-full object-cover"
                            />
                            <div className="flex items-center justify-between gap-3 px-3 py-3">
                              <span className="truncate text-xs text-slate-400">
                                #{image.id}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  void handleDeleteImage(editingTodo.id, image.id)
                                }}
                                disabled={isBusy}
                                className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                Delete image
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <label className="grid gap-2 text-sm text-slate-300">
                    <span>Add more images</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleEditFilesChange}
                      disabled={isBusy}
                      className="rounded-2xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300 file:mr-3 file:rounded-xl file:border-0 file:bg-cyan-400 file:px-3 file:py-2 file:font-semibold file:text-slate-950"
                    />
                  </label>

                  {editFiles.length > 0 && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
                      {editFiles.map((file) => (
                        <div key={`${file.name}-${file.lastModified}`}>{file.name}</div>
                      ))}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex h-11 items-center justify-center rounded-2xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busyAction === 'update' ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/20">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">All todos</h2>
                <p className="text-sm text-slate-400">
                  Loaded from `GET /api/to-dos`.
                </p>
              </div>
            </div>

            {busyAction === 'load' && todos.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-10 text-center text-sm text-slate-400">
                Loading todos...
              </div>
            ) : todos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-10 text-center text-sm text-slate-400">
                No todos yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {todos.map((todo) => (
                  <article
                    key={todo.id}
                    className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/70"
                  >
                    <div className="grid gap-5 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="rounded-full border border-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                              #{todo.id}
                            </span>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                todo.isCompleted
                                  ? 'bg-emerald-500/15 text-emerald-200'
                                  : 'bg-amber-500/15 text-amber-200'
                              }`}
                            >
                              {todo.isCompleted ? 'Completed' : 'In progress'}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold text-white">{todo.name}</h3>
                          <p className="max-w-3xl text-sm leading-6 text-slate-300">
                            {todo.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              void handleStartEdit(todo.id)
                            }}
                            disabled={isBusy}
                            className="inline-flex h-10 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-400/10 px-4 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void handleDeleteTodo(todo.id)
                            }}
                            disabled={isBusy}
                            className="inline-flex h-10 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {todo.images.length > 0 && (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                          {todo.images.map((image) => (
                            <img
                              key={image.id}
                              src={`${IMAGES_URL}${image.imageName}`}
                              alt={todo.name}
                              className="aspect-square w-full rounded-2xl object-cover"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>
    </div>
  )
}

export default App
