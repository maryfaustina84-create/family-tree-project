import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useFamily } from "../store"
import { generationLabel, type Generation } from "../types"

export function DirectoryPage() {
  const { people } = useFamily()
  const [name, setName] = useState("")
  const [generation, setGeneration] = useState("all")
  const [parent, setParent] = useState("")
  const [occupation, setOccupation] = useState("")
  const [location, setLocation] = useState("")

  const results = useMemo(() => {
    const needle = name.trim().toLowerCase()
    const parentNeedle = parent.trim().toLowerCase()
    const jobNeedle = occupation.trim().toLowerCase()
    const placeNeedle = location.trim().toLowerCase()
    return people
      .filter((person) => {
        const parentName = people.find((item) => item.id === person.parentId)?.fullName ?? ""
        const place = `${person.city} ${person.state} ${person.country}`.toLowerCase()
        if (needle && !`${person.fullName} ${person.firstName} ${person.surname}`.toLowerCase().includes(needle)) return false
        if (generation !== "all" && person.generation !== generation) return false
        if (parentNeedle && !parentName.toLowerCase().includes(parentNeedle)) return false
        if (jobNeedle && !person.occupation.toLowerCase().includes(jobNeedle)) return false
        if (placeNeedle && !place.includes(placeNeedle)) return false
        return true
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName))
  }, [people, name, generation, parent, occupation, location])

  return (
    <section>
      <h1>Family directory</h1>
      <p className="lede">Search by name, generation, parent, occupation, or location.</p>
      <div className="filters">
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="First name or surname" aria-label="Name" />
        <select value={generation} onChange={(event) => setGeneration(event.target.value)} aria-label="Generation">
          <option value="all">All generations</option>
          {(Object.keys(generationLabel) as Generation[]).map((key) => (
            <option key={key} value={key}>{generationLabel[key]}</option>
          ))}
        </select>
        <input value={parent} onChange={(event) => setParent(event.target.value)} placeholder="Parent's name" aria-label="Parent's name" />
        <input value={occupation} onChange={(event) => setOccupation(event.target.value)} placeholder="Occupation" aria-label="Occupation" />
        <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City, state, or country" aria-label="Location" />
      </div>
      <p className="muted">{results.length} {results.length === 1 ? "person" : "people"}</p>
      <div className="directory">
        {results.map((person) => (
          <Link key={person.id} to={`/person/${person.id}`}>
            <strong>{person.fullName}</strong>
            <span className="muted">{generationLabel[person.generation]} · {person.occupation || "Occupation not recorded"} · {[person.city, person.country].filter(Boolean).join(", ")}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
