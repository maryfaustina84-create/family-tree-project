import { useState, type FormEvent } from "react"
import { Navigate } from "react-router-dom"
import { signIn } from "../auth"
import { useFamily } from "../store"

export function LoginPage() {
  const { session, signIn: storeSignIn } = useFamily()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  if (session) return <Navigate to="/" replace />

  function submit(event: FormEvent) {
    event.preventDefault()
    const next = signIn(email, password)
    if (!next) {
      setError("Those sample details were not recognised.")
      return
    }
    storeSignIn(next)
  }

  return (
    <main className="login">
      <div>
        <form onSubmit={submit}>
          <p className="muted">Great Onuora Family</p>
          <h1>Sign in</h1>
          <p>Sign in with the email and password given to you.</p>
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
          </label>
          <label>
            Password
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
          </label>
          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button className="button primary" type="submit">Sign in</button>
          </div>
        </form>
      </div>
    </main>
  )
}
