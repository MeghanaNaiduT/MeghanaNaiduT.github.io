import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import ProjectCard from "./ProjectCard";
import { ChevronLeft, ChevronRight } from "../icons";
import { particleField } from "../ParticleField/engine";

const pad = (n) => String(n).padStart(2, "0");
const OPACITY = [1, 0.85, 0.6, 0.32];
const BLUR = [0, 0.8, 2, 3.4];
const SHIFT = [0, 56, 90, 114]; // % of card width, so two cards show on each side

/** Style for a slide `o` positions away from the active one (coverflow look). */
function slideStyle(o) {
    const a = Math.abs(o);
    const s = Math.sign(o);
    const visible = a <= 3;
    const shift = s * SHIFT[Math.min(a, 3)];
    return {
        transform: `translateX(${-50 + shift}%) translateZ(${-a * 80}px) rotateY(${-s * Math.min(a, 3) * 17}deg) scale(${1 - Math.min(a, 3) * 0.075})`,
        opacity: visible ? OPACITY[a] : 0,
        filter: a ? `blur(${BLUR[Math.min(a, 3)]}px)` : "none",
        zIndex: 10 - a,
        pointerEvents: visible ? "auto" : "none"
    };
}

export default function Carousel({ items }) {
    const n = items.length;
    const [index, setIndex] = useState(0);
    const idx = useRef(0);
    const stageRef = useRef(null);
    const drag = useRef({ x: 0, active: false, moved: false });
    const [stageH, setStageH] = useState(0);

    const goTo = useCallback(
        (target) => {
            const next = Math.max(0, Math.min(n - 1, target));
            if (next === idx.current) return;
            particleField.spin(Math.sign(next - idx.current)); // the particle ring turns with the carousel
            idx.current = next;
            setIndex(next);
        },
        [n]
    );

    // The slides are positioned absolutely, so the stage cannot size itself to them.
    // Measure the tallest card and give the stage that height (plus room for the
    // floor shadow), so a long card on a narrow phone never runs over the counter.
    useLayoutEffect(() => {
        const el = stageRef.current;
        if (!el) return undefined;
        const slides = Array.from(el.querySelectorAll(".pj-slide"));
        const measure = () => {
            const tallest = slides.reduce((m, s) => Math.max(m, s.offsetHeight), 0);
            setStageH(tallest);
        };
        measure();
        if (typeof ResizeObserver === "undefined") return undefined;
        const ro = new ResizeObserver(measure);
        slides.forEach((s) => ro.observe(s));
        return () => ro.disconnect();
    }, [items]);

    // a new filter means a new list: start from the first project
    useEffect(() => {
        idx.current = 0;
        setIndex(0);
    }, [items]);

    // trackpad / shift+wheel sideways. Normal vertical scrolling is left alone.
    useEffect(() => {
        const el = stageRef.current;
        if (!el) return undefined;
        let lock = 0;
        const onWheel = (e) => {
            if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
            e.preventDefault();
            const now = performance.now();
            if (now - lock < 380) return;
            lock = now;
            goTo(idx.current + (e.deltaX > 0 ? 1 : -1));
        };
        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [goTo]);

    const onKeyDown = (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); goTo(idx.current + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); goTo(idx.current - 1); }
    };

    const onPointerDown = (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        drag.current = { x: e.clientX, active: true, moved: false };
    };
    const onPointerMove = (e) => {
        const d = drag.current;
        if (!d.active) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 8) d.moved = true;
        if (Math.abs(dx) > 70) {
            goTo(idx.current + (dx < 0 ? 1 : -1));
            d.x = e.clientX;
        }
    };
    const endDrag = () => { drag.current.active = false; };

    const onSlideClick = (i) => {
        if (drag.current.moved) {
            drag.current.moved = false;
            return;
        }
        if (i !== idx.current) goTo(i);
    };

    return (
        <div className="pj-carousel">
            {/* <p className="pj-hint" aria-hidden="true">DRAG OR USE THE ARROWS</p> */}

            <div
                ref={stageRef}
                className="pj-stage"
                data-particle-anchor="orbit"
                role="group"
                aria-roledescription="carousel"
                aria-label="Projects"
                tabIndex={0}
                style={stageH ? { minHeight: Math.max(590, stageH + 28) } : undefined}
                onKeyDown={onKeyDown}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerLeave={endDrag}
                onPointerCancel={endDrag}
            >
                {items.map((project, i) => (
                    <div
                        key={project.id}
                        className={`pj-slide${i === index ? " is-active" : ""}`}
                        style={slideStyle(i - index)}
                        onClick={() => onSlideClick(i)}
                        aria-hidden={i === index ? undefined : true}
                    >
                        <ProjectCard project={project} interactive={i === index} maxTags={5} />
                    </div>
                ))}
            </div>

            <div className="pj-counter" aria-live="polite">
                <button
                    type="button"
                    className="pj-arrow"
                    onClick={() => goTo(index - 1)}
                    disabled={index === 0}
                    aria-label="Previous project"
                >
                    <ChevronLeft size={20} />
                </button>

                <div className="pj-counter-text">
                    <span className="pj-counter-main">
                        <span className="pj-counter-label">PROJECT</span>
                        <span className="pj-counter-num">{pad(index + 1)} / {pad(n)}</span>
                    </span>
                </div>

                <button
                    type="button"
                    className="pj-arrow"
                    onClick={() => goTo(index + 1)}
                    disabled={index === n - 1}
                    aria-label="Next project"
                >
                    <ChevronRight size={20} />
                </button>
            </div>
        </div>
    );
}
