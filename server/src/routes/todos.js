import { Router } from 'express'
import db from '../db.js'
import requireAuth from '../middleware/requireAuth.js'

const router = Router()

// Every route below needs a logged-in user.
router.use(requireAuth)

// Turn a database row into the shape the React app expects.
function toTodo(row) {
  return {
    id: row.id,
    text: row.text,
    completed: row.completed === 1,
    createdAt: row.created_at,
  }
}

function cleanText(text) {
  if (typeof text !== 'string') return null
  const trimmed = text.trim()
  return trimmed && trimmed.length <= 200 ? trimmed : null
}

// IMPORTANT: every query includes "user_id = ?" so a user can only ever
// see or change their OWN todos.

// GET /api/todos
router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM todos WHERE user_id = ? ORDER BY id DESC')
    .all(req.userId)
  res.json(rows.map(toTodo))
})

// POST /api/todos  { text }
router.post('/', (req, res) => {
  const text = cleanText(req.body?.text)
  if (!text) return res.status(400).json({ error: 'Task text must be 1-200 characters.' })

  const result = db
    .prepare('INSERT INTO todos (user_id, text) VALUES (?, ?)')
    .run(req.userId, text)
  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid)
  res.status(201).json(toTodo(row))
})

// DELETE /api/todos/completed  -> clear all completed todos.
// Must be defined before "/:id", or Express would treat "completed" as an id.
router.delete('/completed', (req, res) => {
  db.prepare('DELETE FROM todos WHERE user_id = ? AND completed = 1').run(req.userId)
  res.status(204).end()
})

// PATCH /api/todos/:id  { text?, completed? }
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(id, req.userId)
  if (!row) return res.status(404).json({ error: 'Task not found.' })

  let text = row.text
  if (req.body?.text !== undefined) {
    text = cleanText(req.body.text)
    if (!text) return res.status(400).json({ error: 'Task text must be 1-200 characters.' })
  }

  let completed = row.completed
  if (req.body?.completed !== undefined) {
    if (typeof req.body.completed !== 'boolean') {
      return res.status(400).json({ error: '"completed" must be true or false.' })
    }
    completed = req.body.completed ? 1 : 0
  }

  db.prepare('UPDATE todos SET text = ?, completed = ? WHERE id = ? AND user_id = ?').run(
    text,
    completed,
    id,
    req.userId,
  )
  res.json(toTodo({ ...row, text, completed }))
})

// DELETE /api/todos/:id
router.delete('/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM todos WHERE id = ? AND user_id = ?')
    .run(Number(req.params.id), req.userId)
  if (result.changes === 0) return res.status(404).json({ error: 'Task not found.' })
  res.status(204).end()
})

export default router
