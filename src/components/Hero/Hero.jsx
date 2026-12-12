
import { useState, useEffect } from "react";
import "./Hero.css";
import CodeScene from "./CodeScene";
import { Arrow, Download } from "../icons";

// Show or hide the skill chips under the intro text.
const SHOW_SKILL_TAGS = true;

// Dynamic roles
const ROLES = [
    "Software Engineer",
    "Full Stack & AI Developer",
    "Test Automation Engineer",
    "Building Intelligent Systems",
    "Crafting Elegant Solutions",
    "Always Curious"
];

const INTRO =
    "Full Stack and AI developer building intelligent systems. I turn complex problems into clean, reliable software.";

const CHIPS = [
    { label: "PyTorch", tone: "teal" },
    { label: "LangChain", tone: "coral" },
    { label: "Desktop & Systems Engineering", tone: "teal" },
    { label: "MLOps", tone: "coral" }
];

export default function Hero() {
    const [roleIndex, setRoleIndex] = useState(0);
    const [displayText, setDisplayText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentRole = ROLES[roleIndex];
        let timer;

        if (!isDeleting && displayText !== currentRole) {
            // Typing
            timer = setTimeout(() => {
                setDisplayText(
                    currentRole.substring(0, displayText.length + 1)
                );
            }, 50);
        } else if (!isDeleting && displayText === currentRole) {
            // Pause before deleting
            timer = setTimeout(() => {
                setIsDeleting(true);
            }, 1000);
        } else if (isDeleting && displayText !== "") {
            // Deleting
            timer = setTimeout(() => {
                setDisplayText(
                    currentRole.substring(0, displayText.length - 1)
                );
            }, 60);
        } else if (isDeleting && displayText === "") {
            // Move to next role
            setIsDeleting(false);
            setRoleIndex((prevIndex) => (prevIndex + 1) % ROLES.length);
        }

        return () => clearTimeout(timer);
    }, [displayText, isDeleting, roleIndex]);

    // Smoothly scroll to the Projects section.
    const exploreProjects = (e) => {
        e.preventDefault();

        document.getElementById("projects")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    return (
        <section
            className="hero"
            id="home"
            data-particle-scene="flow"
            data-particle-opacity="0.3"
        >
            <div
                className={`hero-left${
                    SHOW_SKILL_TAGS ? "" : " hero-left--no-tags"
                }`}
            >
                <h1 className="name" style={{ "--i": 1 }}>
                    <span className="black-text">Meghana</span>
                    <br />
                    <span className="black-text">Naidu Thokala</span>
                </h1>

                <h2
                    className="typewriter-title purple-text"
                    style={{ "--i": 2 }}
                >
                    {displayText}
                    <span className="cursor">|</span>
                </h2>

                <p className="hero-intro" style={{ "--i": 3 }}>
                    {INTRO}
                </p>

                {SHOW_SKILL_TAGS && (
                    <ul className="chip-row" style={{ "--i": 4 }}>
                        {CHIPS.map(({ label, tone }) => (
                            <li
                                key={label}
                                className={`chip chip--${tone}`}
                            >
                                {label}
                            </li>
                        ))}
                    </ul>
                )}

                <div
                    className="button-group"
                    style={{ "--i": SHOW_SKILL_TAGS ? 5 : 4 }}
                >
                    {/* Explore Projects */}
                    <a
                        className="about-resume"
                        href="#projects"
                        onClick={exploreProjects}
                    >
                        <Arrow size={18} />
                        Explore Projects
                    </a>

                    {/* View Resume */}
                    <a
                        className="about-resume"
                        href="https://flowcv.com/resume/bvoohtqsnhcs"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Download size={18} />
                        View Resume
                    </a>
                </div>
            </div>

            <div className="hero-right">
                <CodeScene />
            </div>
        </section>
    );
}
