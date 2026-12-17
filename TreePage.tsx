import { useState } from "react"
import { FamilyTree } from "../components/FamilyTree"
import { useFamily } from "../store"

export function TreePage() {
  const { people } = useFamily()
  const [query, setQuery] = useState("")
  const hasRoot = people.some((person) => person.parentId === null)

  if (!hasRoot) {
    return (
      <section className="empty panel">
        <h1>The family tree is empty</h1>
        <p>An administrator can add the family from the Records page.</p>
      </section>
    )
  }

  return (
    <section className="tree-page">
      <header className="tree-intro">
        <div className="tree-toolbar">
          <h1>Our family tree</h1>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
            aria-label="Search the tree by name"
          />
        </div>
      </header>
      <FamilyTree query={query} />
    </section>
  )
}
