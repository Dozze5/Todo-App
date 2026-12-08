import { useEffect, useState } from 'react'
import { api } from '../api.js'
import TodoForm from './TodoForm.jsx'
import TodoList from './TodoList.jsx'
import FilterBar from './FilterBar.jsx'

// The to-do screen for ONE logged-in user. Todos now come from the server.
function TodoApp({ user, onLogout, onAuthError }) {
  const [todos, setTodos] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // If the server says our token is bad (401), log out; otherwise show the error.
  function handleError(err) {
    if (err.status === 401) onAuthError()
    else setError(err.message)
  }

  // Load this user's todos once, when the screen first appears.
  useEffect(() => {
    api
      .getTodos()
      .then(setTodos)
      .catch(handleError)
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Actions: ask the server first, then update the screen ----
  async function addTodo(text) {
    try {
      setError('')
      const created = await api.addTodo(text)
      setTodos((prev) => [created, ...prev])
    } catch (err) {
      handleError(err)
    }
  }

  async function updateTodo(id, changes) {
    try {
      setError('')
      const updated = await api.updateTodo(id, changes)
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      handleError(err)
    }
  }

  const toggleTodo = (id) => {
    const todo = todos.find((t) => t.id === id)
    if (todo) updateTodo(id, { completed: !todo.completed })
  }

  const editTodo = (id, text) => updateTodo(id, { text })

  async function deleteTodo(id) {
    try {
      setError('')
      await api.deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      handleError(err)
    }
  }

  async function clearCompleted() {
    try {
      setError('')
      await api.clearCompleted()
      setTodos((prev) => prev.filter((t) => !t.completed))
    } catch (err) {
      handleError(err)
    }
  }

  const visibleTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })
  const activeCount = todos.filter((t) => !t.completed).length

  return (
    <main className="app">
      <header className="top-bar">
        <h1>My To-Do List</h1>
        <div className="user-info">
          <span>Hi, {user.username}</span>
          <button type="button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>

      <TodoForm onAdd={addTodo} />

      {error && <p className="error banner">{error}</p>}

      {loading ? (
        <p className="empty">Loading your tasks...</p>
      ) : (
        <TodoList
          todos={visibleTodos}
          onToggle={toggleTodo}
          onEdit={editTodo}
          onDelete={deleteTodo}
          emptyMessage={todos.length === 0 ? 'Nothing to do yet. Add a task above!' : 'No tasks in this view.'}
        />
      )}

      {todos.length > 0 && (
        <FilterBar
          filter={filter}
          onFilterChange={setFilter}
          activeCount={activeCount}
          hasCompleted={activeCount < todos.length}
          onClearCompleted={clearCompleted}
        />
      )}
    </main>
  )
}

export default TodoApp
