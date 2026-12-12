import { useRef, useState } from "react";
import "./Contact.css";
import { Github, Linkedin, Mail, WhatsApp, Send, Copy, Check, ArrowUpRight } from "../icons";
import { CONTACT, INTRO, STARTERS } from "../../data/contact";

export default function Contact() {
    const [name, setName] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const copyTimer = useRef(0);

    const channels = [
        {
            key: "whatsapp",
            label: "WhatsApp",
            value: CONTACT.whatsappDisplay,
            href: `https://wa.me/${CONTACT.whatsapp}`,
            icon: WhatsApp,
            color: "var(--mint)"
        },
        {
            key: "email",
            label: "Email",
            value: CONTACT.email,
            href: `mailto:${CONTACT.email}`,
            icon: Mail,
            color: "var(--coral)"
        },
        {
            key: "linkedin",
            label: "LinkedIn",
            value: CONTACT.linkedin.replace(/^https?:\/\/(www\.)?/, ""),
            href: CONTACT.linkedin,
            icon: Linkedin,
            color: "var(--teal)"
        },
        {
            key: "github",
            label: "GitHub",
            value: CONTACT.github.replace(/^https?:\/\/(www\.)?/, ""),
            href: CONTACT.github,
            icon: Github,
            color: "var(--gold)"
        }
    ];

    const need = () => {
        if (message.trim()) return true;
        setError("Write a short message first.");
        return false;
    };

    const greeting = () =>
        name.trim() ? `Hi ${CONTACT.name.split(" ")[0]}, I'm ${name.trim()}. ` : `Hi ${CONTACT.name.split(" ")[0]}! `;

    const sendWhatsApp = () => {
        if (!need()) return;
        const text = `${greeting()}${message.trim()}`;
        window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    };

    const sendEmail = () => {
        if (!need()) return;
        const subject = name.trim() ? `Hello from ${name.trim()}` : "Hello from your portfolio";
        window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.trim())}`;
    };

    const copyEmail = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            await navigator.clipboard.writeText(CONTACT.email);
            setCopied(true);
            clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(() => setCopied(false), 1800);
        } catch { /* clipboard blocked: the mailto link still works */ }
    };

    return (
        <section className="contact" id="contact" data-particle-scene="globeEnd">
            <div className="ct-inner">
                {/* ---------- left: who + channels ---------- */}
                <div className="ct-left">
                    {CONTACT.status && (
                        <span className="ct-status"><i aria-hidden="true" />{CONTACT.status}</span>
                    )}

                    <h2 className="ct-title">
                        Let's build something <span className="ct-grad">together.</span>
                    </h2>
                    <p className="ct-intro">{INTRO}</p>

                    <ul className="ct-channels">
                        {channels.map(({ key, label, value, href, icon: Icon, color }) => (
                            <li key={key} style={{ "--c": color }}>
                                <a className="ct-channel" href={href} target={key === "email" ? undefined : "_blank"} rel="noreferrer">
                                    <span className="ct-channel-icon"><Icon size={22} /></span>
                                    <span className="ct-channel-text">
                                        <strong>{label}</strong>
                                        <small>{value}</small>
                                    </span>
                                    <ArrowUpRight className="ct-channel-go" size={18} />
                                </a>
                                {key === "email" && (
                                    <button type="button" className="ct-copy" onClick={copyEmail} aria-label="Copy email address">
                                        {copied ? <Check size={16} /> : <Copy size={16} />}
                                        <span>{copied ? "Copied" : "Copy"}</span>
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* ---------- right: message card over the globe ---------- */}
                <div className="ct-right" data-particle-anchor="globe-end">
                    <form className="ct-card" onSubmit={(e) => e.preventDefault()} noValidate>
                        <h3 className="ct-card-title">Send me a message</h3>
                        <p className="ct-card-sub">It opens WhatsApp or your email app with everything filled in.</p>

                        <div className="ct-starters" role="group" aria-label="Quick starters">
                            {STARTERS.map((s) => (
                                <button
                                    key={s.label}
                                    type="button"
                                    className="ct-starter"
                                    onClick={() => { setMessage(s.text); setError(""); }}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>

                        <label className="ct-field">
                            <span>Your name <em>(optional)</em></span>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                        </label>

                        <label className="ct-field">
                            <span>Message</span>
                            <textarea
                                rows={4}
                                value={message}
                                onChange={(e) => { setMessage(e.target.value); setError(""); }}
                                aria-invalid={!!error}
                                aria-describedby={error ? "ct-error" : undefined}
                            />
                        </label>

                        {error && <p id="ct-error" className="ct-error" role="alert">{error}</p>}

                        <div className="ct-actions">
                            <button type="button" className="ct-btn ct-btn--mail" onClick={sendWhatsApp}>
                                <WhatsApp size={19} /> Send on WhatsApp
                            </button>
                            <button type="button" className="ct-btn ct-btn--mail" onClick={sendEmail}>
                                <Send size={18} /> Send by email
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}
