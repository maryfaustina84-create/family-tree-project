import { NavLink, Outlet } from "react-router-dom"
import { roleLabel } from "../auth"
import { useFamily } from "../store"
import { OfflineButton } from "./OfflineButton"
import { PhotoProvider } from "./PhotoView"

export function Layout() {
  const { session, signOut, people } = useFamily()
  const samples = people.filter((person) => person.isSample).length

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <strong>Great Onuora Family</strong>
          <span>Family tree and directory</span>
        </NavLink>
        <nav className="nav">
          <NavLink to="/" end>Tree</NavLink>
          <NavLink to="/directory">Directory</NavLink>
          <NavLink to="/admin">Records</NavLink>
          {session && <span className="who">{session.name} · {roleLabel(session.role)}</span>}
          <OfflineButton />
          <button type="button" onClick={signOut}>Sign out</button>
        </nav>
      </header>
      <PhotoProvider>
      <main className="page">
        {samples > 0 && (
          <div className="banner">
            <p>These are sample records for the Great Onuora family. They can be removed when the real family details are ready to enter.</p>
          </div>
        )}
        <Outlet />
      </main>
      </PhotoProvider>
    </div>
  )
}
