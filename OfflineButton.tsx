import { useState } from "react"
import { canManage } from "../auth"
import { buildOfflinePage } from "../offline"
import { useFamily } from "../store"

export function OfflineButton() {
  const { people, session } = useFamily()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")

  async function download() {
    if (!people.length || busy) return
    setBusy(true)
    setMessage("Preparing the offline page…")
    try {
      const copy = await buildOfflinePage(people, {
        includePrivate: session ? canManage(session.role) : false,
        onProgress: (done, total) => {
          if (!total) return
          setMessage(`Gathering photographs, ${done} of ${total}`)
        },
      })
      const blob = new Blob([copy.html], { type: "text/html" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      const day = new Date().toISOString().slice(0, 10)
      link.href = url
      link.download = `onuora-family-${day}.html`
      link.click()
      URL.revokeObjectURL(url)
      const photoNote = copy.missing
        ? `${copy.included} photographs are inside it. ${copy.missing} could not be included.`
        : copy.included
          ? `${copy.included} photographs are inside it.`
          : "Open it in any browser, with or without internet."
      setMessage(`Offline page saved. ${photoNote}`)
    } catch {
      setMessage("The offline page could not be prepared. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" onClick={download} disabled={busy || people.length === 0}>
        {busy ? "Preparing…" : "Download offline"}
      </button>
      {message && <span className="offline-note" role="status">{message}</span>}
    </>
  )
}
