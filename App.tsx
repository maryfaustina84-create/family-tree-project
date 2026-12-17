import type { ReactNode } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { Layout } from "./components/Layout"
import { AdminPage } from "./pages/AdminPage"
import { DirectoryPage } from "./pages/DirectoryPage"
import { LoginPage } from "./pages/LoginPage"
import { ProfilePage } from "./pages/ProfilePage"
import { TreePage } from "./pages/TreePage"
import { useFamily } from "./store"

function Private({ children }: { children: ReactNode }) {
  const { session } = useFamily()
  if (!session) return <Navigate to="/login" replace />
  return children
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Private><Layout /></Private>}>
        <Route path="/" element={<TreePage />} />
        <Route path="/directory" element={<DirectoryPage />} />
        <Route path="/person/:id" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
