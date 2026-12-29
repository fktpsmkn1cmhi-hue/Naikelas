import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/global.css";

// Diagnostik dev: menangkap error render agar mudah dilacak saat mengembangkan.
if (import.meta.env.DEV) {
    window.__runtimeErrors = [];
    window.addEventListener("error", (event) => {
        window.__runtimeErrors.push(String(event.error?.stack || event.message));
    });
    window.addEventListener("unhandledrejection", (event) => {
        window.__runtimeErrors.push(String(event.reason?.stack || event.reason));
    });
}

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);
