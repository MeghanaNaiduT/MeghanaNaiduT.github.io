import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { applyTheme, getInitialTheme } from "./theme";

import "./styles/variables.css";
import "./styles/global.css";

// Set the theme before the first paint so there is no flash.
applyTheme(getInitialTheme(), false);

ReactDOM.createRoot(document.getElementById("root")).render(
    <BrowserRouter>
        <App />
    </BrowserRouter>
);
