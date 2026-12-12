
import { useEffect, useRef, useState } from "react";
import "./Gallery.css";
import Lightbox from "./Lightbox";
// import { useBoxWheel } from "../../hooks/useBoxWheel";
import { ChevronLeft, ChevronRight } from "../icons";
import { GALLERY, GALLERY_INTRO } from "../../data/gallery";

const pad = (n) => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* How each polaroid sits in the two layouts.
   k = size, y = height offset (px), r = tilt (deg), m = overlap with previous (px) */

const RANDOM = [
    { k: 1.12, y: -34, r: -1.6, m: -30 },
    { k: 0.84, y: 46, r: 1.8, m: -52 },
    { k: 1.0, y: -8, r: -0.8, m: -24 },
    { k: 1.2, y: 30, r: 1.2, m: -46 },
    { k: 0.9, y: -52, r: -2.2, m: -30 },
    { k: 1.05, y: 14, r: 0.9, m: -58 },
    { k: 0.8, y: -18, r: 2.4, m: -28 },
    { k: 1.15, y: 40, r: -1.1, m: -40 },
    { k: 0.95, y: -40, r: 1.6, m: -34 },
    { k: 1.08, y: 20, r: -1.9, m: -50 }
];

const LINEAR = { k: 1, y: 0, r: 0, m: 26 };

export default function Gallery() {
    const n = GALLERY.length;

    const [mode, setMode] = useState("random");
    const [focus, setFocus] = useState(0);
    const [hovered, setHovered] = useState(null);
    const [open, setOpen] = useState(null);

    const stripRef = useRef(null);
    const itemRefs = useRef([]);
    const frameRef = useRef(null);

    const st = useRef({
        target: 0,
        expected: 0,
        focus: 0,
        drag: {
            active: false,
            x: 0,
            from: 0,
            moved: false
        }
    });

    const maxScroll = () => {
        const el = stripRef.current;
        return el
            ? Math.max(0, el.scrollWidth - el.clientWidth)
            : 0;
    };

    const nudge = (dir) => {
        st.current.target = clamp(
            st.current.target + dir * 280,
            0,
            maxScroll()
        );
    };

    /* ==========================================================
       SCROLLING, PROGRESS AND VISIBLE PHOTO COUNTER
       ========================================================== */

    useEffect(() => {
        const el = stripRef.current;
        if (!el) return;

        const reduced =
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

        let raf;
        let last = performance.now();
        let frame = 0;

        const sync = () => {
            const max = Math.max(
                1,
                el.scrollWidth - el.clientWidth
            );

            frameRef.current?.style.setProperty(
                "--p",
                clamp(el.scrollLeft / max, 0, 1).toFixed(4)
            );
        };

        const onScroll = () => {
            if (
                Math.abs(el.scrollLeft - st.current.expected) > 2
            ) {
                st.current.target = el.scrollLeft;
            }

            st.current.expected = el.scrollLeft;
            sync();
        };

        el.addEventListener("scroll", onScroll, {
            passive: true
        });

        /* Counter tracks the rightmost visible polaroid,
           not the card closest to the centre. */

        const updateVisiblePhoto = () => {
            const viewport = el.getBoundingClientRect();
            let lastVisible = 0;

            itemRefs.current.forEach((it, i) => {
                if (!it) return;

                const r = it.getBoundingClientRect();

                const isVisible =
                    r.right > viewport.left + 1 &&
                    r.left < viewport.right - 1;

                if (isVisible) {
                    lastVisible = i;
                }
            });

            if (lastVisible !== st.current.focus) {
                st.current.focus = lastVisible;
                setFocus(lastVisible);
            }
        };

        /* Smooth scrolling animation */

        const tick = (now) => {
            raf = requestAnimationFrame(tick);

            const dt = Math.min(
                0.05,
                (now - last) / 1000
            );

            last = now;

            const s = st.current;

            s.target = clamp(
                s.target,
                0,
                Math.max(0, el.scrollWidth - el.clientWidth)
            );

            const diff = s.target - el.scrollLeft;

            if (Math.abs(diff) > 0.4) {
                el.scrollLeft =
                    reduced || Math.abs(diff) < 1.2
                        ? s.target
                        : el.scrollLeft +
                          diff * (1 - Math.exp(-dt * 9));

                s.expected = el.scrollLeft;
            }

            // Update counter regularly while scrolling.
            if (++frame % 6 === 0) {
                updateVisiblePhoto();
            }
        };

        sync();
        updateVisiblePhoto();

        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            el.removeEventListener("scroll", onScroll);
        };
    }, []);

    /* ==========================================================
       HORIZONTAL MOUSE WHEEL
       Vertical wheel gestures continue scrolling the page.
       ========================================================== */

    useEffect(() => {
        const el = stripRef.current;
        if (!el) return;

        const handleWheel = (e) => {
            if (
                Math.abs(e.deltaY) >= Math.abs(e.deltaX)
            ) {
                return;
            }

            const max = maxScroll();
            const current = st.current.target;

            const canMoveRight =
                current < max - 1 && e.deltaX > 0;

            const canMoveLeft =
                current > 1 && e.deltaX < 0;

            if (!canMoveRight && !canMoveLeft) {
                return;
            }

            e.preventDefault();

            st.current.target = clamp(
                current + e.deltaX * 1.1,
                0,
                max
            );
        };

        el.addEventListener("wheel", handleWheel, {
            passive: false
        });

        return () => {
            el.removeEventListener("wheel", handleWheel);
        };
    }, []);

    /* ==========================================================
       KEYBOARD NAVIGATION
       ========================================================== */

    const onKeyDown = (e) => {
        if (e.key === "ArrowRight") {
            e.preventDefault();

            st.current.target = clamp(
                st.current.target + 280,
                0,
                maxScroll()
            );
        }

        if (e.key === "ArrowLeft") {
            e.preventDefault();

            st.current.target = clamp(
                st.current.target - 280,
                0,
                maxScroll()
            );
        }
    };

    /* ==========================================================
       MOUSE DRAG
       Touch scrolling is handled natively by the browser.
       ========================================================== */

    const onPointerDown = (e) => {
        if (
            e.pointerType !== "mouse" ||
            e.button !== 0
        ) {
            return;
        }

        st.current.drag = {
            active: true,
            x: e.clientX,
            from: stripRef.current.scrollLeft,
            moved: false
        };
    };

    const onPointerMove = (e) => {
        const d = st.current.drag;

        if (!d.active) return;

        const dx = e.clientX - d.x;

        if (Math.abs(dx) > 6) {
            d.moved = true;
        }

        if (d.moved) {
            st.current.target = clamp(
                d.from - dx,
                0,
                maxScroll()
            );
        }
    };

    const endDrag = () => {
        st.current.drag.active = false;
    };

    /* ==========================================================
       LIGHTBOX
       ========================================================== */

    const openPhoto = (i) => {
        const d = st.current.drag;

        if (d.moved) {
            d.moved = false;
            return;
        }

        setOpen(i);
    };

    /* ==========================================================
       RENDER
       ========================================================== */

    return (
        <section
            className="gallery"
            id="gallery"
            data-particle-scene="flow"
        >
            <div className="gl-inner">
                <header className="gl-head">
                    <div>
                        <h2 className="portfolio-heading">
                            Gallery
                        </h2>

                        <span className="portfolio-heading-rule" />

                        <p className="gl-intro">
                            {GALLERY_INTRO}
                        </p>
                    </div>

                    <div className="gl-tools">
                        {/* Layout toggle, currently disabled */}

                        {/* <div className="gl-toggle-wrap">
                            <span className="gl-toggle-label">
                                Layout
                            </span>

                            <div className="gl-toggle" role="group">
                                <button
                                    type="button"
                                    aria-pressed={mode === "linear"}
                                    onClick={() => setMode("linear")}
                                >
                                    Linear
                                </button>

                                <button
                                    type="button"
                                    aria-pressed={mode === "random"}
                                    onClick={() => setMode("random")}
                                >
                                    Random
                                </button>
                            </div>
                        </div> */}

                        <div className="gl-controls">
                            <button
                                type="button"
                                className="gl-arrow"
                                onClick={() => nudge(-1)}
                                aria-label="Scroll the gallery left"
                            >
                                <ChevronLeft size={20} />
                            </button>

                            <span
                                className="gl-counter"
                                aria-live="polite"
                            >
                                {pad(focus + 1)} / {pad(n)}
                            </span>

                            <button
                                type="button"
                                className="gl-arrow"
                                onClick={() => nudge(1)}
                                aria-label="Scroll the gallery right"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                </header>
            </div>

            {/* ---------- Horizontal photo strip ---------- */}

            <div className="gl-band">
                <div
                    ref={stripRef}
                    className="gl-strip"
                    role="group"
                    aria-roledescription="carousel"
                    aria-label="Photo gallery, scrolls sideways"
                    tabIndex={0}
                    onKeyDown={onKeyDown}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={endDrag}
                    onPointerLeave={endDrag}
                    onPointerCancel={endDrag}
                >
                    <div className={`gl-track is-${mode}`}>
                        {GALLERY.map((g, i) => {
                            const v =
                                mode === "linear"
                                    ? LINEAR
                                    : RANDOM[i % RANDOM.length];

                            const isHovered = hovered === i;
                            const isFocused = focus === i;

                            return (
                                <figure
                                    key={g.id}
                                    ref={(el) => {
                                        itemRefs.current[i] = el;
                                    }}
                                    className={[
                                        "gl-item",
                                        isFocused ? "is-focus" : "",
                                        isHovered ? "is-hovered" : ""
                                    ]
                                        .filter(Boolean)
                                        .join(" ")}
                                    style={{
                                        "--k": v.k,
                                        "--y": `${v.y}px`,
                                        "--r": `${v.r}deg`,
                                        "--m": `${v.m}px`,

                                        // Hover stacking is independent
                                        // of the visible-photo counter.
                                        zIndex: isHovered
                                            ? 20
                                            : isFocused
                                                ? 5
                                                : 1 + (i % 3)
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Open photo: ${g.caption}`}

                                    // Bring hovered polaroid to the front.
                                    onMouseEnter={() => setHovered(i)}
                                    onMouseLeave={() => setHovered(null)}

                                    onClick={() => openPhoto(i)}
                                    onKeyDown={(e) => {
                                        if (
                                            e.key === "Enter" ||
                                            e.key === " "
                                        ) {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setOpen(i);
                                        }
                                    }}
                                >
                                    <div className="gl-polaroid">
                                        <span
                                            className="gl-tape"
                                            aria-hidden="true"
                                        />

                                        <img
                                            src={g.image}
                                            alt=""
                                            width="800"
                                            height="800"
                                            loading="lazy"
                                            draggable="false"
                                        />

                                        <figcaption>
                                            {g.caption}
                                        </figcaption>
                                    </div>
                                </figure>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* ---------- Progress indicator ---------- */}

            <div
                className="gl-inner gl-bottom"
                ref={frameRef}
            >
                <div className="gl-progress" aria-hidden="true">
                    <i />
                </div>
            </div>

            {/* ---------- Lightbox ---------- */}

            {open !== null && (
                <Lightbox
                    items={GALLERY}
                    index={open}
                    onClose={() => setOpen(null)}
                    onIndex={setOpen}
                />
            )}
        </section>
    );
}
