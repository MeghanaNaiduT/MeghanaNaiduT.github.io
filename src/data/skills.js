/* ==========================================================================
   SKILLS DATA
   --------------------------------------------------------------------------
   Each entry becomes one index line on the left and one card in the carousel.
   To add a category: copy a block, give it a new id, pick an icon and accent
   colour, and list its tags. The numbers, counts and carousel update by
   themselves.

   short    a one-word label shown on the wheel
   icon     one of: terminal, workflow, layers, wrench, cpu, chain
            (add more in components/icons.jsx and Skills.jsx -> ICONS)
   accent   any CSS colour; used for the card glow, tags and index highlight
   ========================================================================== */

export const SKILLS_INTRO =
    "Full-stack development, applied AI/ML, and automation engineering, built across enterprise systems at Honeywell and academic projects.";

export const SKILLS = [
    {
        id: "languages",
        short: "Languages",
        title: "Languages & Data",
        icon: "terminal",
        accent: "#0FA89A",
        tags: ["Python", "C#", "JavaScript", "Java", "SQL", "MySQL", "HTML/CSS", "R"]
    },
    {
        id: "apps",
        short: "Apps",
        title: "Application Development",
        icon: "layers",
        accent: "#FE7B5C",
        tags: [
            "Electron", "React", "Node.js", ".NET", "Spring Boot", "Hibernate JPA",
            "REST APIs", "SQLite"
        ]
    },
    {
        id: "ai",
        short: "AI / ML",
        title: "AI & Machine Learning",
        icon: "cpu",
        accent: "#E39A2D",
        tags: [
            "PyTorch", "TensorFlow", "Keras", "Scikit-learn", "Hugging Face", "Transformers",
            "NLTK", "NLP", "Model Integration", "Offline AI Apps"
        ]
    },
    {
        id: "automation",
        short: "Automation",
        title: "Automation & Reliability",
        icon: "workflow",
        accent: "#5DAA6E",
        tags: ["Test Automation Frameworks", "API Testing", "Integration and Regression Testing", 
            "Reliability Testing", "Fault Tolerance Validation", "Test Orchestration", 
            "Monitoring & Reporting", "CI/CD" ]
    },
    {
        id: "design",
        short: "Design",
        title: "Software Design",
        icon: "layers",
        accent: "#F97316",
        tags: [
            "OOP", "SOLID", "MVC", "Design Patterns", "Modular Architecture",
            "Reusable Components", "Interface Design", "DSA"
        ]
    },
    {
        id: "tools",
        short: "Tools",
        title: "Tools & Platforms",
        icon: "wrench",
        accent: "#0FA89A",
        tags: [
            "AWS (Certified)", "Git", "GitHub", "Postman", "Jira", "PyInstaller",
            "IntelliJ IDEA", "VS Code", "Command Line", "Power BI"
        ]
    },
    {
        id: "iot",
        short: "Hardware",
        title: "Hardware & IoT",
        icon: "cpu",
        accent: "#FE7B5C",
        tags: ["DCS", "Honeywell Experion", "TPS", "Process Control", "Control Systems", "Raspberry Pi","Arduino","Sensor Integration"]
    },
    {
        id: "blockchain",
        short: "Blockchain",
        title: "Blockchain",
        icon: "chain",
        accent: "#E39A2D",
        tags: ["Ethereum", "Smart Contracts", "MetaMask", "Ganache", "Remix IDE"]
    }
];