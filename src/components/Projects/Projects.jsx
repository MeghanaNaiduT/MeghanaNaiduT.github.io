import { useMemo, useState } from "react";
import "./Projects.css";
import ProjectCard from "./ProjectCard";
import Carousel from "./Carousel";
import { Gallery, Grid } from "../icons";
import { CATEGORIES, PROJECTS } from "../../data/projects";

const PAGE_SIZE = 6; // projects shown in the grid before "View more"

export default function Projects() {
    const [view, setView] = useState("carousel");
    const [filter, setFilter] = useState("all");
    const [visible, setVisible] = useState(PAGE_SIZE);

    // Count unique technologies only.
    // Expertise tags are intentionally excluded.
    const stats = useMemo(
        () => [
            { label: "Total projects", value: PROJECTS.length },
            {
                label: "Active",
                value: PROJECTS.filter((p) => p.status === "active").length
            },
            {
                label: "Completed",
                value: PROJECTS.filter((p) => p.status === "complete").length
            },
            {
                label: "Technologies",
                value: new Set(
                    PROJECTS.flatMap((project) => project.tech || [])
                        .map((technology) => technology.trim().toLowerCase())
                ).size
            }
        ],
        []
    );

    const counts = useMemo(() => {
        const c = { all: PROJECTS.length };

        CATEGORIES.forEach(({ id }) => {
            if (id !== "all") {
                c[id] = PROJECTS.filter(
                    (project) => project.categories.includes(id)
                ).length;
            }
        });

        return c;
    }, []);

    const filtered = useMemo(
        () =>
            PROJECTS.filter(
                (project) =>
                    filter === "all" || project.categories.includes(filter)
            ),
        [filter]
    );

    const chooseFilter = (id) => {
        setFilter(id);
        setVisible(PAGE_SIZE);
    };

    const shown = filtered.slice(0, visible);
    const remaining = filtered.length - shown.length;

    return (
        <section
            className={`projects${view === "grid" ? " projects--grid" : ""}`}
            id="projects"
            data-particle-scene={view === "carousel" ? "orbit" : "galaxy"}
        >
            <div className="projects-inner">
                <header className="projects-head">
                    <h2 className="portfolio-heading">Projects</h2>
                    <span className="portfolio-heading-rule" />
                    <p className="projects-sub">
                        Things I have built, from AI research to client work.
                    </p>
                </header>

                {/* ---------- overview ---------- */}
                <div className="pj-overview">
                    <div className="pj-stats">
                        {stats.map(({ label, value }) => (
                            <div className="pj-stat" key={label}>
                                <div className="pj-stat-num">{value}</div>
                                <div className="pj-stat-label">{label}</div>
                            </div>
                        ))}
                    </div>

                    <div
                        className="pj-filters"
                        role="group"
                        aria-label="Filter projects"
                    >
                        {CATEGORIES.map(({ id, label }) => (
                            <button
                                key={id}
                                type="button"
                                className="pj-filter"
                                aria-pressed={filter === id}
                                onClick={() => chooseFilter(id)}
                            >
                                {label}
                                <span className="pj-filter-count">
                                    {counts[id]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* ---------- view toggle ---------- */}
                <div className="pj-toolbar">
                    <p className="pj-showing">
                        Showing <strong>{filtered.length}</strong> of{" "}
                        {PROJECTS.length} projects
                    </p>

                    <div className="pj-toggle-wrap">
                        <div
                            className="pj-toggle"
                            role="group"
                            aria-label="Choose how to view projects"
                        >
                            <button
                                type="button"
                                aria-pressed={view === "carousel"}
                                onClick={() => setView("carousel")}
                            >
                                <Gallery size={18} /> Carousel
                            </button>

                            <button
                                type="button"
                                aria-pressed={view === "grid"}
                                onClick={() => setView("grid")}
                            >
                                <Grid size={18} /> Grid
                            </button>
                        </div>
                    </div>
                </div>

                {/* ---------- content ---------- */}
                {filtered.length === 0 && (
                    <p className="pj-empty">
                        No projects in this category yet.
                    </p>
                )}

                {filtered.length > 0 && view === "carousel" && (
                    <div className="pj-fade" key="carousel">
                        <Carousel items={filtered} />
                    </div>
                )}

                {filtered.length > 0 && view === "grid" && (
                    <div className="pj-fade" key="grid">
                        <div className="pj-grid">
                            {shown.map((project) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                />
                            ))}
                        </div>

                        {filtered.length > PAGE_SIZE && (
                            <div className="pj-more">
                                {remaining > 0 ? (
                                    <button
                                        type="button"
                                        className="pj-more-btn"
                                        onClick={() =>
                                            setVisible(
                                                (current) => current + PAGE_SIZE
                                            )
                                        }
                                    >
                                        View more ({remaining} more)
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="pj-more-btn"
                                        onClick={() => setVisible(PAGE_SIZE)}
                                    >
                                        Show less
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}