import { useEffect, useState } from 'react'
import { api, clearToken, getToken } from './api.js'
import AuthForm from './components/AuthForm.jsx'
import TodoApp from './components/TodoApp.jsx'
import './App.css'

// App only decides WHICH screen to show: log in, or the user's todos.
function App() {
  const [user, setUser] = useState(null)
  // If a token was saved from last time, check it with the server first.
  const [checking, setChecking] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) return
    api
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => clearToken())
      .finally(() => setChecking(false))
  }, [])

  function logout() {
    clearToken()
    setUser(null)
  }

  if (checking) return <p className="empty">Loading...</p>

  if (!user) return <AuthForm onLoggedIn={setUser} />

  // key={user.id} gives each user a fresh TodoApp, so no data leaks between accounts.
  return <TodoApp key={user.id} user={user} onLogout={logout} onAuthError={logout} />
}

export default App
