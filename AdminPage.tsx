import { useMemo, useState, type FormEvent } from "react"
import { canManage } from "../auth"
import { uploadPhoto } from "../records"
import { RoundPhoto, usePhoto } from "../components/PhotoView"
import { blankPerson, useFamily, withFullName } from "../store"
import type { Gender, MaritalStatus, Person } from "../types"
import { generationLabel, nextGeneration } from "../types"

export function AdminPage() {
  const { people, session, savePerson, deletePerson, importPeople } = useFamily()
  const [selectedId, setSelectedId] = useState<string | "new" | null>(people[0]?.id ?? null)
  const [message, setMessage] = useState("")

  const selected = useMemo(() => {
    if (selectedId === "new") return blankPerson(people.find((person) => person.generation === "root") ?? null)
    return people.find((person) => person.id === selectedId) ?? null
  }, [people, selectedId])

  if (!session) return null
  if (!canManage(session.role)) {
    return (
      <section className="panel">
        <h1>Records</h1>
        <p>Family members can view the tree and directory. Adding and editing records is limited to administrators.</p>
      </section>
    )
  }

  async function onSave(person: Person) {
    const shared = await savePerson(person)
    setSelectedId(person.id)
    setMessage(shared ? "Record saved. Anyone who opens the family site can see it." : "Record saved on this browser only. Open the live family site and save again.")
  }

  async function onDelete(id: string) {
    const person = people.find((item) => item.id === id)
    if (!person) return
    const confirmed = window.confirm(`Remove ${person.fullName} and everyone recorded under them?`)
    if (!confirmed) return
    const shared = await deletePerson(id)
    setSelectedId(null)
    setMessage(shared ? "Record removed for everyone." : "Record removed on this browser only.")
  }

  function onExport() {
    const blob = new Blob([JSON.stringify(people, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "onuora-family-records.json"
    link.click()
    URL.revokeObjectURL(url)
  }

  function onImport(file: File) {
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Person[]
        if (!Array.isArray(parsed)) throw new Error("The file is not a list of people.")
        const shared = await importPeople(parsed)
        setMessage(shared ? "Records imported. Anyone who opens the family site can see them." : "Records imported on this browser only.")
      } catch {
        setMessage("That file could not be read. Use a JSON file exported from this page.")
      }
    }
    reader.readAsText(file)
  }

  return (
    <section>
      <h1>Family records</h1>
      <p className="lede">Add each person here. Saved records and photographs are kept for the whole family, not just this browser.</p>
      {message && <p className="banner">{message}</p>}
      <div className="actions">
        <button type="button" className="button primary" onClick={() => setSelectedId("new")}>Add a person</button>
        <button type="button" className="button" onClick={onExport}>Download records</button>
        <label className="button">
          Upload records
          <input
            type="file"
            accept="application/json"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) onImport(file)
            }}
          />
        </label>
      </div>
      <div className="admin-layout">
        <div className="people-list">
          {people.length === 0 && <p className="muted">No records yet.</p>}
          {people
            .slice()
            .sort((a, b) => a.fullName.localeCompare(b.fullName))
            .map((person) => (
              <button
                key={person.id}
                type="button"
                className={person.id === selected?.id ? "selected" : ""}
                onClick={() => setSelectedId(person.id)}
              >
                {person.fullName}
                <br />
                <span className="muted">{generationLabel[person.generation]}{person.isSample ? " · Sample" : ""}</span>
              </button>
            ))}
        </div>
        {selected && (
          <PersonForm
            key={selected.id}
            initial={selected}
            people={people}
            onSave={onSave}
            onDelete={selectedId === "new" ? undefined : () => onDelete(selected.id)}
          />
        )}
      </div>
    </section>
  )
}

function PersonForm({
  initial,
  people,
  onSave,
  onDelete,
}: {
  initial: Person
  people: Person[]
  onSave: (person: Person) => void
  onDelete?: () => void
}) {
  const [person, setPerson] = useState(initial)
  const [error, setError] = useState("")
  const [uploading, setUploading] = useState(false)
  const openPhoto = usePhoto()

  function update<K extends keyof Person>(key: K, value: Person[K]) {
    setPerson((current) => {
      const next = { ...current, [key]: value }
      if (key === "parentId") {
        const parent = people.find((item) => item.id === value)
        next.generation = parent ? nextGeneration(parent.generation) ?? current.generation : "root"
      }
      return next
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!person.firstName.trim() || !person.surname.trim()) {
      setError("Enter a surname and a first name.")
      return
    }
    setError("")
    onSave(withFullName(person))
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <h2 className="wide">{initial.firstName ? person.fullName || "Edit record" : "New person"}</h2>
      <label>Surname<input value={person.surname} onChange={(event) => update("surname", event.target.value)} required /></label>
      <label>First name<input value={person.firstName} onChange={(event) => update("firstName", event.target.value)} required /></label>
      <label className="wide">Other names<input value={person.otherNames} onChange={(event) => update("otherNames", event.target.value)} /></label>
      <label className="wide">
        Photograph
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={async (event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (!file) return
            setUploading(true)
            setError("")
            try {
              update("photoUrl", await uploadPhoto(file))
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "The photograph could not be saved.")
            } finally {
              setUploading(false)
            }
          }}
        />
      </label>
      {person.photoUrl && (
        <button type="button" className="photo-preview" aria-label={`Photograph of ${person.fullName || "this person"}`} onClick={() => openPhoto({ src: person.photoUrl, name: person.fullName || "Photograph" })}>
          <RoundPhoto src={person.photoUrl} />
        </button>
      )}
      <label>
        Gender
        <select value={person.gender} onChange={(event) => update("gender", event.target.value as Gender)}>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>
      </label>
      <label>
        Parent
        <select value={person.parentId ?? ""} onChange={(event) => update("parentId", event.target.value || null)}>
          <option value="">No parent (head of a line)</option>
          {people.filter((item) => item.id !== person.id).map((item) => (
            <option key={item.id} value={item.id}>{item.fullName}</option>
          ))}
        </select>
      </label>
      <label>Date of birth<input type="date" value={person.dateOfBirth} onChange={(event) => update("dateOfBirth", event.target.value)} /></label>
      <label>
        Marital status
        <select value={person.maritalStatus} onChange={(event) => update("maritalStatus", event.target.value as MaritalStatus)}>
          <option>Single</option>
          <option>Married</option>
          <option>Divorced</option>
          <option>Widowed</option>
        </select>
      </label>
      <label className="wide">Spouse<input value={person.spouseName} onChange={(event) => update("spouseName", event.target.value)} /></label>
      <label className="wide">
        Spouse photograph
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={async (event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (!file) return
            setUploading(true)
            setError("")
            try {
              update("spousePhotoUrl", await uploadPhoto(file))
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "The photograph could not be saved.")
            } finally {
              setUploading(false)
            }
          }}
        />
      </label>
      {person.spousePhotoUrl && (
        <button type="button" className="photo-preview" aria-label={`Photograph of ${person.spouseName || "spouse"}`} onClick={() => openPhoto({ src: person.spousePhotoUrl, name: person.spouseName || "Spouse" })}>
          <RoundPhoto src={person.spousePhotoUrl} />
        </button>
      )}
      <label className="wide">
        <span>
          <input type="checkbox" checked={person.living} onChange={(event) => update("living", event.target.checked)} /> Still present
        </span>
      </label>
      {!person.living && (
        <label className="wide">Date of death<input type="date" value={person.dateOfDeath} onChange={(event) => update("dateOfDeath", event.target.value)} /></label>
      )}
      <label>Occupation<input value={person.occupation} onChange={(event) => update("occupation", event.target.value)} /></label>
      <label>Organisation<input value={person.organization} onChange={(event) => update("organization", event.target.value)} /></label>
      <label>Phone<input value={person.phone} onChange={(event) => update("phone", event.target.value)} /></label>
      <label>Email<input value={person.email} onChange={(event) => update("email", event.target.value)} /></label>
      <label className="wide">Social media handle<input value={person.socials} onChange={(event) => update("socials", event.target.value)} placeholder="Instagram, Facebook, X, TikTok, or WhatsApp" /></label>
      <label>City<input value={person.city} onChange={(event) => update("city", event.target.value)} /></label>
      <label>State<input value={person.state} onChange={(event) => update("state", event.target.value)} /></label>
      <label>Country<input value={person.country} onChange={(event) => update("country", event.target.value)} /></label>
      <label className="wide">Biography<textarea rows={3} value={person.biography} onChange={(event) => update("biography", event.target.value)} /></label>
      <label className="wide">Achievements<textarea rows={2} value={person.achievements} onChange={(event) => update("achievements", event.target.value)} /></label>
      {error && <p className="error wide">{error}</p>}
      <div className="actions wide">
        <button className="button primary" type="submit">Save record</button>
        {onDelete && <button className="button danger" type="button" onClick={onDelete}>Remove this person</button>}
      </div>
    </form>
  )
}
