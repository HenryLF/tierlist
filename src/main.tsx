import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { CacheObjectURLContext } from "./lib/ObjectURL.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CacheObjectURLContext>
      <App />
    </CacheObjectURLContext>
  </StrictMode>,
);
