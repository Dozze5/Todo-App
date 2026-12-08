const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
]

function FilterBar({ filter, onFilterChange, activeCount, hasCompleted, onClearCompleted }) {
  return (
    <footer className="filter-bar">
      <span>
        {activeCount} {activeCount === 1 ? 'task' : 'tasks'} left
      </span>

      <div className="filters">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={filter === f.value ? 'selected' : ''}
            onClick={() => onFilterChange(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <button type="button" onClick={onClearCompleted} disabled={!hasCompleted}>
        Clear completed
      </button>
    </footer>
  )
}

export default FilterBar
