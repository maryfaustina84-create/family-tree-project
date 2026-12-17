import { useNavigate } from "react-router-dom"
import type { Person } from "../types"
import { generationLabel } from "../types"
import { RoundPhoto } from "./PhotoView"

export function initials(person: Person) {
  return `${person.firstName.charAt(0)}${person.surname.charAt(0)}`.toUpperCase()
}

export function PersonButton({ person, active = false, match = false }: { person: Person; active?: boolean; match?: boolean }) {
  const navigate = useNavigate()
  const tone = person.generation === "root" ? "root" : person.gender === "Male" ? "male" : "female"
  return (
    <button
      type="button"
      className={`person ${tone} ${active ? "active" : ""} ${match ? "match" : ""}`}
      onClick={() => navigate(`/person/${person.id}`)}
    >
      <span className={`avatar ${tone}`}>{person.photoUrl ? <RoundPhoto src={person.photoUrl} /> : initials(person)}</span>
      <span className="meta">
        <strong>{person.firstName} {person.surname}</strong>
        <small>
          {generationLabel[person.generation]}
          {person.living ? "" : " · Late"}
        </small>
      </span>
    </button>
  )
}
