
/* ==========================================================================
   ACHIEVEMENTS DATA
   --------------------------------------------------------------------------
   Each achievement can belong to multiple categories.

   Categories:
   professional
   competitions
   certifications
   awards
   leadership

   The All filter includes every achievement automatically.
   ========================================================================== */

export const ACHIEVEMENTS_INTRO =
    "A collection of professional contributions, leadership experiences, competition milestones and recognitions from my journey.";


/* ==========================================================================
   CATEGORY DEFINITIONS
   ========================================================================== */

export const CATEGORIES = {
    all: {
        label: "All",
        color: "#0FA89A"
    },
    professional: {
        label: "Professional",
        color: "#FE7B5C"
    },
    competitions: {
        label: "Competitions",
        color: "#E39A2D"
    },
    certifications: {
        label: "Certifications",
        color: "#5DAA6E"
    },
    awards: {
        label: "Awards & Recognition",
        color: "#F97316"
    },
    leadership: {
        label: "Leadership & Community",
        color: "#0FA89A"
    }
};


/* ==========================================================================
   ACHIEVEMENTS
   ========================================================================== */

export const ACHIEVEMENTS = [

    // 01. ENGINEERING AUTOMATION IMPACT
    {
        id: "automations",
        year: "2026",
        title: "13+ Engineering Automation Solutions",
        summary:
            "Developed over 13 engineering automation solutions, collectively generating approximately 12 hours of cycle-time savings.",
        categories: ["professional"],
        icon: "code"
    },

    // 02. AI CHAMPION
    {
        id: "ai-champ",
        year: "2026",
        title: "AI Champion | Process Automation",
        summary:
            "Recognized as an AI Champion by Honeywell Business Group for contributions to process automation.",
        categories: ["professional", "awards"],
        icon: "award"
    },

    // 03. BOOK BUZZ CLUB
    {
        id: "book-buzz",
        year: "2023 - 2025",
        title: "Founder & President, Book Buzz Club",
        summary:
            "Founded and led the VIT-AP Book Buzz Club, organizing book drives and university events including National Librarian Day. Club activities were featured in local newspapers.",
        categories: ["leadership"],
        icon: "book"
    },

    // 04. VITAURA BUSINESS PITCH
    {
        id: "vitaura",
        year: "2024",
        title: "1st Place | VIT Aura Business Pitch",
        summary:
            "Won first place with Supportive Transit, a roadside legal assistance platform, in the university business pitch competition.",
        categories: ["competitions", "awards"],
        icon: "trophy"
    },

    // 05. HACKAP
    {
        id: "hackap",
        year: "2024",
        title: "Top 5 | HackAP Hackathon",
        summary:
            "Developed a blockchain-based legal assistance application and secured a Top 5 position among 25 participating teams.",
        categories: ["competitions", "awards"],
        icon: "code"
    },

    // 06. HONEYWELL WOMEN EMPLOYEE NETWORK
    {
        id: "hwen",
        year: "2026",
        title: "Core Committee | Honeywell Women Employee Network",
        summary:
            "Contributed to establishing the Honeywell Women Employee Network chapter as part of its founding core committee.",
        categories: ["professional", "leadership"],
        icon: "award"
    },

    // 07. VLAUNCH
    {
        id: "vlaunch",
        year: "2024",
        title: "Special Mention | VLaunch",
        summary:
            "Received a special mention for the Petify business pitch at a national business pitch program.",
        categories: ["competitions", "awards"],
        icon: "award"
    },

    // 08. IEEE WOMEN IN ENGINEERING
    {
        id: "wie-ieee",
        year: "2024",
        title: "Conference Host | IEEE WIE",
        summary:
            "Hosted the Women in Engineering program at a national IEEE conference.",
        categories: ["leadership"],
        icon: "mic"
    },

    // 09. RAJYA PURASKAR
    {
        id: "rajya-puraskar",
        year: "2019",
        title: "Rajya Puraskar",
        summary:
            "Received the second-highest state-level award from Bharat Scouts and Guides in recognition of scouting achievements.",
        categories: ["awards", "leadership"],
        icon: "medal"
    },

    // 10. SIX SIGMA YELLOW BELT
    {
        id: "sixsigma",
        year: "2026",
        title: "Six Sigma Yellow Belt",
        summary:
            "Earned the Six Sigma Yellow Belt certification.",
        categories: ["certifications"],
        icon: "award"
    }

];
