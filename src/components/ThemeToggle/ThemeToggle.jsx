import { useState } from "react";
import "./ThemeToggle.css";
import { applyTheme, currentTheme } from "../../theme";
import { Sun, Moon } from "../icons";

export default function ThemeToggle() {
    const [theme, setTheme] = useState(currentTheme);
    const next = theme === "dark" ? "light" : "dark";

    const toggle = () => {
        applyTheme(next);
        setTheme(next);
    };

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={`Switch to ${next} theme`}
            title={`Switch to ${next} theme`}
        >
            {theme === "dark" ? <Sun /> : <Moon />}
        </button>
    );
}
