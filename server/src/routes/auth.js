import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db.js'
import requireAuth from '../middleware/requireAuth.js'

const router = Router()

function makeToken(user) {
  return jwt.sign({ sub: String(user.id), username: user.username }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  })
}

function validate(username, password) {
  if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
    return 'Username must be 3-30 letters, numbers or underscores.'
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
    return 'Password must be at least 6 characters.'
  }
  return null
}

// POST /api/auth/register  { username, password }
router.post('/register', (req, res) => {
  const { username, password } = req.body ?? {}
  const problem = validate(username, password)
  if (problem) return res.status(400).json({ error: problem })

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username)
  if (existing) return res.status(409).json({ error: 'That username is already taken.' })

  // Never store the real password, only a one-way hash of it.
  const passwordHash = bcrypt.hashSync(password, 10)
  const result = db
    .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(username, passwordHash)

  const user = { id: Number(result.lastInsertRowid), username }
  res.status(201).json({ token: makeToken(user), user })
})

// POST /api/auth/login  { username, password }
router.post('/login', (req, res) => {
  const { username, password } = req.body ?? {}
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Username and password are required.' })
  }

  const row = db.prepare('SELECT id, username, password_hash FROM users WHERE username = ?').get(username)
  // Same message for "no such user" and "wrong password", so attackers can't
  // find out which usernames exist.
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Wrong username or password.' })
  }

  const user = { id: row.id, username: row.username }
  res.json({ token: makeToken(user), user })
})

// GET /api/auth/me  -> who am I? (used to check a saved token is still valid)
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, username FROM users WHERE id = ?').get(req.userId)
  if (!user) return res.status(401).json({ error: 'Please log in.' })
  res.json({ user: { id: user.id, username: user.username } })
})

export default router
