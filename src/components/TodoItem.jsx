import { useState } from 'react'

function TodoItem({ todo, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)

  function startEditing() {
    setDraft(todo.text)
    setIsEditing(true)
  }

  function saveEdit() {
    const trimmed = draft.trim()
    if (trimmed) onEdit(todo.id, trimmed)
    setIsEditing(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') saveEdit()
    if (event.key === 'Escape') setIsEditing(false)
  }

  if (isEditing) {
    return (
      <li className="todo-item editing">
        <input
          className="edit-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={saveEdit}
          maxLength={200}
          aria-label="Edit task"
          autoFocus
        />
      </li>
    )
  }

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <label className="todo-label">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span onDoubleClick={startEditing}>{todo.text}</span>
      </label>
      <div className="actions">
        <button type="button" onClick={startEditing} aria-label={`Edit "${todo.text}"`}>
          Edit
        </button>
        <button
          type="button"
          className="danger"
          onClick={() => onDelete(todo.id)}
          aria-label={`Delete "${todo.text}"`}
        >
          Delete
        </button>
      </div>
    </li>
  )
}

export default TodoItem
