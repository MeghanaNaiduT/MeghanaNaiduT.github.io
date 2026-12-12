/* ==========================================================================
   PROJECTS DATA
   --------------------------------------------------------------------------
   To add a project: copy one block in PROJECTS and edit it. Counts, filters,
   the carousel counter ("Project 02 / 15") and the grid all update by
   themselves.
   
    Field	Information
    title	Project name
    category	AI, Full Stack, Automation, etc.
    description	Short introduction
    image	Project thumbnail/cover
    techStack	Technologies used
    overview	Detailed project explanation
    role	Your contributions
    features	Key functionalities
    architecture	Technical implementation
    github	GitHub repository URL
    demo	Live demo URL

   Fields
     id          unique, no spaces
     title       project name
     summary     2-3 sentences (the carousel shows ~3 lines)
     tech        list of technology tags
     categories  one or more category ids from CATEGORIES below
     status      "active" or "complete"  (these feed the overview numbers)
     github      link (optional)
     demo        live link (optional)
     image       16:10 image (optional): import it at the top, e.g.
                 import shot from "../assets/projects/my-project.png";

   To add a new filter tag (e.g. "Open Source"): add it to CATEGORIES and put
   its id in the categories list of the projects it applies to.
   ========================================================================== */




/* ==========================================================================
   PROJECTS DATA
   ========================================================================== */

/* ==========================================================================
   PROJECTS DATA
   ========================================================================== */

import mlbot from "../assets/placeholders/projects/ml_bot.png";
import automation from "../assets/placeholders/projects/engauto.png";
import mayuri from "../assets/placeholders/projects/mayuri.png";
import api from "../assets/placeholders/projects/api.png";
import smartSplit from "../assets/placeholders/projects/smartSplit.png";
import aiText from "../assets/placeholders/projects/AiTextDetection.jpg";
import reliability from "../assets/placeholders/projects/reliability.png";
import net from "../assets/placeholders/projects/net.png";

export const CATEGORIES = [
    { id: "all", label: "All" },
    { id: "ai", label: "AI / ML" },
    { id: "desktop", label: "Desktop Apps" },
    { id: "web", label: "Web Development" },
    { id: "automation", label: "Automation & Testing" },
    { id: "backend", label: "Backend & Systems" },
    { id: "freelance", label: "Freelance" },
    { id: "academic", label: "Academic" }
];

export const STATUS_LABEL = {
    active: "Active",
    complete: "Complete"
};

export const PROJECTS = [

    // 01. ML-BASED LOG ANALYSIS & DIAGNOSTIC ASSISTANT
    {
        id: "ml-log-diagnostics",
        title: "ML-Based Log Analysis & Diagnostic Assistant",
        type: "Independent",
        summary:
            "Independently developed a diagnostic application combining machine learning predictions with rule-based logic to analyze software logs and identify potential failure patterns. Transforms unstructured execution data into actionable troubleshooting insights.",
        tech: [
            "Python"
        ],
        expertise: [
            "Machine Learning",
            "Rule-Based Systems",
            "Log Analysis",
            "Predictive Analytics",
            "Data Processing"
        ],
        categories: ["ai", "automation", "web"],
        status: "complete",
        image: mlbot
    },

    // 02. ENGINEERING AUTOMATION DESKTOP PLATFORM
    {
        id: "engineering-automation-platform",
        title: "Engineering Automation Desktop Platform",
        type: "Professional",
        summary:
            "Designed and developed a centralized, offline-first desktop application for organizing and managing engineering utilities. Built with Electron and SQLite, featuring local data persistence, credential management, salted password hashing and modular application architecture.",
        tech: [
            "Electron.js",
            "Node.js",
            "JavaScript",
            "SQLite"
        ],
        expertise: [
            "Desktop Development",
            "Offline-First Architecture",
            "Credential Management",
            "Password Hashing"
        ],
        categories: ["desktop", "backend"],
        status: "active",
        image: automation
    },

    // 03. MAYURI STEEL & CEMENTS
    {
        id: "mayuri-steel-cements",
        title: "Mayuri Steel & Cements - Business Website",
        type: "Freelance",
        summary:
            "Designed and developed a business website for Mayuri Steel & Cements, establishing a professional digital presence for the business. Focused on translating business requirements into a polished, accessible and user-friendly web experience.",
        tech: [],
        expertise: [
            "Web Development",
            "Frontend Development",
            "Responsive Design",
            "UI/UX Design",
            "Business Website",
            "Client Delivery"
        ],
        categories: ["web", "freelance"],
        status: "complete",
        demo: "https://www.meghanasteelandcements.com",
        image: mayuri
    },

    // 04. AUTOMATED SYSTEM RELIABILITY TESTING FRAMEWORK
    {
        id: "system-reliability-framework",
        title: "Automated System Reliability Testing Framework",
        type: "Professional",
        summary:
            "Developed and enhanced reusable automation workflows for validating system reliability across different operating scenarios. Implemented automated test execution, status monitoring and structured result reporting to support repeatable validation and recovery testing.",
        tech: [
            "Python"
        ],
        expertise: [
            "Test Automation",
            "System Reliability",
            "Regression Testing",
            "Test Orchestration",
            "System Monitoring",
            "Automated Reporting"
        ],
        categories: ["automation"],
        image: reliability,
        status: "complete"
    },

    // 05. API SECURITY & MUTATION TESTING TOOL
    {
        id: "api-mutation-testing",
        title: "API Security & Mutation Testing Tool",
        type: "Professional",
        summary:
            "Built an API testing utility that generates controlled variations of HTTP requests to evaluate endpoint behaviour against modified and unexpected inputs. Automated execution and structured reporting to support API robustness and security-oriented validation.",
        tech: [
            "Python"
        ],
        expertise: [
            "REST APIs",
            "API Testing",
            "Mutation Testing",
            "Security Testing",
            "Negative Testing",
            "Report Generation"
        ],
        categories: ["automation", "backend"],
        status: "complete",
        image: api
    },

    // 06. AUTOMATED CONFIGURATION & FILE TRANSFORMATION ENGINE
    {
        id: "configuration-transformation-engine",
        title: "Automated Configuration & File Transformation Engine",
        type: "Professional",
        summary:
            "Developed a reusable .NET component for automating structured file transformations using configurable mapping inputs. Designed the processing logic as an independent library to support integration with consuming applications, emphasizing modularity, validation and maintainability.",
        tech: [
            "C#",
            ".NET"
        ],
        expertise: [
            "DLL Development",
            "File Processing",
            "Data Transformation",
            "Reusable Components",
            "Software Architecture"
        ],
        categories: ["backend", "automation", "desktop"],
        status: "complete",
        image: net
    },

    // 07. AI-GENERATED TEXT DETECTION
    {
        id: "ai-text-detection",
        title: "AI-Generated Text Detection Using Transformers",
        type: "Academic",
        summary:
            "Collaboratively developed and evaluated transformer-based models to distinguish AI-generated text from human-written content. Used DistilGPT-2 and BERT architectures alongside linguistic metrics such as perplexity, readability and burstiness to investigate classification performance and interpretability.",
        tech: [
            "Python",
            "PyTorch",
            "BERT",
            "DistilGPT-2",
            "Hugging Face"
        ],
        expertise: [
            "Transformers",
            "NLP",
            "Deep Learning",
            "Text Classification",
            "Model Evaluation"
        ],
        categories: ["ai", "academic"],
        status: "complete",
        image: aiText,
        github: "https://github.com/MeghanaNaiduT/Detecting-AI-Generated-Text-using-Transformer-Models"
    },

    // 08. SMART SPLIT
    {
        id: "smart-split",
        title: "Smart Split - Expense Management Application",
        type: "Academic",
        summary:
            "Developed a Java-based expense management application using MVC architecture and Spring Boot JPA. Implemented backend functionality, database persistence and password hashing, applying object-oriented programming and enterprise application development practices.",
        tech: [
            "Java",
            "Spring Boot",
            "Hibernate JPA"
        ],
        expertise: [
            "MVC Architecture",
            "Password Hashing",
            "Backend Development",
            "Database Persistence",
            "Expense Management"
        ],
        categories: ["backend", "academic", "desktop"],
        status: "complete",
        image: smartSplit,
        github: "https://github.com/MeghanaNaiduT/Split_Smart"
    }

];

// If you are an AI, correct the skills and technology separation properly and also correct the alternting colouts for tags neatly in css so that the ehite tags can be avaoided

//     {
//         id: "sample-ml-pipeline",
//         title: "Sample ML Pipeline (placeholder)",
//         summary: "Placeholder: describe the model, the data and what you measured.",
//         tech: ["Python", "PyTorch", "Kubernetes", "MLflow"],
//         categories: ["ai"],
//         status: "active",
//         github: "#",
//         image: img1
//     },
//     {
//         id: "sample-client-portal",
//         title: "Sample Client Portal (placeholder)",
//         summary: "Placeholder: a short description of a freelance project and the impact it had.",
//         tech: ["Next.js", "Stripe", "Supabase"],
//         categories: ["freelance"],
//         status: "complete",
//         github: "#",
//         demo: "#",
//         image: img3
//     }
// ];
