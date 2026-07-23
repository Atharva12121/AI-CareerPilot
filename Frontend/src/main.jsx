import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { FlashMessageProvider } from "./components/ui/FlashMessageContext";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <FlashMessageProvider>
        <App />
      </FlashMessageProvider>
    </BrowserRouter>
  </React.StrictMode>
);
