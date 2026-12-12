import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { Menu, Close } from "../icons";

// Each item scrolls to the element with this id. Add id="projects", id="resume"
// or id="contact" to a section later and its link starts working.
const LINKS = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "projects", label: "Projects" },
    { id: "skills", label: "Skills" },
    { id: "achievements", label: "Achievements" },
    { id: "gallery", label: "Gallery" },
    { id: "contact", label: "Contact" }
];

// section id -> which nav item is highlighted while that section is on screen
const SPY = { home: "home", quote: "home", about: "about", projects: "projects", skills: "skills", achievements: "achievements", gallery: "gallery", contact: "contact" };

export default function Navbar() {
    const [active, setActive] = useState("home");
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const onScroll = () => {
            let current = null;
            for (const id of Object.keys(SPY)) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
                    current = SPY[id];
                }
            }
            if (current) setActive(current);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [pathname]);

    const go = (id) => (e) => {
        e.preventDefault();
        setOpen(false);
        const run = () => {
            if (id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
            else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        };
        if (pathname !== "/") {
            navigate("/");
            setTimeout(run, 80);
        } else {
            run();
        }
    };

    return (
        <header className={`navbar${open ? " navbar--open" : ""}`}>
            <a className="logo" href="/" onClick={go("home")} aria-label="Home">
                <span className="logo-mark">M</span>
                <span className="logo-text">Meghana Thokala</span>
            </a>

            <nav className="nav-links" aria-label="Main">
                <ul>
                    {LINKS.map(({ id, label }) => (
                        <li key={id}>
                            <a
                                href={`/#${id}`}
                                className={active === id ? "active" : ""}
                                aria-current={active === id ? "page" : undefined}
                                onClick={go(id)}
                            >
                                {label}
                            </a>
                        </li>
                    ))}

                    <li>
                        <a
                            href="https://flowcv.com/resume/bvoohtqsnhcs"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Resume ↗
                        </a>
                    </li>
                </ul>
            </nav>

            <div className="nav-right">
                <ThemeToggle />
                <button
                    type="button"
                    className="nav-menu"
                    onClick={() => setOpen((o) => !o)}
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                >
                    {open ? <Close /> : <Menu />}
                </button>
            </div>
        </header>
    );
}
