import type { Person } from "./types"

type Card = {
  id: string
  firstName: string
  surname: string
  fullName: string
  gender: string
  generation: string
  parentId: string | null
  spouseName: string
  spousePhoto: string
  photo: string
  living: boolean
  dateOfBirth: string
  dateOfDeath: string
  maritalStatus: string
  occupation: string
  organization: string
  phone: string
  email: string
  socials: string
  place: string
  biography: string
  achievements: string
  contactsHidden: boolean
}

const offlineCss = `
:root {
  --ink: #173028;
  --muted: #4f675c;
  --line: #d3e6d4;
  --gold: #d4921a;
  --paper: #f2f8f1;
  --card: #fffcf7;
  --head: #12352c;
  --male: #0d7c8c;
  --female: #d23168;
  --danger: #b4233a;
  font-family: "Source Sans 3", "Segoe UI", sans-serif;
  color: var(--ink);
  background: var(--paper);
  line-height: 1.45;
}
* { box-sizing: border-box; }
body { margin: 0; }
button, input { font: inherit; color: inherit; }
.app-shell { min-height: 100vh; height: 100dvh; max-height: 100dvh; display: flex; flex-direction: column; overflow: hidden; }
.topbar { display: flex; justify-content: space-between; gap: 16px; align-items: center; padding: 8px 14px; background: var(--head); color: #f8f3ec; }
.brand { display: flex; flex-direction: column; }
.brand strong { font-family: Georgia, "Times New Roman", serif; font-size: 1.15rem; font-weight: 560; }
.brand span { color: #f0d48a; font-size: 0.82rem; }
.page { width: min(1180px, calc(100% - 16px)); margin: 0 auto; padding: 8px 0; flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.tree-page { max-width: 100%; }
.tree-intro { flex: none; padding: 0 8px 6px; }
.tree-toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 12px; }
.tree-toolbar h1 { margin: 0; font-family: Georgia, "Times New Roman", serif; font-weight: 560; color: var(--head); font-size: clamp(1.25rem, 2vw, 1.7rem); }
.tree-toolbar input { width: min(280px, 100%); margin: 0; flex: 1 1 180px; border: 1px solid var(--line); background: white; border-radius: 10px; padding: 10px 12px; }
.saved { margin: 4px 0 0; color: var(--muted); font-size: 0.82rem; }
.tree-board { flex: 1; min-height: 0; margin-top: 4px; display: flex; flex-direction: column; overflow: hidden; }
.tree-frame { position: relative; flex: 1; min-height: 0; width: 100%; overflow: hidden; border-radius: 28px; background: radial-gradient(ellipse at 50% -8%, rgba(255, 196, 84, 0.55), transparent 30%), radial-gradient(ellipse at 8% 18%, rgba(47, 158, 86, 0.18), transparent 34%), radial-gradient(ellipse at 92% 12%, rgba(210, 49, 104, 0.1), transparent 28%), linear-gradient(#f7fbf4 0%, #e4f3dc 48%, #d4ecc8 100%); }
.tree-frame.is-zoomed { overflow-x: hidden; overflow-y: auto; }
.tree-stage { position: relative; margin: 0 auto; height: 100%; overflow: hidden; }
.tree-hud { position: relative; z-index: 3; flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; margin-bottom: 6px; padding: 6px 8px; border-radius: 16px; background: rgba(247, 251, 244, 0.92); box-shadow: 0 6px 16px rgba(18, 53, 44, 0.08); }
.tree-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; }
.tree-hud .legend { margin: 0; justify-content: flex-end; }
.tree-hud .zoom-note { flex: 1 1 180px; margin: 0; text-align: center; font-size: 0.8rem; }
.tree-actions .button { background: #12352c; color: #f8e7b0; border-color: #12352c; border-radius: 999px; padding: 6px 12px; cursor: pointer; }
.zoom-note, .tree-note { margin: 0; color: var(--muted); font-size: 0.9rem; text-align: center; }
.legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 18px; list-style: none; padding: 0; margin: 6px 0; color: var(--muted); font-size: 0.9rem; }
.legend li { display: flex; align-items: center; gap: 7px; }
.swatch { width: 13px; height: 13px; border-radius: 50%; border: 2px solid; background: white; display: inline-block; }
.swatch.male { border-color: var(--male); background: #dff5f8; }
.swatch.female { border-color: var(--female); background: #ffe3ec; }
.legend-heart { color: #e23b62; font-size: 1rem; line-height: 1; }
.pedigree { position: absolute; top: 0; left: 0; width: max-content; min-width: 0; margin: 0; padding: 18px 28px 10px; display: flex; flex-direction: column; align-items: center; }
.living-branches { position: absolute; inset: 0; overflow: visible; pointer-events: none; z-index: 0; }
.crown-gap { height: 118px; }
.generation { position: relative; z-index: 1; display: flex; justify-content: center; align-items: flex-start; }
.pedigree.is-open .household .generation { flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 28px 16px; width: 100%; }
.pedigree.is-open .household .lineage { flex: 0 1 250px; min-width: 210px; width: auto; max-width: 280px; padding-left: 8px; padding-right: 8px; }
.pedigree.is-open .household .member, .pedigree.is-open .household .spouse-member { width: max-content; min-width: 84px; max-width: 11rem; }
.pedigree.is-open .household .name-link, .pedigree.is-open .household .spouse-name { overflow-wrap: normal; word-break: normal; white-space: normal; font-size: 0.92rem; }
.pedigree.is-stacked { padding-left: 8px; padding-right: 8px; }
.pedigree.is-stacked .crown-gap { height: 64px; }
.pedigree.is-stacked .generation { flex-wrap: wrap; justify-content: center; align-items: flex-start; width: 100%; gap: 22px 8px; }
.pedigree.is-stacked .lineage { flex: 1 1 100%; width: 100%; max-width: 100%; padding: 4px 8px 0 28px; }
.pedigree.is-stacked .name-link, .pedigree.is-stacked .spouse-name { font-size: 1rem; line-height: 1.2; overflow-wrap: normal; word-break: normal; white-space: normal; max-width: 12rem; }
.pedigree.is-stacked .member, .pedigree.is-stacked .spouse-member { width: auto; min-width: 88px; max-width: 12rem; }
.pedigree.is-stacked .grow { max-width: 100%; text-align: center; white-space: normal; }
.pedigree:not(.is-open):not(.is-stacked) .grow { display: none; }
.lineage { position: relative; flex: 0 0 236px; width: 236px; max-width: 236px; padding: 4px 10px 0; display: flex; flex-direction: column; align-items: center; }
.couple { position: relative; z-index: 1; }
.pair { display: flex; align-items: flex-start; justify-content: center; gap: 4px; }
.member, .spouse-member { display: flex; flex-direction: column; align-items: center; text-align: center; width: 84px; }
.prominent .member { width: 104px; }
.member small, .spouse-name { color: var(--muted); font-size: 0.75rem; line-height: 1.2; }
.heart { color: #e23b62; display: grid; place-items: center; margin-top: 26px; flex: none; }
.prominent .heart { margin-top: 34px; }
.name-link, .spouse-name { border: 0; background: transparent; padding: 0; margin-top: 7px; font-weight: 700; color: var(--head); line-height: 1.15; }
.name-link { cursor: pointer; }
.grow { position: relative; z-index: 1; margin-top: 8px; border: 0; background: #e7f6ea; color: #145c32; font-weight: 800; font-size: 0.95rem; line-height: 1.25; cursor: pointer; border-radius: 999px; padding: 8px 12px; }
.children-word { margin: 10px 0 0; text-align: center; font-family: Georgia, "Times New Roman", serif; font-size: 1.35rem; font-weight: 560; color: #173028; }
.dim { opacity: 0.28; }
.portrait { --face: 64px; width: var(--face); height: var(--face); border-radius: 50%; border: 3px solid var(--gold); background: #fffdf9; color: var(--head); display: grid; place-items: center; padding: 0; cursor: pointer; position: relative; flex: none; font-family: Georgia, "Times New Roman", serif; font-weight: 560; box-shadow: 0 8px 16px rgba(58, 42, 34, 0.06); }
.portrait .face, .avatar .face { width: 100%; height: 100%; min-width: 0; min-height: 0; border-radius: 50%; overflow: hidden; display: grid; place-items: center; position: relative; }
.portrait img, .avatar img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 18%; display: block; }
.portrait.lg { --face: 86px; font-size: 1.35rem; }
.portrait.md { --face: 68px; font-size: 1.12rem; }
.portrait.male { border-color: var(--male); color: #0b5c68; background: radial-gradient(circle at 50% 32%, #ffffff, #c8eef3); box-shadow: 0 0 0 4px rgba(13, 124, 140, 0.16), 0 10px 18px rgba(18, 53, 44, 0.1); }
.portrait.female { border-color: var(--female); color: #a11d4c; background: radial-gradient(circle at 50% 32%, #ffffff, #ffd5e2); box-shadow: 0 0 0 4px rgba(210, 49, 104, 0.16), 0 10px 18px rgba(18, 53, 44, 0.1); }
.portrait.other { border-color: var(--gold); color: #8a5a10; background: radial-gradient(circle at 50% 32%, #ffffff, #ffe7b0); }
.portrait.child { box-shadow: 0 0 0 3px #fffdf8, 0 0 0 6px #e2a31a, 0 0 0 11px rgba(226, 163, 26, 0.28), 0 10px 18px rgba(18, 53, 44, 0.1); }
.portrait.root { border-color: #f0c14d; background: radial-gradient(circle at 50% 30%, #2f7a58, #12382c); color: #f8efd0; box-shadow: 0 0 0 5px rgba(240, 193, 77, 0.45), 0 16px 28px rgba(18, 53, 44, 0.18); }
span.portrait.spouse { cursor: default; border-style: dashed; }
button.portrait.spouse { border-style: dashed; }
.portrait.match { box-shadow: 0 0 0 5px rgba(226, 163, 26, 0.7), 0 10px 18px rgba(18, 53, 44, 0.12); }
.late-dot { position: absolute; left: 50%; bottom: -7px; transform: translateX(-50%); background: var(--danger); color: white; font-family: "Segoe UI", sans-serif; font-size: 0.58rem; font-weight: 700; letter-spacing: 0.03em; border-radius: 999px; padding: 1px 6px; }
.avatar { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; color: white; font-weight: 700; flex: none; overflow: hidden; padding: 0; border: 0; position: relative; cursor: pointer; }
.avatar.male { background: var(--male); }
.avatar.female { background: var(--female); }
.avatar.root { background: var(--gold); }
.profile { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; margin: 8px; }
.profile h1 { font-family: Georgia, "Times New Roman", serif; font-weight: 560; color: var(--head); margin: 0; overflow-wrap: anywhere; line-height: 1.15; }
.profile-head { display: flex; gap: 14px; align-items: center; }
.profile-head > div { min-width: 0; }
.profile-head .avatar { width: 72px; height: 72px; font-size: 1.4rem; }
.facts { display: grid; grid-template-columns: 180px 1fr; gap: 6px 12px; margin: 12px 0; }
.facts dt { color: var(--muted); }
.facts dd { margin: 0; }
.muted { color: var(--muted); }
.spouse-fact { display: flex; align-items: center; gap: 10px; }
.text-link { border: 0; background: transparent; color: #145c32; font-weight: 700; cursor: pointer; padding: 0; }
.back-up {
  display: grid;
  place-items: center;
  position: sticky;
  top: 8px;
  z-index: 5;
  margin-left: auto;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: #12352c;
  color: #f8e7b0;
  font-size: 1.15rem;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(18, 53, 44, 0.22);
}
.photo-pop { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 24px; background: rgba(12, 28, 24, 0.78); }
.photo-pop[hidden] { display: none; }
.photo-pop figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.photo-stage { overflow: hidden; touch-action: none; width: min(92vw, 720px); height: min(68vh, 640px); display: grid; place-items: center; background: transparent; border: 0; box-shadow: none; }
.photo-pop img { max-width: min(92vw, 720px); max-height: min(68vh, 640px); object-fit: contain; transform-origin: center center; }
.photo-zoom { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.photo-pop figcaption { color: #f8efd0; font-family: Georgia, "Times New Roman", serif; font-size: 1.25rem; text-align: center; }
.photo-pop button { border: 1px solid #f0c14d; background: #12352c; color: #f8e7b0; border-radius: 999px; padding: 8px 16px; cursor: pointer; }
.photo-pop button:disabled { opacity: 0.45; cursor: default; }
@media (max-width: 1000px) {
  .profile-head { align-items: flex-start; }
  .profile-head .avatar { width: 64px; height: 64px; }
  .profile h1 { font-size: 1.28rem; }
  .facts { grid-template-columns: 1fr; gap: 0; }
  .facts dt { margin-top: 12px; font-size: 0.78rem; }
  .facts dt:first-child { margin-top: 4px; }
  .facts dd { padding-bottom: 8px; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
  .spouse-fact { align-items: flex-start; }
}
`

const viewer = `
const pack = JSON.parse(document.getElementById("family-data").textContent)
const people = pack.people
const byId = new Map(people.map((person) => [person.id, person]))
let focus = null
let profileId = null
let needle = ""

function childrenOf(id) {
  return people
    .filter((person) => person.parentId === id)
    .sort((a, b) => (a.dateOfBirth || "").localeCompare(b.dateOfBirth || "") || a.firstName.localeCompare(b.firstName))
}

function householdFor(person) {
  if (!person.parentId) return null
  const parent = byId.get(person.parentId)
  if (!parent || !parent.parentId) return person.id
  return parent.id
}

function personHit(person, query) {
  return (person.fullName + " " + person.firstName).toLowerCase().includes(query)
}

function spouseHit(person, query) {
  return person.spouseName.toLowerCase().includes(query)
}

function matches(person, query) {
  return personHit(person, query) || spouseHit(person, query)
}

function genderClass(person) {
  if (person.gender === "Male") return "male"
  if (person.gender === "Female") return "female"
  return "other"
}

function generationClass(person) {
  if (person.generation === "root") return "root"
  if (person.generation === "child") return "child"
  return ""
}

function elderCaption() {
  return "Head of family"
}

function parentWord(person) {
  if (person.gender === "Male") return "Father"
  if (person.gender === "Female") return "Mother"
  return "Parent"
}

function kind(person) {
  if (person.gender === "Male") return "Son"
  if (person.gender === "Female") return "Daughter"
  return "Child"
}

function spouseWord(person) {
  if (person.gender === "Male") return "Wife"
  if (person.gender === "Female") return "Husband"
  return "Spouse"
}

function spouseTone(person) {
  if (person.gender === "Male") return "female"
  if (person.gender === "Female") return "male"
  return "other"
}

function personInitials(person) {
  return ((person.firstName.charAt(0) || "") + (person.surname.charAt(0) || "")).toUpperCase() || "?"
}

function spouseInitials(name) {
  const first = name.trim().split(/\\s+/)[0] || ""
  if (!first) return "?"
  return first.charAt(0).toUpperCase() + first.charAt(1).toLowerCase()
}

function generationLabel(person) {
  if (person.generation === "root") return "Great Onuora"
  if (person.generation === "child") return "Child"
  if (person.generation === "grandchild") return "Grandchild"
  if (person.generation === "great-grandchild") return "Great-grandchild"
  if (person.generation === "great-great-grandchild") return "Great-great-grandchild"
  return ""
}

function onName(person) {
  if (focus) {
    profileId = person.id
    draw()
    return
  }
  const hasChildren = childrenOf(person.id).length > 0
  if (person.parentId && hasChildren) {
    focus = person.id
    profileId = null
    draw()
    return
  }
  profileId = person.id
  draw()
}

function openFamily(id) {
  focus = id
  profileId = null
  draw()
}

function faceNode(url) {
  const face = document.createElement("span")
  face.className = "face"
  const image = document.createElement("img")
  image.src = url
  image.alt = ""
  face.append(image)
  return face
}

function portrait(person, prominent, joint) {
  const button = document.createElement("button")
  button.type = "button"
  const generation = generationClass(person)
  button.className = "portrait " + (prominent ? "lg" : "md") + " " + genderClass(person) + (generation ? " " + generation : "")
  if (needle && personHit(person, needle)) button.classList.add("match")
  if (joint) {
    button.dataset.joint = joint
    button.dataset.person = person.id
  }
  if (person.photo) {
    button.setAttribute("aria-label", "Photograph of " + person.fullName)
    button.append(faceNode(person.photo))
    button.addEventListener("click", () => openPhoto(person.photo, person.fullName))
  } else {
    button.setAttribute("aria-label", person.fullName)
    const letters = document.createElement("span")
    letters.className = "face"
    letters.textContent = personInitials(person)
    button.append(letters)
    button.addEventListener("click", () => onName(person))
  }
  if (!person.living) {
    const late = document.createElement("span")
    late.className = "late-dot"
    late.textContent = "Late"
    button.append(late)
  }
  return button
}

function spouseFace(person, prominent) {
  const tone = spouseTone(person)
  const className = "portrait spouse " + (prominent ? "lg" : "md") + " " + tone + (needle && spouseHit(person, needle) ? " match" : "")
  if (person.spousePhoto) {
    const button = document.createElement("button")
    button.type = "button"
    button.className = className
    button.setAttribute("aria-label", "Photograph of " + person.spouseName)
    button.append(faceNode(person.spousePhoto))
    button.addEventListener("click", () => openPhoto(person.spousePhoto, person.spouseName))
    return button
  }
  const node = document.createElement("span")
  node.className = className
  const letters = document.createElement("span")
  letters.className = "face"
  letters.textContent = spouseInitials(person.spouseName)
  node.append(letters)
  return node
}

function couple(person, caption, spouseLabel, prominent) {
  const wrap = document.createElement("div")
  wrap.className = "couple" + (prominent ? " prominent" : "")
  if (prominent) wrap.dataset.joint = "crown"
  const hit = needle && personHit(person, needle)
  const partner = needle && spouseHit(person, needle)
  if (needle && !hit && !partner) wrap.classList.add("dim")
  const pair = document.createElement("div")
  pair.className = "pair"
  const member = document.createElement("div")
  member.className = "member"
  member.append(portrait(person, prominent, prominent ? "" : "bough"))
  const name = document.createElement("button")
  name.type = "button"
  name.className = "name-link"
  name.textContent = person.generation === "root" ? "Great Onuora" : (person.firstName || person.fullName)
  name.title = person.fullName
  name.addEventListener("click", () => onName(person))
  const role = document.createElement("small")
  role.textContent = caption
  member.append(name, role)
  pair.append(member)
  if (person.spouseName) {
    const heart = document.createElement("span")
    heart.className = "heart"
    heart.setAttribute("aria-hidden", "true")
    heart.textContent = "♥"
    const partnerNode = document.createElement("div")
    partnerNode.className = "member spouse-member"
    const partnerName = document.createElement("span")
    partnerName.className = "spouse-name"
    partnerName.textContent = person.spouseName
    const partnerRole = document.createElement("small")
    partnerRole.textContent = spouseLabel
    partnerNode.append(spouseFace(person, prominent), partnerName, partnerRole)
    pair.append(heart, partnerNode)
  }
  wrap.append(pair)
  if (prominent && focus && childrenOf(person.id).length) {
    const word = document.createElement("p")
    word.className = "children-word"
    word.textContent = "Children"
    wrap.append(word)
  }
  return wrap
}

function lineage(person, caption, spouseLabel) {
  const row = document.createElement("div")
  row.className = "lineage"
  row.append(couple(person, caption, spouseLabel, false))
  const kids = childrenOf(person.id)
  if (kids.length) {
    const open = document.createElement("button")
    open.type = "button"
    open.className = "grow"
    open.textContent = "See " + (person.firstName || person.fullName) + "'s children"
    open.addEventListener("click", () => openFamily(person.id))
    row.append(open)
  }
  return row
}

function legend() {
  const list = document.createElement("ul")
  list.className = "legend"
  ;["Girl|female", "Boy|male"].forEach((item) => {
    const [label, tone] = item.split("|")
    const entry = document.createElement("li")
    const swatch = document.createElement("i")
    swatch.className = "swatch " + tone
    entry.append(swatch, document.createTextNode(" " + label))
    list.append(entry)
  })
  const heart = document.createElement("li")
  const mark = document.createElement("span")
  mark.className = "legend-heart"
  mark.setAttribute("aria-hidden", "true")
  mark.textContent = "♥"
  heart.append(mark, document.createTextNode(" Husband and wife"))
  list.append(heart)
  return list
}

function drawProfile(board, person) {
  board.style.overflow = "auto"
  const article = document.createElement("article")
  article.className = "profile"
  const head = document.createElement("div")
  head.className = "profile-head"
  const tone = person.generation === "root" ? "root" : genderClass(person)
  const avatar = document.createElement(person.photo ? "button" : "span")
  avatar.className = "avatar " + tone
  if (person.photo) {
    avatar.type = "button"
    avatar.setAttribute("aria-label", "Photograph of " + person.fullName)
    avatar.append(faceNode(person.photo))
    avatar.addEventListener("click", () => openPhoto(person.photo, person.fullName))
  } else {
    avatar.textContent = personInitials(person)
  }
  const titles = document.createElement("div")
  const title = document.createElement("h1")
  title.textContent = person.fullName
  const muted = document.createElement("p")
  muted.className = "muted"
  muted.textContent = generationLabel(person) + (person.living ? "" : " · Late")
  titles.append(title, muted)
  head.append(avatar, titles)
  const facts = document.createElement("dl")
  facts.className = "facts"
  const add = (label, value) => {
    const term = document.createElement("dt")
    term.textContent = label
    const detail = document.createElement("dd")
    if (value instanceof Node) detail.append(value)
    else detail.textContent = value || "Not recorded"
    facts.append(term, detail)
  }
  add("Gender", person.gender)
  add("Date of birth", person.dateOfBirth)
  add("Date of death", person.living ? "Still present" : person.dateOfDeath || "Late")
  add("Marital status", person.maritalStatus)
  const spouse = document.createElement("span")
  spouse.className = "spouse-fact"
  if (person.spousePhoto) {
    const photo = document.createElement("button")
    photo.type = "button"
    photo.className = "avatar"
    photo.setAttribute("aria-label", "Photograph of " + (person.spouseName || "spouse"))
    photo.append(faceNode(person.spousePhoto))
    photo.addEventListener("click", () => openPhoto(person.spousePhoto, person.spouseName || "Spouse"))
    spouse.append(photo)
  }
  spouse.append(document.createTextNode(person.spouseName || "Not recorded"))
  add("Spouse", spouse)
  const parent = person.parentId ? byId.get(person.parentId) : null
  if (parent) {
    const link = document.createElement("button")
    link.type = "button"
    link.className = "text-link"
    link.textContent = parent.fullName
    link.addEventListener("click", () => { profileId = parent.id; draw() })
    add("Parent", link)
  } else {
    add("Parent", "Head of the family")
  }
  const kids = childrenOf(person.id)
  if (!kids.length) add("Children", "None recorded")
  else {
    const list = document.createElement("div")
    kids.forEach((child) => {
      const link = document.createElement("button")
      link.type = "button"
      link.className = "text-link"
      link.textContent = child.fullName
      link.addEventListener("click", () => { profileId = child.id; draw() })
      const row = document.createElement("div")
      row.append(link)
      list.append(row)
    })
    add("Children", list)
  }
  add("Occupation", person.occupation)
  add("Organisation", person.organization)
  const hidden = "Hidden. Visible to administrators."
  add("Phone", person.contactsHidden ? hidden : person.phone)
  add("Email", person.contactsHidden ? hidden : person.email)
  add("Social media", person.contactsHidden ? hidden : person.socials)
  add("Location", person.place)
  add("Biography", person.biography)
  add("Achievements", person.achievements)
  const back = document.createElement("button")
  back.type = "button"
  back.className = "text-link"
  const familyPerson = focus ? byId.get(focus) : null
  back.textContent = familyPerson ? "Back to " + familyPerson.firstName + "'s family" : "Back to the tree"
  back.addEventListener("click", () => { profileId = null; draw() })
  const up = document.createElement("button")
  up.type = "button"
  up.className = "back-up"
  up.setAttribute("aria-label", back.textContent)
  const mark = document.createElement("span")
  mark.setAttribute("aria-hidden", "true")
  mark.textContent = "↑"
  up.append(mark)
  up.addEventListener("click", () => { profileId = null; draw() })
  article.append(up, head, facts, back)
  board.append(article)
}

function drawTree(board) {
  board.style.overflow = "hidden"
  const head = focus ? byId.get(focus) : people.find((person) => !person.parentId)
  const hud = document.createElement("div")
  hud.className = "tree-hud"
  if (focus && head) {
    const actions = document.createElement("div")
    actions.className = "tree-actions"
    const back = document.createElement("button")
    back.type = "button"
    back.className = "button"
    const parent = head.parentId ? byId.get(head.parentId) : null
    back.textContent = parent && parent.parentId ? "Back to " + parent.firstName : "Back"
    back.addEventListener("click", () => {
      focus = parent && parent.parentId ? parent.id : null
      draw()
    })
    actions.append(back)
    hud.append(actions)
  }
  const note = document.createElement("p")
  note.id = "note"
  note.className = "zoom-note"
  note.textContent = head && focus
    ? "These are " + head.firstName + "'s children. Tap a name for more. Back brings you here again."
    : "Tap a name to see that person's children. A photograph opens larger."
  hud.append(note, legend())
  if (needle && !people.some((person) => matches(person, needle))) {
    const empty = document.createElement("p")
    empty.className = "tree-note"
    empty.textContent = "No one by that name is on the tree."
    board.append(empty)
  }
  const frame = document.createElement("div")
  frame.className = "tree-frame"
  const stage = document.createElement("div")
  stage.className = "tree-stage"
  const tree = document.createElement("div")
  tree.className = "pedigree" + (focus ? " is-open" : "")
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("class", "living-branches")
  svg.setAttribute("aria-hidden", "true")
  tree.append(svg)
  if (!head) {
    const empty = document.createElement("p")
    empty.textContent = "This copy has no family records."
    tree.append(empty)
  } else {
    const household = document.createElement("div")
    if (focus) household.className = "active-family household"
    const caption = focus ? parentWord(head) : elderCaption(head)
    const spouseLabel = spouseWord(head)
    household.append(couple(head, caption, spouseLabel, true))
    const kids = childrenOf(head.id)
    if (kids.length) {
      const gap = document.createElement("div")
      gap.className = "crown-gap"
      gap.setAttribute("aria-hidden", "true")
      const generation = document.createElement("div")
      generation.className = "generation"
      kids.forEach((child) => generation.append(lineage(child, kind(child), spouseWord(child))))
      household.append(gap, generation)
    }
    tree.append(household)
  }
  stage.append(tree)
  frame.append(stage)
  board.append(hud, frame)
  requestAnimationFrame(fit)
}

function draw() {
  const board = document.getElementById("board")
  board.replaceChildren()
  const person = profileId ? byId.get(profileId) : null
  if (person) drawProfile(board, person)
  else drawTree(board)
  const frame = document.querySelector(".tree-frame")
  if (frame) frame.scrollTop = 0
}

function boxOf(element, origin) {
  let x = 0
  let y = 0
  let node = element
  while (node && node !== origin) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent
  }
  return { cx: x + element.offsetWidth / 2, top: y, bottom: y + element.offsetHeight, left: x, width: element.offsetWidth, height: element.offsetHeight }
}

function line(points) {
  return points.map((point, index) => (index === 0 ? "M " : "L ") + Math.round(point[0]) + " " + Math.round(point[1])).join(" ")
}

function rowsOf(targets) {
  const sorted = targets.slice().sort((a, b) => a.box.top - b.box.top || a.box.cx - b.box.cx)
  const rows = []
  sorted.forEach((target) => {
    const row = rows[rows.length - 1]
    if (row && Math.abs(target.box.top - row[0].box.top) < 36) row.push(target)
    else rows.push([target])
  })
  rows.forEach((row) => row.sort((a, b) => a.box.cx - b.box.cx))
  return rows
}

function addLinks(limbs, parentCx, parentBottom, targets, railX) {
  if (!targets.length) return
  const rows = rowsOf(targets)
  const push = (points, width, color, gilt) => {
    if (points.length < 2) return
    limbs.push({ d: line(points), width: width, color: color, gilt: Boolean(gilt) })
  }
  const first = rows[0]
  const firstBus = Math.max(parentBottom + 14, first[0].box.top - 18)
  const stem = (from, to, giltStart) => {
    if (to - from < 1) return
    if (giltStart) {
      const giltEnd = Math.min(from + 26, to)
      push([[parentCx, from], [parentCx, giltEnd]], 4, "#248a42", true)
      push([[parentCx, giltEnd], [parentCx, to]], 4, "#248a42", false)
      return
    }
    push([[parentCx, from], [parentCx, to]], 4, "#248a42", false)
  }
  const hang = (row, bus, reachParent) => {
    const centres = row.map((target) => target.box.cx)
    const left = Math.min.apply(null, reachParent ? [parentCx].concat(centres) : centres)
    const right = Math.max.apply(null, reachParent ? [parentCx].concat(centres) : centres)
    if (right - left > 1) push([[left, bus], [right, bus]], 4, "#248a42", false)
    row.forEach((target) => push([[target.box.cx, bus], [target.box.cx, target.box.top + 1]], 4, "#248a42", false))
  }
  if (rows.length === 1) {
    stem(parentBottom, firstBus, true)
    hang(first, firstBus, true)
    return
  }
  const beside = Math.min.apply(null, targets.map((target) => target.box.left)) - 22
  const gutter = Math.max(8, Math.min(railX, beside))
  const junction = parentBottom + Math.max(12, Math.min((firstBus - parentBottom) * 0.42, firstBus - parentBottom - 10))
  stem(parentBottom, junction, true)
  stem(junction, firstBus, false)
  hang(first, firstBus, true)
  push([[parentCx, junction], [gutter, junction]], 4, "#248a42", false)
  let railTop = junction
  rows.slice(1).forEach((row) => {
    const bus = Math.max(railTop + 14, row[0].box.top - 16)
    push([[gutter, railTop], [gutter, bus]], 4, "#248a42", false)
    const right = Math.max.apply(null, row.map((target) => target.box.cx))
    push([[gutter, bus], [right, bus]], 4, "#248a42", false)
    row.forEach((target) => push([[target.box.cx, bus], [target.box.cx, target.box.top + 1]], 4, "#248a42", false))
    railTop = bus
  })
}

function drawBranches(tree) {
  const svg = tree.querySelector(".living-branches")
  if (!svg) return
  const crown = tree.querySelector('[data-joint="crown"]')
  const boughs = Array.from(tree.querySelectorAll('[data-joint="bough"]'))
  const limbs = []
  if (crown && boughs.length) {
    const root = boxOf(crown, tree)
    const rootFace = crown.querySelector(".portrait")
    const rootX = rootFace ? boxOf(rootFace, tree).cx : root.cx
    const generation = tree.querySelector(".generation")
    addLinks(limbs, rootX, root.bottom - 2, boughs.map((node) => ({ box: boxOf(node, tree) })), generation ? boxOf(generation, tree).left + 12 : 12)
  }
  svg.setAttribute("width", String(tree.scrollWidth))
  svg.setAttribute("height", String(tree.scrollHeight))
  svg.replaceChildren()
  limbs.forEach((limb) => {
    if (limb.gilt) {
      const gilt = document.createElementNS("http://www.w3.org/2000/svg", "path")
      gilt.setAttribute("d", limb.d)
      gilt.setAttribute("fill", "none")
      gilt.setAttribute("stroke", "#e2b34a")
      gilt.setAttribute("stroke-width", String(limb.width + 3))
      gilt.setAttribute("stroke-linecap", "round")
      gilt.setAttribute("stroke-linejoin", "round")
      svg.append(gilt)
    }
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
    path.setAttribute("d", limb.d)
    path.setAttribute("fill", "none")
    path.setAttribute("stroke", limb.color)
    path.setAttribute("stroke-width", String(limb.width))
    path.setAttribute("stroke-linecap", "round")
    path.setAttribute("stroke-linejoin", "round")
    svg.append(path)
  })
}

function fit() {
  const frame = document.querySelector(".tree-frame")
  const tree = document.querySelector(".pedigree")
  const stage = document.querySelector(".tree-stage")
  if (!frame || !tree || !stage) return
  const frameW = frame.clientWidth
  const frameH = frame.clientHeight
  if (frameW < 20 || frameH < 20) return
  const narrow = document.documentElement.clientWidth <= 1000
  tree.classList.toggle("is-stacked", narrow)
  tree.classList.toggle("is-open", Boolean(focus))
  frame.classList.toggle("is-zoomed", Boolean(focus) || narrow)
  const fitWidth = Boolean(focus) || narrow
  const fittedWidth = Math.max(280, frameW - 8)
  tree.style.width = fitWidth ? fittedWidth + "px" : ""
  tree.style.maxWidth = fitWidth ? fittedWidth + "px" : ""
  const width = Math.max(tree.offsetWidth, 1)
  const height = Math.max(tree.offsetHeight, 1)
  const widthFit = (frameW - 16) / width
  const roomH = Math.max(80, frameH - 12)
  const both = Math.min(widthFit, (roomH - 8) / height)
  const scale = fitWidth ? Math.min(1, widthFit > 0 ? widthFit : 1) : (both > 0 ? both : 0.2)
  const contentH = height * scale
  const stageW = fitWidth ? frameW : Math.max(frameW, width * scale + 28)
  const stageH = fitWidth ? Math.max(frameH, contentH + 24) : Math.max(frameH, contentH + 32)
  const x = Math.max(0, (stageW - width * scale) / 2)
  tree.style.transformOrigin = "0 0"
  tree.style.transform = "translate(" + x + "px, 8px) scale(" + scale + ")"
  stage.style.width = stageW + "px"
  stage.style.height = stageH + "px"
  const note = document.getElementById("note")
  if (note && !focus) {
    note.textContent = narrow
      ? "Scroll down to see each person. See their children opens the next family."
      : "Tap a name to see that person's children. A photograph opens larger."
  }
  drawBranches(tree)
}

let photoScale = 1
function paintPhoto() {
  const image = document.querySelector("#photo img")
  image.style.transform = "scale(" + photoScale + ")"
  document.getElementById("zoom-out").disabled = photoScale <= 1
  document.getElementById("zoom-in").disabled = photoScale >= 4
}
function openPhoto(url, name) {
  photoScale = 1
  const pop = document.getElementById("photo")
  const image = pop.querySelector("img")
  image.src = url
  image.alt = name
  pop.querySelector("figcaption").textContent = name
  pop.hidden = false
  paintPhoto()
}
function zoomPhoto(factor) {
  photoScale = Math.min(4, Math.max(1, photoScale * factor))
  paintPhoto()
}

document.getElementById("search").addEventListener("input", () => {
  needle = document.getElementById("search").value.trim().toLowerCase()
  if (needle) {
    profileId = null
    const first = people.find((person) => matches(person, needle))
    focus = first ? householdFor(first) : null
  }
  draw()
})
document.getElementById("photo").addEventListener("click", (event) => {
  if (event.target.id === "photo") document.getElementById("photo").hidden = true
})
document.getElementById("zoom-in").addEventListener("click", () => zoomPhoto(1.25))
document.getElementById("zoom-out").addEventListener("click", () => zoomPhoto(0.8))
document.getElementById("close-photo").addEventListener("click", () => { document.getElementById("photo").hidden = true })
window.addEventListener("resize", fit)
draw()
`

export async function buildOfflinePage(
  people: Person[],
  options: { includePrivate: boolean; onProgress?: (done: number, total: number) => void },
) {
  const urls = [...new Set(people.flatMap((person) => [person.photoUrl, person.spousePhotoUrl].filter(Boolean)))]
  const images = new Map<string, string>()
  let done = 0
  options.onProgress?.(0, urls.length)
  let cursor = 0
  async function nextPhoto() {
    while (cursor < urls.length) {
      const url = urls[cursor]
      cursor += 1
      images.set(url, await dataUrl(url))
      done += 1
      options.onProgress?.(done, urls.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, urls.length) }, () => nextPhoto()))

  const cards: Card[] = people.map((person) => {
    const hideContact = !options.includePrivate && person.contactVisibility === "admins"
    return {
      id: person.id,
      firstName: person.firstName.trim(),
      surname: person.surname,
      fullName: person.fullName,
      gender: person.gender,
      generation: person.generation,
      parentId: person.parentId,
      spouseName: person.spouseName.trim(),
      spousePhoto: images.get(person.spousePhotoUrl) || "",
      photo: images.get(person.photoUrl) || "",
      living: person.living,
      dateOfBirth: person.dateOfBirth,
      dateOfDeath: person.dateOfDeath,
      maritalStatus: person.maritalStatus,
      occupation: person.occupation,
      organization: person.organization,
      phone: hideContact ? "" : person.phone,
      email: hideContact ? "" : person.email,
      socials: hideContact ? "" : person.socials,
      place: [person.city, person.state, person.country].filter(Boolean).join(", "),
      biography: person.biography,
      achievements: person.achievements,
      contactsHidden: hideContact,
    }
  })

  const savedOn = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  const included = [...images.values()].filter(Boolean).length
  const json = JSON.stringify({ savedOn, people: cards }).replace(/</g, "\\u003c")
  return { html: pageShell(savedOn, json), included, missing: urls.length - included }
}

function pageShell(savedOn: string, json: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Great Onuora Family Tree</title>
<style>${offlineCss}</style>
</head>
<body>
<div class="app-shell">
<header class="topbar">
<div class="brand"><strong>Great Onuora Family</strong><span>Family tree and directory</span></div>
</header>
<main class="page tree-page">
<header class="tree-intro">
<div class="tree-toolbar">
<h1>Our family tree</h1>
<input id="search" type="search" placeholder="Search by name" aria-label="Search the tree by name">
</div>
<p class="saved">Offline copy saved on ${savedOn}. Download a new copy from the family site when someone is added.</p>
</header>
<div class="tree-board" id="board"></div>
</main>
</div>
<div id="photo" class="photo-pop" hidden>
<figure>
<div class="photo-stage"><img alt=""></div>
<figcaption></figcaption>
<div class="photo-zoom">
<button type="button" id="zoom-out">Zoom out</button>
<button type="button" id="zoom-in">Zoom in</button>
<button type="button" id="close-photo">Close</button>
</div>
</figure>
</div>
<script id="family-data" type="application/json">${json}</script>
<script>${viewer}</script>
</body>
</html>`
}

function dataUrl(url: string) {
  if (!url) return Promise.resolve("")
  if (url.startsWith("data:")) return Promise.resolve(url)
  return fetch(url)
    .then(async (response) => {
      if (!response.ok) return ""
      const blob = await response.blob()
      if (!blob.type.startsWith("image/")) return ""
      return await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "")
        reader.onerror = () => resolve("")
        reader.readAsDataURL(blob)
      })
    })
    .catch(() => "")
}
