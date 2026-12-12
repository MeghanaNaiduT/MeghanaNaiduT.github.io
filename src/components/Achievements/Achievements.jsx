
import { useEffect, useMemo, useRef, useState } from "react";
import "./Achievements.css";

import {
    ChevronLeft,
    ChevronRight,
    Terminal,
    Trophy,
    Medal,
    Award,
    Mic,
    Book,
    Flame,
    Presentation,
    Palette
} from "../icons";

import { particleField } from "../ParticleField/engine";
import { useBoxWheel, useBoxTouch } from "../../hooks/useBoxWheel";
import {
    ACHIEVEMENTS,
    ACHIEVEMENTS_INTRO,
    CATEGORIES
} from "../../data/achievements";

const ICONS = {
    code: Terminal,
    trophy: Trophy,
    medal: Medal,
    award: Award,
    mic: Mic,
    book: Book,
    flame: Flame,
    presentation: Presentation,
    palette: Palette
};

const pad = (n) => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ==========================================================================
   SPIRAL POSITIONING
   ========================================================================== */

const PHI0 = (135 * Math.PI) / 180;
const DPHI = (38 * Math.PI) / 180;
const SHRINK = 0.13;
const DEPTH = 130;

function place(s, R0) {
    const phi = PHI0 + s * DPHI;
    const r = R0 * Math.exp(-SHRINK * s);

    const x = Math.cos(phi) * r;
    const y = Math.sin(phi) * r;
    const z = -s * DEPTH;

    const rotZ = -10 + ((phi - PHI0) * 180) / Math.PI * 0.2;
    const rotY = -Math.cos(phi) * 10;
    const rotX = Math.sin(phi) * 6;

    const opacity =
        s >= 0
            ? Math.pow(clamp(1 - s * 0.115, 0, 1), 1.2)
            : clamp(1 + s * 1.3, 0, 1);

    const blur =
        s >= 0
            ? Math.max(0, s - 0.6) * 0.7
            : -s * 3;

    return {
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
        opacity,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none",
        zIndex: Math.round(200 - s * 10)
    };
}

/* ==========================================================================
   ACHIEVEMENTS COMPONENT
   ========================================================================== */

export default function Achievements() {
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [active, setActive] = useState(0);

    const stageRef = useRef(null);
    const cardRefs = useRef([]);

    const target = useRef(0);
    const current = useRef(0);
    const activeRef = useRef(0);

    const drag = useRef({
        x: 0,
        active: false,
        moved: false
    });

    const snapTimer = useRef(null);

    /* ----------------------------------------------------------------------
       FILTER ACHIEVEMENTS
       Each achievement can belong to multiple categories.
       ---------------------------------------------------------------------- */

    const filteredAchievements = useMemo(() => {
        if (selectedCategory === "all") {
            return ACHIEVEMENTS;
        }

        return ACHIEVEMENTS.filter((achievement) =>
            achievement.categories?.includes(selectedCategory)
        );
    }, [selectedCategory]);

    const n = filteredAchievements.length;

    /* ----------------------------------------------------------------------
       CATEGORY COUNTS
       A card is counted once in every category assigned to it.
       ---------------------------------------------------------------------- */

    const counts = useMemo(() => {
        const result = {
            all: ACHIEVEMENTS.length
        };

        Object.keys(CATEGORIES).forEach((key) => {
            if (key !== "all") {
                result[key] = 0;
            }
        });

        ACHIEVEMENTS.forEach((achievement) => {
            (achievement.categories || []).forEach((category) => {
                if (result[category] !== undefined) {
                    result[category]++;
                }
            });
        });

        return result;
    }, []);

    /* ----------------------------------------------------------------------
       OVERALL JOURNEY STATISTICS
       These remain unchanged when a category filter is selected.
       ---------------------------------------------------------------------- */

    const years = useMemo(() => {
        const ys = ACHIEVEMENTS
            .map((achievement) => parseInt(achievement.year, 10))
            .filter(Boolean);

        return ys.length
            ? `${Math.min(...ys)} to ${Math.max(...ys)}`
            : "";
    }, []);

    /* ----------------------------------------------------------------------
       RESET SPIRAL WHEN FILTER CHANGES
       ---------------------------------------------------------------------- */

    useEffect(() => {
        clearTimeout(snapTimer.current);

        target.current = 0;
        current.current = 0;
        activeRef.current = 0;

        drag.current = {
            x: 0,
            active: false,
            moved: false
        };

        setActive(0);
    }, [selectedCategory]);

    /* ----------------------------------------------------------------------
       SPIRAL ANIMATION
       ---------------------------------------------------------------------- */

    useEffect(() => {
        const reduced =
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

        let raf;
        let last = performance.now();

        const apply = () => {
            const w = stageRef.current?.clientWidth || 600;
            const cardWidth = cardRefs.current[0]?.offsetWidth || 240;
            const half = cardWidth / 2;

            // Keep the front card within the available stage width.
            const R0 = Math.max(
                60,
                Math.min(
                    215,
                    w * 0.34,
                    (w / 2 - half - 6) / 0.707
                )
            );

            for (let i = 0; i < n; i++) {
                const el = cardRefs.current[i];

                if (!el) continue;

                const position = place(i - current.current, R0);

                el.style.transform = position.transform;
                el.style.opacity = position.opacity;
                el.style.filter = position.filter;
                el.style.zIndex = position.zIndex;

                el.style.pointerEvents =
                    position.opacity < 0.08 ? "none" : "auto";
            }
        };

        const updateActive = () => {
            if (!n) return;

            const idx = clamp(
                Math.round(current.current),
                0,
                n - 1
            );

            if (idx !== activeRef.current) {
                activeRef.current = idx;
                setActive(idx);
            }
        };

        const tick = (now) => {
            raf = requestAnimationFrame(tick);

            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            if (!n) return;

            const diff = target.current - current.current;

            if (Math.abs(diff) < 0.0004) {
                if (diff !== 0) {
                    const previous = current.current;
                    current.current = target.current;

                    apply();
                    particleField.spin(current.current - previous);
                }

                updateActive();
                return;
            }

            const previous = current.current;

            current.current +=
                diff * (
                    reduced
                        ? 1
                        : 1 - Math.exp(-dt * 7)
                );

            apply();

            particleField.spin(
                current.current - previous
            );

            updateActive();
        };

        apply();

        raf = requestAnimationFrame(tick);

        const onResize = () => apply();

        window.addEventListener("resize", onResize);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
        };
    }, [n, selectedCategory]);

    /* ----------------------------------------------------------------------
       SNAP AND NAVIGATION
       ---------------------------------------------------------------------- */

    const snapSoon = () => {
        clearTimeout(snapTimer.current);

        snapTimer.current = setTimeout(() => {
            target.current = clamp(
                Math.round(target.current),
                0,
                n - 1
            );
        }, 170);
    };

    const goTo = (i) => {
        clearTimeout(snapTimer.current);

        target.current = clamp(
            Math.round(i),
            0,
            n - 1
        );
    };

    /* ----------------------------------------------------------------------
       CATEGORY FILTER HANDLER
       ---------------------------------------------------------------------- */

    const selectCategory = (category) => {
        if (category === selectedCategory) return;

        clearTimeout(snapTimer.current);
        setSelectedCategory(category);
    };

    /* ----------------------------------------------------------------------
       MOUSE WHEEL NAVIGATION
       ---------------------------------------------------------------------- */

    useBoxWheel(stageRef, {
        canMove: (dir) =>
            dir > 0
                ? target.current < n - 1 - 0.001
                : target.current > 0.001,

        onMove: (delta) => {
            target.current = clamp(
                target.current + delta * 0.007,
                0,
                n - 1
            );

            snapSoon();
        }
    });

    /* ----------------------------------------------------------------------
       TOUCH SWIPES (page takes over at the first / last card)
       ---------------------------------------------------------------------- */

    useBoxTouch(stageRef, {
        gain: 1.3,
        canMove: (dir) =>
            dir > 0
                ? target.current < n - 1 - 0.001
                : target.current > 0.001,

        onMove: (delta) => {
            target.current = clamp(
                target.current + delta * 0.007,
                0,
                n - 1
            );

            snapSoon();
        }
    });

    /* ----------------------------------------------------------------------
       KEYBOARD NAVIGATION
       ---------------------------------------------------------------------- */

    const onKeyDown = (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            goTo(target.current + 1);
        }

        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            goTo(target.current - 1);
        }
    };

    /* ----------------------------------------------------------------------
       POINTER DRAG
       ---------------------------------------------------------------------- */

    const onPointerDown = (e) => {
        if (e.pointerType === "touch") return;

        if (e.pointerType === "mouse" && e.button !== 0) {
            return;
        }

        clearTimeout(snapTimer.current);

        drag.current = {
            x: e.clientX,
            active: true,
            moved: false
        };
    };

    const onPointerMove = (e) => {
        if (e.pointerType === "touch") return;

        const d = drag.current;

        if (!d.active) return;

        const dx = e.clientX - d.x;

        if (Math.abs(dx) > 6) {
            d.moved = true;
        }

        d.x = e.clientX;

        target.current = clamp(
            target.current - dx * 0.009,
            0,
            n - 1
        );
    };

    const endDrag = () => {
        if (drag.current.active) {
            snapSoon();
        }

        drag.current.active = false;
    };

    /* ----------------------------------------------------------------------
       CARD CLICK
       ---------------------------------------------------------------------- */

    const onCardClick = (i) => {
        if (drag.current.moved) {
            drag.current.moved = false;
            return;
        }

        goTo(i);
    };

    /* ----------------------------------------------------------------------
       CURRENT ACHIEVEMENT
       ---------------------------------------------------------------------- */

    const activeAchievement =
        filteredAchievements[active] || filteredAchievements[0];

    /* ----------------------------------------------------------------------
       RENDER
       ---------------------------------------------------------------------- */

    return (
        <section
            className="achievements"
            id="achievements"
            data-particle-scene="vortex"
        >
            <div className="ac-inner">

                {/* ======================================================
                    LEFT COLUMN
                    ====================================================== */}

                <div className="ac-left">

                    <h2 className="portfolio-heading">
                        Achievements
                    </h2>

                    <span className="portfolio-heading-rule" />

                    <p className="ac-intro">
                        {ACHIEVEMENTS_INTRO}
                    </p>

                    {/* Overall statistics */}

                    <dl className="ac-facts">
                        <div>
                            <dt>Milestones</dt>
                            <dd>{ACHIEVEMENTS.length}</dd>
                        </div>

                        <div>
                            <dt>Journey</dt>
                            <dd>{years}</dd>
                        </div>
                    </dl>

                    {/* ==================================================
                        CLICKABLE CATEGORY FILTERS
                        ================================================== */}

                    <ul
                        className="ac-legend"
                        aria-label="Filter achievements by category"
                    >
                        {Object.entries(CATEGORIES).map(([key, meta]) => (
                            <li key={key}>
                                <button
                                    type="button"
                                    className={`ac-filter ${
                                        selectedCategory === key
                                            ? "is-current"
                                            : ""
                                    }`}
                                    style={{ "--c": meta.color }}
                                    aria-pressed={selectedCategory === key}
                                    onClick={() => selectCategory(key)}
                                >
                                    <span className="ac-dot" />

                                    {meta.label}

                                    <span className="ac-legend-count">
                                        {counts[key] || 0}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>

                </div>

                {/* ======================================================
                    RIGHT COLUMN: ACHIEVEMENT SPIRAL
                    ====================================================== */}

                <div className="ac-right">

                    <div
                        ref={stageRef}
                        className="ac-stage"
                        data-particle-anchor="vortex"
                        role="group"
                        aria-roledescription="carousel"
                        aria-label="Achievements"
                        tabIndex={0}
                        onKeyDown={onKeyDown}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={endDrag}
                        onPointerLeave={endDrag}
                        onPointerCancel={endDrag}
                    >

                        <div className="ac-world">

                            {filteredAchievements.map((achievement, i) => {
                                const Icon =
                                    ICONS[achievement.icon] || Award;

                                // First assigned category determines
                                // the main card accent colour.
                                const primaryCategory =
                                    achievement.categories
                                        ?.map((key) => CATEGORIES[key])
                                        .find(Boolean);

                                const accent =
                                    primaryCategory?.color || "#0FA89A";

                                return (
                                    <div
                                        key={achievement.id}
                                        ref={(el) => {
                                            cardRefs.current[i] = el;
                                        }}
                                        className={`ac-slot ${
                                            i === active ? "is-active" : ""
                                        }`}
                                        onClick={() => onCardClick(i)}
                                        aria-hidden={
                                            i === active ? undefined : true
                                        }
                                    >

                                        <article
                                            className="ac-card"
                                            style={{ "--c": accent }}
                                        >

                                            <div className="ac-card-top">

                                                <span className="ac-year">
                                                    {achievement.year}
                                                </span>

                                                <span className="ac-icon">
                                                    <Icon size={22} />
                                                </span>

                                            </div>

                                            <h3 className="ac-card-title">
                                                {achievement.title}
                                            </h3>

                                            <p className="ac-card-text">
                                                {achievement.summary}
                                            </p>

                                            {/* Multiple category tags */}

                                            <div className="ac-card-tags">
                                                {(achievement.categories || []).map(
                                                    (category) => {
                                                        const meta =
                                                            CATEGORIES[category];

                                                        if (!meta) return null;

                                                        return (
                                                            <span
                                                                key={category}
                                                                className="ac-tag"
                                                                style={{
                                                                    "--c": meta.color
                                                                }}
                                                            >
                                                                {meta.label}
                                                            </span>
                                                        );
                                                    }
                                                )}
                                            </div>

                                        </article>

                                    </div>
                                );
                            })}

                        </div>

                        {/* Empty state, in case a category has no entries */}

                        {n === 0 && (
                            <div className="ac-empty">
                                No achievements in this category yet.
                            </div>
                        )}

                    </div>

                    {/* ==================================================
                        SPIRAL CONTROLS
                        ================================================== */}

                    <div className="ac-controls">

                        <button
                            type="button"
                            className="ac-arrow"
                            onClick={() => goTo(target.current - 1)}
                            disabled={active === 0 || n === 0}
                            aria-label="Previous achievement"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div
                            className="ac-counter"
                            aria-live="polite"
                        >
                            <span className="ac-counter-num">
                                {n ? pad(active + 1) : "00"} / {pad(n)}
                            </span>
                        </div>

                        <button
                            type="button"
                            className="ac-arrow"
                            onClick={() => goTo(target.current + 1)}
                            disabled={active >= n - 1 || n === 0}
                            aria-label="Next achievement"
                        >
                            <ChevronRight size={20} />
                        </button>

                    </div>

                </div>

            </div>
        </section>
    );
}
