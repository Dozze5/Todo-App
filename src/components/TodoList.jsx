import TodoItem from './TodoItem.jsx'

function TodoList({ todos, onToggle, onEdit, onDelete, emptyMessage }) {
  if (todos.length === 0) {
    return <p className="empty">{emptyMessage}</p>
  }

  return (
    <ul className="todo-list">
      {/* `key` lets React track each item between re-renders. */}
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default TodoList
