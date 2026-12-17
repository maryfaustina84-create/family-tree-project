import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { App } from "./App"
import { FamilyProvider } from "./store"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <FamilyProvider>
        <App />
      </FamilyProvider>
    </BrowserRouter>
  </StrictMode>,
)
