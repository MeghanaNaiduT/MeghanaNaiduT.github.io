
import { useCallback, useEffect, useRef, useState } from "react";
import "./Skills.css";
import SkillCard from "./SkillCard";
import { ChevronLeft, ChevronRight } from "../icons";
import { particleField } from "../ParticleField/engine";
import { useBoxWheel, useBoxTouch } from "../../hooks/useBoxWheel";
import { SKILLS, SKILLS_INTRO } from "../../data/skills";

const pad = (n) => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const STEP_ANGLE = 0.62;
const STEP_Y = 132;

const WHEEL_FOLLOW = 0.0028;
const DRAG_FOLLOW = 0.0045;

export default function Skills() {
    const n = SKILLS.length;
    const [active, setActive] = useState(0);
    const stageRef = useRef(null);
    const indexRef = useRef(null);
    const indexAutoScrollRef = useRef(false);
    const indexSyncTimer = useRef(null);
    const cardRefs = useRef([]);
    const wheelSnapTimer = useRef(null);
    

    const pos = useRef({ target: 0, current: 0 });
    const activeRef = useRef(0);
    const drag = useRef({ x: 0, from: 0, active: false, moved: false });

    useEffect(() => {
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        let raf;
        let last = performance.now();

        const apply = () => {
            const stage = stageRef.current;
            if (!stage) return;

            const w = stage.clientWidth;
            const h = stage.clientHeight;
            const R = Math.min(260, w * 0.36);
            const edge = h * 0.5;

            for (let i = 0; i < n; i++) {
                const el = cardRefs.current[i];
                if (!el) continue;

                const s = i - pos.current.current;
                const th = s * STEP_ANGLE;
                const facing = Math.cos(th);
                const x = Math.sin(th) * R;
                const z = (facing - 1) * R;
                const y = s * STEP_Y;

                let opacity = Math.max(
                    clamp((facing + 0.15) / 0.5, 0, 1),
                    0.2 * clamp(-facing, 0, 1)
                );

                opacity *= clamp(
                    1 - (Math.abs(y) - (edge - 60)) / 120,
                    0,
                    1
                );

                const blur = Math.max(0, 0.7 - facing) * 2.6 +
                    (facing < 0 ? 1.2 : 0);

                const veil = clamp(Math.abs(s) / 2.4, 0, 0.62);

                el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${th.toFixed(4)}rad)`;
                el.style.opacity = opacity.toFixed(3);
                el.style.filter = blur > 0.05
                    ? `blur(${blur.toFixed(2)}px)`
                    : "none";
                el.style.zIndex = Math.round(100 + z);
                el.style.setProperty("--veil", veil.toFixed(3));
                el.style.pointerEvents = opacity < 0.35 ? "none" : "auto";
            }
        };

        const tick = (now) => {
            raf = requestAnimationFrame(tick);

            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            const p = pos.current;
            const diff = p.target - p.current;

            if (Math.abs(diff) < 0.0004) {
                if (diff !== 0) {
                    p.current = p.target;
                    apply();
                }
                return;
            }

            const prev = p.current;
            p.current += diff * (
                reduced ? 1 : 1 - Math.exp(-dt * 7.5)
            );

            apply();
            particleField.spin(p.current - prev);

            const idx = clamp(Math.round(p.current), 0, n - 1);

            if (idx !== activeRef.current) {
                activeRef.current = idx;
                setActive(idx);
            }
        };

        apply();
        raf = requestAnimationFrame(tick);

        const onResize = () => apply();
        window.addEventListener("resize", onResize);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            clearTimeout(wheelSnapTimer.current);
        };
    }, [n]);

    // Keep the active category visible and centred in the top navigation.
useEffect(() => {
    const list = indexRef.current;
    const item = list?.children[active];

    if (!list || !item) return;

    indexAutoScrollRef.current = true;

    const targetLeft =
        item.offsetLeft +
        item.offsetWidth / 2 -
        list.clientWidth / 2;

    list.scrollTo({
        left: targetLeft,
        behavior: "smooth"
    });

    clearTimeout(indexSyncTimer.current);

    indexSyncTimer.current = setTimeout(() => {
        indexAutoScrollRef.current = false;
    }, 500);

    return () => clearTimeout(indexSyncTimer.current);
}, [active]);

    const select = useCallback((i) => {
        clearTimeout(wheelSnapTimer.current);

        const next = clamp(Number(i), 0, n - 1);
        pos.current.target = next;
    }, [n]);

    // Continuous wheel scrolling without card-by-card snapping.
    useBoxWheel(stageRef, {
        canMove: (dir) => (
            dir > 0
                ? pos.current.target < n - 1 - 0.001
                : pos.current.target > 0.001
        ),
        onMove: (delta) => {
            const p = pos.current;

            // Continue smooth, free scrolling
            p.target = clamp(
                p.target + delta * WHEEL_FOLLOW,
                0,
                n - 1
            );

            // Wait until scrolling has stopped before snapping
            clearTimeout(wheelSnapTimer.current);

            wheelSnapTimer.current = setTimeout(() => {
                p.target = clamp(
                    Math.round(p.target),
                    0,
                    n - 1
                );
            }, 200);
        }
    });

    // Swipes on a phone: same movement as the wheel, and the page takes over at either end.
    useBoxTouch(stageRef, {
        gain: 1.6,
        canMove: (dir) => (
            dir > 0
                ? pos.current.target < n - 1 - 0.001
                : pos.current.target > 0.001
        ),
        onMove: (delta) => {
            const p = pos.current;
            p.target = clamp(p.target + delta * WHEEL_FOLLOW, 0, n - 1);

            clearTimeout(wheelSnapTimer.current);
            wheelSnapTimer.current = setTimeout(() => {
                p.target = clamp(Math.round(p.target), 0, n - 1);
            }, 200);
        }
    });

    const onKeyDown = (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            select(active + 1);
        }

        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            select(active - 1);
        }
    };

    const onPointerDown = (e) => {
        if (e.pointerType === "touch") return;
        if (e.pointerType === "mouse" && e.button !== 0) return;

        drag.current = {
            x: e.clientX,
            from: pos.current.target,
            active: true,
            moved: false
        };
    };

    const onPointerMove = (e) => {
        if (e.pointerType === "touch") return;
        const d = drag.current;
        if (!d.active) return;

        const dx = e.clientX - d.x;

        if (Math.abs(dx) > 6) d.moved = true;

        // Drag freely across the complete skill sequence.
        pos.current.target = clamp(
            d.from - dx * DRAG_FOLLOW,
            0,
            n - 1
        );
    };

    const endDrag = () => {
        drag.current.active = false;
    };

    const onCardClick = (i) => {
        if (drag.current.moved) {
            drag.current.moved = false;
            return;
        }

        select(i);
    };

    const totalTags = SKILLS.reduce(
        (sum, s) => sum + s.tags.length,
        0
    );

    const handleIndexScroll = () => {
    const list = indexRef.current;

    if (!list || indexAutoScrollRef.current) return;

    const items = Array.from(list.children);

    if (items.length < 2) return;

    const scrollCenter = list.scrollLeft + list.clientWidth / 2;

    const centers = items.map(
        (item) => item.offsetLeft + item.offsetWidth / 2
    );

    if (scrollCenter <= centers[0]) {
        pos.current.target = 0;
        return;
    }

    if (scrollCenter >= centers[n - 1]) {
        pos.current.target = n - 1;
        return;
    }

    for (let i = 0; i < n - 1; i++) {
        if (
            scrollCenter >= centers[i] &&
            scrollCenter <= centers[i + 1]
        ) {
            const progress =
                (scrollCenter - centers[i]) /
                (centers[i + 1] - centers[i]);

            pos.current.target = i + progress;
            break;
        }
    }
};

    return (
        <section className="skills" id="skills" data-particle-scene="thread">
            <div className="skills-inner">

                <div className="skills-left">
                    <h2 className="portfolio-heading">Skills</h2>
                    <span className="portfolio-heading-rule" />
                    <p className="skills-intro">{SKILLS_INTRO}</p>

                    <nav aria-label="Skill categories">
                        <ol className="sk-index" ref={indexRef}
    onScroll={handleIndexScroll}>
                            {SKILLS.map((s, i) => (
                                <li key={s.id}>
                                    <button
                                        type="button"
                                        className={`sk-index-item${i === active ? " is-active" : ""}`}
                                        style={{ "--c": s.accent }}
                                        aria-current={i === active ? "true" : undefined}
                                        onClick={() => select(i)}
                                    >
                                        <span className="sk-index-num">{pad(i + 1)}</span>
                                        <span className="sk-index-name">{s.title}</span>
                                        <span className="sk-index-count">{s.tags.length}</span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </nav>

                    <p className="skills-note">
                        {totalTags} skills across {n} areas. Pick one, or scroll through the spiral.
                    </p>
                </div>

                <div className="skills-right">
                    <div
                        ref={stageRef}
                        className="sk-stage"
                        data-particle-anchor="thread"
                        role="group"
                        aria-roledescription="carousel"
                        aria-label="Skill categories"
                        tabIndex={0}
                        onKeyDown={onKeyDown}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={endDrag}
                        onPointerLeave={endDrag}
                        onPointerCancel={endDrag}
                    >
                        <div className="sk-world">
                            {SKILLS.map((skill, i) => (
                                <div
                                    key={skill.id}
                                    ref={(el) => {
                                        cardRefs.current[i] = el;
                                    }}
                                    className={`sk-slot${i === active ? " is-active" : ""}`}
                                    onClick={() => onCardClick(i)}
                                    aria-hidden={i === active ? undefined : true}
                                >
                                    <SkillCard
                                        skill={skill}
                                        number={i + 1}
                                        active={i === active}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="sk-controls">
                        <button
                            type="button"
                            className="sk-arrow"
                            onClick={() => select(active - 1)}
                            disabled={active === 0}
                            aria-label="Previous skill category"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <span className="sk-counter" aria-live="polite">
                            {pad(active + 1)} / {pad(n)}
                        </span>

                        <button
                            type="button"
                            className="sk-arrow"
                            onClick={() => select(active + 1)}
                            disabled={active === n - 1}
                            aria-label="Next skill category"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

            </div>
        </section>
    );
}
