import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

//import { RouterProvider } from "react-router/dom";
import "./index.css"
import App from "./App.tsx"

// import {router} from "./routes.ts"
import { Toaster } from "react-hot-toast"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Toaster position="top-center" />

    <App />
  </StrictMode>
)
