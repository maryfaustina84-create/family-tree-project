import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { fetchPeople, publishPeople, withPhoto } from "./records"
import type { Person, Session } from "./types"
import { nextGeneration } from "./types"

const PEOPLE_KEY = "onuora-family-people-v3"
const SESSION_KEY = "onuora-family-session-v1"

interface FamilyContextValue {
  people: Person[]
  session: Session | null
  signIn: (session: Session) => void
  signOut: () => void
  savePerson: (person: Person) => Promise<boolean>
  deletePerson: (id: string) => Promise<boolean>
  importPeople: (people: Person[]) => Promise<boolean>
  childrenOf: (id: string) => Person[]
  personById: (id: string) => Person | undefined
}

const FamilyContext = createContext<FamilyContextValue | null>(null)

function readPeople(): Person[] {
  try {
    const raw = localStorage.getItem(PEOPLE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Person[]
    return Array.isArray(parsed) ? parsed.map(withPhoto) : []
  } catch {
    return []
  }
}

function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [people, setPeople] = useState<Person[]>(readPeople)
  const [session, setSession] = useState<Session | null>(readSession)

  useEffect(() => {
    localStorage.setItem(PEOPLE_KEY, JSON.stringify(people))
  }, [people])

  useEffect(() => {
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else sessionStorage.removeItem(SESSION_KEY)
  }, [session])

  useEffect(() => {
    if (!session) return
    let cancel = false
    ;(async () => {
      const remote = await fetchPeople()
      if (cancel || !remote) return
      if (remote.length > 0) {
        setPeople(remote)
        return
      }
      const local = readPeople()
      if (local.length > 0) {
        const saved = await publishPeople(local)
        if (saved && !cancel) setPeople(local)
      }
    })()
    return () => {
      cancel = true
    }
  }, [session])

  const value = useMemo<FamilyContextValue>(() => {
    const childrenOf = (id: string) =>
      people
        .filter((person) => person.parentId === id)
        .sort((a, b) => a.dateOfBirth.localeCompare(b.dateOfBirth) || a.id.localeCompare(b.id))

    return {
      people,
      session,
      signIn: (next) => setSession(next),
      signOut: () => setSession(null),
      savePerson: async (person) => {
        const next = (() => {
          const index = people.findIndex((item) => item.id === person.id)
          if (index === -1) return [...people, person]
          const copy = people.slice()
          copy[index] = person
          return copy
        })()
        setPeople(next)
        return publishPeople(next)
      },
      deletePerson: async (id) => {
        const drop = new Set<string>([id])
        let grew = true
        while (grew) {
          grew = false
          people.forEach((person) => {
            if (person.parentId && drop.has(person.parentId) && !drop.has(person.id)) {
              drop.add(person.id)
              grew = true
            }
          })
        }
        const next = people.filter((person) => !drop.has(person.id))
        setPeople(next)
        return publishPeople(next)
      },
      importPeople: async (next) => {
        const ready = next.map(withPhoto)
        setPeople(ready)
        return publishPeople(ready)
      },
      childrenOf,
      personById: (id) => people.find((person) => person.id === id),
    }
  }, [people, session])

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>
}

export function useFamily() {
  const value = useContext(FamilyContext)
  if (!value) throw new Error("useFamily must be used within FamilyProvider")
  return value
}

export function blankPerson(parent: Person | null): Person {
  const generation = parent ? nextGeneration(parent.generation) ?? "great-great-grandchild" : "root"
  return {
    id: `member-${Date.now()}`,
    surname: "Onuora",
    firstName: "",
    otherNames: "",
    fullName: "",
    gender: "Female",
    generation,
    parentId: parent?.id ?? null,
    spouseName: "",
    spousePhotoUrl: "",
    dateOfBirth: "",
    living: true,
    dateOfDeath: "",
    maritalStatus: "Single",
    occupation: "",
    organization: "",
    phone: "",
    email: "",
    socials: "",
    city: "",
    state: "",
    country: "",
    biography: "",
    achievements: "",
    photoUrl: "",
    contactVisibility: generation === "great-grandchild" || generation === "great-great-grandchild" ? "admins" : "family",
    isSample: false,
  }
}

export function withFullName(person: Person): Person {
  const other = person.otherNames.trim() ? ` ${person.otherNames.trim()}` : ""
  return {
    ...person,
    surname: person.surname.trim(),
    firstName: person.firstName.trim(),
    otherNames: person.otherNames.trim(),
    fullName: `${person.surname.trim()}, ${person.firstName.trim()}${other}`,
  }
}
