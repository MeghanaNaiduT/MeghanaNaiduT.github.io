import { useCallback, useState } from "react";
import "./About.css";
import Modal from "./Modal";
import { Github, Linkedin, Mail, Download, Globe, Award, Cap } from "../icons";

import profileImg from "../../assets/placeholders/about1.jpg";
import certImg from "../../assets/placeholders/certifications.png";
import langImg from "../../assets/placeholders/languages.png";
import eduImg from "../../assets/placeholders/education.png";

// All text and images below are placeholders: swap them for your own.
// Photo: 4:5 portrait. Popup images: 16:10 landscape.
const PANELS = {
    certifications: {
    title: "Certifications",
    short: "Key certifications",
    icon: Award,
    image: certImg,
    intro: "Professional certifications and specialized training across cloud computing, generative AI, software development, data analytics, and finance.",
    items: [
        "AWS Certified Cloud Practitioner, Amazon Web Services (Jul 2024)",
        "Excel & Power BI, Finlatics (2024)",
        "IDS Blockchain Developer (2025)",
        "Diploma in Advanced Accountancy, HiTech Computers Bangalore",
        "Full Stack Web Development, Udemy (Ongoing)",
        "Oracle Cloud Infrastructure Generative AI Professional, Oracle"
        ]
    },
    languages: {
        title: "Languages",
        short: "Spoken and written",
        icon: Globe,
        image: langImg,
        // intro: "The languages you speak and how comfortable you are with each.",
        items: ["English C2", "Telugu C2", "Kannada C2", "Hindi B2", "Turksih A1", "French A1"]
    },
    education: {
        title: "Education",
        short: "Degrees and courses",
        icon: Cap,
        image: eduImg,
        // intro: "Where you studied and what you focused on.",
        items: [
            "B.Tech in Computer Science and Engineering (Core)\nVellore Institute of Technology, Amaravati\n2022 – 2026\nCGPA: 9.33",
            "Pre-University – Computer Science, Physics, Chemistry & Mathematics\nDeeksha PU College, Bangalore\n2020 – 2022\nPercentage: 95.16%",
            "Indian Certificate of Secondary Education (ICSE)\nCarmel School, Bangalore\n2008 – 2020\nPercentage: 95.1%"
        ]
    }
};

export default function About() {
    const [openKey, setOpenKey] = useState(null);
    const close = useCallback(() => setOpenKey(null), []);
    const panel = openKey ? PANELS[openKey] : null;

    const card = (key, className) => {
        const { title, short, icon: Icon } = PANELS[key];
        return (
            <button
                type="button"
                className={`glass-card ${className}`}
                onClick={() => setOpenKey(key)}
                aria-haspopup="dialog"
            >
                <span className="glass-card__icon"><Icon size={22} /></span>
                <span>
                    <strong>{title}</strong>
                    <small>{short}</small>
                </span>
            </button>
        );
    };

    return (
        <section className="about" id="about" data-particle-scene="bloom">
            <div className="about-inner">
                <div className="about-copy">
                    <div className="about-id">
                  
                    </div>

                    <h2 className="portfolio-heading">Software Engineer</h2>
                    <span className="portfolio-heading-rule" />
                    <p className="about-sub">Full Stack, AI and Test Automation</p>

                    <p className="about-text">
                        I build practical software solutions, from full-stack applications to AI-powered tools. With experience across development, automation and product validation, I enjoy exploring emerging technologies and building reliable products that make a difference.                    </p>

                    <div className="about-links">
                        <a className="about-link" href="https://github.com/MeghanaNaiduT" target="_blank" rel="noopener noreferrer">
                            <Github size={19} strokeWidth={2.8} /> GitHub
                        </a>

                        <a className="about-link" href="https://www.linkedin.com/in/meghana-naidu-thokala-05997724a" target="_blank" rel="noopener noreferrer">
                            <Linkedin size={19} strokeWidth={2.8} /> LinkedIn
                        </a>

                        <a className="about-link" href="mailto:meghana.myb@gmail.com">
                            <Mail size={19} strokeWidth={2.8} /> Email
                        </a>
                    </div>

                    <div className="about-rule" />
                    {/* Mobile-only information cards */}
                    <div className="mobile-about-cards">
                        {card("languages", "card-lang")}
                        {card("certifications", "card-cert")}
                        {card("education", "card-edu")}
                    </div>
                    <a
                        className="about-resume"
                        href="https://flowcv.com/resume/bvoohtqsnhcs"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Download size={18} /> Download Resume
                    </a>
                </div>

                <div className="about-visual" data-particle-anchor="bloom">
                    <div className="about-photo">
                        <img src={profileImg} alt="Portrait of Meghana" width="800" height="1000" />
                    </div>
                    {card("certifications", "card-cert")}
                    {card("languages", "card-lang")}
                    {card("education", "card-edu")}
                </div>
            </div>

            <Modal open={!!panel} onClose={close} title={panel?.title} image={panel?.image}>
                {panel && (
                    <>
                        <p>{panel.intro}</p>
                        <ul>
                            {panel.items.map((item, i) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                    </>
                )}
            </Modal>
        </section>
    );
}
