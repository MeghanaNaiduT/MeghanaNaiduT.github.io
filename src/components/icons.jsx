const Svg = ({ children, size = 20, ...rest }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...rest}
    >
        {children}
    </svg>
);

export const Sun = (p) => (
    <Svg {...p}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </Svg>
);
export const Moon = (p) => (
    <Svg {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></Svg>
);
export const Arrow = (p) => (
    <Svg {...p}><path d="M5 12h14M12 5l7 7-7 7" /></Svg>
);
export const Download = (p) => (
    <Svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></Svg>
);
export const Github = (p) => (
    <Svg {...p}>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4M9 18c-4.51 2-5-2-7-2" />
    </Svg>
);
export const Linkedin = (p) => (
    <Svg {...p}>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 4m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0" />
    </Svg>
);
export const Mail = (p) => (
    <Svg {...p}>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </Svg>
);
export const Globe = (p) => (
    <Svg {...p}>
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </Svg>
);
export const Award = (p) => (
    <Svg {...p}>
        <circle cx="12" cy="8" r="6" />
        <path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11" />
    </Svg>
);
export const Cap = (p) => (
    <Svg {...p}><path d="M22 10v6M2 10l10-5 10 5-10 5zM6 12v5c3 3 9 3 12 0v-5" /></Svg>
);
export const Close = (p) => (
    <Svg {...p}><path d="M18 6 6 18M6 6l12 12" /></Svg>
);
export const Menu = (p) => (
    <Svg {...p}><path d="M4 6h16M4 12h16M4 18h16" /></Svg>
);

export const Grid = (p) => (
    <Svg {...p}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </Svg>
);
export const Gallery = (p) => (
    <Svg {...p}>
        <rect x="7" y="4" width="10" height="16" rx="2" />
        <path d="M3 7v10M21 7v10" />
    </Svg>
);
export const ChevronLeft = (p) => (
    <Svg {...p}><path d="m15 18-6-6 6-6" /></Svg>
);
export const ChevronRight = (p) => (
    <Svg {...p}><path d="m9 18 6-6-6-6" /></Svg>
);
export const External = (p) => (
    <Svg {...p}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></Svg>
);

export const Terminal = (p) => (
    <Svg {...p}><path d="m4 17 6-6-6-6M12 19h8" /></Svg>
);
export const Workflow = (p) => (
    <Svg {...p}>
        <rect x="3" y="3" width="6" height="6" rx="1" />
        <rect x="15" y="15" width="6" height="6" rx="1" />
        <path d="M6 9v3a3 3 0 0 0 3 3h6" />
    </Svg>
);
export const Layers = (p) => (
    <Svg {...p}><path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></Svg>
);
export const Wrench = (p) => (
    <Svg {...p}>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </Svg>
);
export const Cpu = (p) => (
    <Svg {...p}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2" />
    </Svg>
);
export const Chain = (p) => (
    <Svg {...p}>
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </Svg>
);

export const Trophy = (p) => (
    <Svg {...p}>
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z" />
    </Svg>
);
export const Medal = (p) => (
    <Svg {...p}>
        <circle cx="12" cy="15" r="6" />
        <path d="m9 9.5-3.5-7h5l1.5 3M15 9.5l3.5-7h-5L12 5.5" />
    </Svg>
);
export const Mic = (p) => (
    <Svg {...p}>
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
    </Svg>
);
export const Book = (p) => (
    <Svg {...p}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></Svg>
);
export const Flame = (p) => (
    <Svg {...p}>
        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </Svg>
);
export const Presentation = (p) => (
    <Svg {...p}><path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5" /></Svg>
);
export const Palette = (p) => (
    <Svg {...p}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z" />
        <circle cx="7.5" cy="11" r="1" />
        <circle cx="11" cy="7" r="1" />
        <circle cx="16" cy="8.5" r="1" />
    </Svg>
);

export const WhatsApp = (p) => (
    <Svg {...p}>
        <path d="M3 21l1.65-4.9A8.5 8.5 0 1 1 8 19.4z" />
        <path d="M9 8.5c.3 2.7 2.8 5.2 5.5 5.5l1.2-1.4-2-1-.9.6a4 4 0 0 1-1.9-1.9l.6-.9-1-2z" />
    </Svg>
);
export const Send = (p) => (
    <Svg {...p}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /></Svg>
);
export const Copy = (p) => (
    <Svg {...p}>
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Svg>
);
export const Check = (p) => (
    <Svg {...p}><path d="M20 6 9 17l-5-5" /></Svg>
);
export const ArrowUp = (p) => (
    <Svg {...p}><path d="M12 19V5M5 12l7-7 7 7" /></Svg>
);
export const ArrowUpRight = (p) => (
    <Svg {...p}><path d="M7 17 17 7M7 7h10v10" /></Svg>
);
