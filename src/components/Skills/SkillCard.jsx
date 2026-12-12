import { Terminal, Workflow, Layers, Wrench, Cpu, Chain } from "../icons";

const ICONS = { terminal: Terminal, workflow: Workflow, layers: Layers, wrench: Wrench, cpu: Cpu, chain: Chain };
const pad = (n) => String(n).padStart(2, "0");

/** One horizontal skill card on the spiral: icon, title, count and every tag. */
export default function SkillCard({ skill, number, active }) {
    const Icon = ICONS[skill.icon] || Terminal;

    return (
        <article className="sk-card" style={{ "--c": skill.accent }}>
            <span className="sk-card-number" aria-hidden="true">{pad(number)}</span>

            <header className="sk-card-head">
                <span className="sk-card-icon"><Icon size={22} /></span>
                <div>
                    <h3 className="sk-card-title">{skill.title}</h3>
                    <p className="sk-card-count">{skill.tags.length} skills</p>
                </div>
            </header>

            <ul className={`sk-tags${active ? " is-live" : ""}`}>
                {skill.tags.map((tag, i) => (
                    <li key={tag} className="sk-tag" style={{ "--d": i }}>{tag}</li>
                ))}
            </ul>

            <span className="sk-veil" aria-hidden="true" />
        </article>
    );
}
