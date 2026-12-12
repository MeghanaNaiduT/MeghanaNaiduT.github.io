import { Github, External } from "../icons";
import { STATUS_LABEL } from "../../data/projects";

/** One project card, used by both the carousel and the grid. */
export default function ProjectCard({ project, interactive = true }) {
    const {
        title,
        summary,
        tech = [],
        expertise = [],
        status,
        github,
        demo,
        image
    } = project;

    const tab = interactive ? 0 : -1;

    return (
        <article className="pj-card">
            <div className="pj-media">
                {image && (
                    <img
                        src={image}
                        alt=""
                        width="1280"
                        height="800"
                        loading="lazy"
                        draggable="false"
                    />
                )}

                <span className={`pj-status pj-status--${status}`}>
                    {STATUS_LABEL[status] || status}
                </span>
            </div>

            <div className="pj-body">
                <h3 className="pj-title">{title}</h3>
                <p className="pj-summary">{summary}</p>

                {(tech.length > 0 || expertise.length > 0) && (
                    <ul
                        className="pj-tags"
                        aria-label="Technologies and areas of expertise"
                    >
                        {tech.map((item) => (
                            <li key={`tech-${item}`} className="pj-tag">
                                {item}
                            </li>
                        ))}

                        {expertise.map((item) => (
                            <li
                                key={`expertise-${item}`}
                                className="pj-tag pj-tag--expertise"
                            >
                                {item}
                            </li>
                        ))}
                    </ul>
                )}

                <div className="pj-links">
                    {github && (
                        <a
                            className="pj-link"
                            href={github}
                            target="_blank"
                            rel="noreferrer"
                            tabIndex={tab}
                        >
                            <Github size={16} /> GitHub
                        </a>
                    )}

                    {demo && (
                        <a
                            className="pj-link"
                            href={demo}
                            target="_blank"
                            rel="noreferrer"
                            tabIndex={tab}
                        >
                            <External size={16} /> Live demo
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
}