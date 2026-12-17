import type { Person } from "./types"

const KEY_HEADER = "x-family-key"
const KEY = "family"

export function withPhoto(person: Person): Person {
  return { ...person, photoUrl: person.photoUrl ?? "", spousePhotoUrl: person.spousePhotoUrl ?? "" }
}

export async function fetchPeople(): Promise<Person[] | null> {
  const response = await fetch("/api/people")
  if (!response.ok) return null
  const data = (await response.json()) as Person[]
  return Array.isArray(data) ? data.map(withPhoto) : null
}

export async function publishPeople(people: Person[]): Promise<boolean> {
  const response = await fetch("/api/people", {
    method: "PUT",
    headers: { "Content-Type": "application/json", [KEY_HEADER]: KEY },
    body: JSON.stringify(people),
  })
  return response.ok
}

export async function uploadPhoto(file: File): Promise<string> {
  let image: Blob
  try {
    image = await shrinkImage(file)
  } catch {
    throw new Error("That photograph could not be read. Use a JPG or PNG.")
  }
  const response = await fetch("/api/photo", {
    method: "POST",
    headers: { "Content-Type": image.type || "image/jpeg", [KEY_HEADER]: KEY },
    body: image,
  })
  if (!response.ok) throw new Error("The photograph could not be saved.")
  const data = (await response.json()) as { url?: string }
  if (!data.url) throw new Error("The photograph could not be saved.")
  return data.url
}

async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const longest = Math.max(bitmap.width, bitmap.height)
  const scale = longest > 900 ? 900 / longest : 1
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) return file
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82))
  return blob ?? file
}
