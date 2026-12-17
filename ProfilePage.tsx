import { Link, useParams, useSearchParams } from "react-router-dom"
import { initials } from "../components/PersonButton"
import { RoundPhoto, usePhoto } from "../components/PhotoView"
import { canManage } from "../auth"
import { useFamily } from "../store"
import { generationLabel } from "../types"

export function ProfilePage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const family = params.get("family")
  const { personById, childrenOf, session } = useFamily()
  const openPhoto = usePhoto()
  const person = id ? personById(id) : undefined
  const familyPerson = family ? personById(family) : undefined
  const backTo = family ? `/?family=${encodeURIComponent(family)}` : "/"
  const backLabel = familyPerson ? `Back to ${familyPerson.firstName}'s family` : "Back to the tree"
  const personLink = (personId: string) => (family ? `/person/${personId}?family=${encodeURIComponent(family)}` : `/person/${personId}`)

  if (!person || !session) {
    return <section className="panel"><h1>Profile not found</h1><Link to={backTo}>{backLabel}</Link></section>
  }

  const parent = person.parentId ? personById(person.parentId) : undefined
  const children = childrenOf(person.id)
  const admin = canManage(session.role)
  const showContact = admin || person.contactVisibility === "family"
  const tone = person.generation === "root" ? "root" : person.gender === "Male" ? "male" : "female"

  return (
    <article className="profile">
      <Link className="back-up" to={backTo} aria-label={backLabel}><span aria-hidden="true">↑</span></Link>
      <div className="profile-head">
        {person.photoUrl ? (
          <button type="button" className={`avatar ${tone}`} aria-label={`Photograph of ${person.fullName}`} onClick={() => openPhoto({ src: person.photoUrl, name: person.fullName })}>
            <RoundPhoto src={person.photoUrl} />
          </button>
        ) : (
          <span className={`avatar ${tone}`}>{initials(person)}</span>
        )}
        <div>
          <h1>{person.fullName}</h1>
          <p className="muted">{generationLabel[person.generation]}{person.living ? "" : " · Late"}{person.isSample ? " · Sample record" : ""}</p>
        </div>
      </div>
      <dl className="facts">
        <dt>Gender</dt><dd>{person.gender}</dd>
        <dt>Date of birth</dt><dd>{person.dateOfBirth || "Not recorded"}</dd>
        <dt>Date of death</dt><dd>{person.living ? "Still present" : person.dateOfDeath || "Late"}</dd>
        <dt>Marital status</dt><dd>{person.maritalStatus}</dd>
        <dt>Spouse</dt>
        <dd className="spouse-fact">
          {person.spousePhotoUrl && (
            <button type="button" className="avatar" aria-label={`Photograph of ${person.spouseName || "spouse"}`} onClick={() => openPhoto({ src: person.spousePhotoUrl, name: person.spouseName || "Spouse" })}>
              <RoundPhoto src={person.spousePhotoUrl} />
            </button>
          )}
          <span>{person.spouseName || "Not recorded"}</span>
        </dd>
        <dt>Parent</dt><dd>{parent ? <Link to={personLink(parent.id)}>{parent.fullName}</Link> : "Head of the family"}</dd>
        <dt>Children</dt><dd>{children.length === 0 ? "None recorded" : children.map((child) => <div key={child.id}><Link to={personLink(child.id)}>{child.fullName}</Link></div>)}</dd>
        <dt>Occupation</dt><dd>{person.occupation || "Not recorded"}</dd>
        <dt>Organisation</dt><dd>{person.organization || "Not recorded"}</dd>
        <dt>Phone</dt><dd>{showContact ? person.phone || "Not recorded" : "Hidden. Visible to administrators."}</dd>
        <dt>Email</dt><dd>{showContact ? person.email || "Not recorded" : "Hidden. Visible to administrators."}</dd>
        <dt>Social media</dt><dd>{showContact ? person.socials || "Not recorded" : "Hidden. Visible to administrators."}</dd>
        <dt>Location</dt><dd>{[person.city, person.state, person.country].filter(Boolean).join(", ") || "Not recorded"}</dd>
        <dt>Biography</dt><dd>{person.biography || "Not recorded"}</dd>
        <dt>Achievements</dt><dd>{person.achievements || "Not recorded"}</dd>
      </dl>
      <Link to={backTo}>{backLabel}</Link>
    </article>
  )
}
