import express from 'express'
import authRoutes from './routes/auth.js'
import todoRoutes from './routes/todos.js'

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy server/.env.example to server/.env and set it.')
  process.exit(1)
}

const app = express()
const PORT = process.env.PORT || 3001

app.use(express.json()) // lets us read JSON request bodies as req.body

app.use('/api/auth', authRoutes)
app.use('/api/todos', todoRoutes)

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

// Catches any unexpected error so the server replies instead of crashing.
app.use((err, req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON.' })
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server.' })
})

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`)
})
