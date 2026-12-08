import { useState } from 'react'

// A "controlled" input: React state holds what the user is typing.
function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault() // stop the browser from reloading the page
    const trimmed = text.trim()
    if (!trimmed) {
      setError('Please type a task first.')
      return
    }
    onAdd(trimmed)
    setText('')
    setError('')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What needs to be done?"
        maxLength={200}
        aria-label="New task"
        autoFocus
      />
      <button type="submit">Add</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

export default TodoForm
