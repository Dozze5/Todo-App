import jwt from 'jsonwebtoken'

// Runs before protected routes. Checks the "Authorization: Bearer <token>"
// header and, if valid, puts the logged-in user's id on req.userId.
export default function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please log in.' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = Number(payload.sub)
    next()
  } catch {
    res.status(401).json({ error: 'Your session has expired. Please log in again.' })
  }
}
