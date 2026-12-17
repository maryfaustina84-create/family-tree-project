import type { Role, Session } from "./types"

export const demoAccounts: { email: string; password: string; name: string; role: Role }[] = [
  { email: "super@onuora.family", password: "iMZh-gRYn-JmBf", name: "Super Admin", role: "super-admin" },
  { email: "admin@onuora.family", password: "iMZh-gRYn-JmBf", name: "Family Admin", role: "family-admin" },
  { email: "member@onuora.family", password: "VZPA-YZMT-BuwU", name: "Family Member", role: "family-member" },
]

export function roleLabel(role: Role) {
  if (role === "super-admin") return "Super administrator"
  if (role === "family-admin") return "Family administrator"
  return "Family member"
}

export function canManage(role: Role) {
  return role === "super-admin" || role === "family-admin"
}

export function signIn(email: string, password: string): Session | null {
  const account = demoAccounts.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
  )
  if (!account) return null
  return { name: account.name, email: account.email, role: account.role }
}
