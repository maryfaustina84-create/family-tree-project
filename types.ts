export type Gender = "Male" | "Female" | "Other"
export type Generation = "root" | "child" | "grandchild" | "great-grandchild" | "great-great-grandchild"
export type MaritalStatus = "Single" | "Married" | "Divorced" | "Widowed"
export type Role = "super-admin" | "family-admin" | "family-member"
export type ContactVisibility = "family" | "admins"

export interface Person {
  id: string
  surname: string
  firstName: string
  otherNames: string
  fullName: string
  gender: Gender
  generation: Generation
  parentId: string | null
  spouseName: string
  spousePhotoUrl: string
  dateOfBirth: string
  living: boolean
  dateOfDeath: string
  maritalStatus: MaritalStatus
  occupation: string
  organization: string
  phone: string
  email: string
  socials: string
  city: string
  state: string
  country: string
  biography: string
  achievements: string
  photoUrl: string
  contactVisibility: ContactVisibility
  isSample: boolean
}

export interface Session {
  name: string
  email: string
  role: Role
}

export const generationLabel: Record<Generation, string> = {
  root: "Great Onuora",
  child: "Child",
  grandchild: "Grandchild",
  "great-grandchild": "Great-grandchild",
  "great-great-grandchild": "Great-great-grandchild",
}

export function nextGeneration(generation: Generation): Generation | null {
  if (generation === "root") return "child"
  if (generation === "child") return "grandchild"
  if (generation === "grandchild") return "great-grandchild"
  if (generation === "great-grandchild") return "great-great-grandchild"
  return null
}
