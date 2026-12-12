import { useEffect, useRef } from "react";

/**
 * Wheel control for a carousel, limited to a tight box.
 *
 * The wheel only moves the carousel while the pointer is inside `boxRef`
 * (the carousel itself). Everywhere else the page scrolls up and down as normal.
 * Inside the box the page also keeps scrolling when the carousel is already on
 * its first card (scrolling back) or its last card (scrolling forward), so
 * nobody ever gets stuck.
 *
 * options:
 *   canMove(dir)        true if the carousel can still move in that direction (+1 / -1)
 *   onMove(delta, dir)  move the carousel
 */
export function useBoxWheel(boxRef, { canMove, onMove }) {
    const api = useRef({ canMove, onMove });
    api.current = { canMove, onMove };

    useEffect(() => {
        const box = boxRef.current;
        if (!box) return undefined;
        let lastMove = 0;

const handler = (e) => {
    if (e.ctrlKey) return;

    const delta =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX)
            ? e.deltaY
            : e.deltaX;

    if (Math.abs(delta) < 1) return;

    const r = box.getBoundingClientRect();
    const mid = r.top + r.height / 2;
    const H = window.innerHeight;

    if (mid < H * 0.15 || mid > H * 0.85) return;

    const dir = delta > 0 ? 1 : -1;

    // First or last card and still scrolling that way: let the page scroll on
    if (!api.current.canMove(dir)) return;

    // Otherwise the wheel belongs to the carousel
    e.preventDefault();
    api.current.onMove(delta, dir);
    lastMove = performance.now();
};
        box.addEventListener("wheel", handler, { passive: false });
        return () => box.removeEventListener("wheel", handler);
    }, [boxRef]);
}

/**
 * Touch control for a carousel on phones.
 *
 * A swipe moves the carousel while it can still move that way. On the first or last
 * card, a swipe in the direction it cannot go is left to the browser, so the page
 * scrolls on to the next (or previous) section. The stage needs `touch-action: pan-y`.
 *
 * options:
 *   canMove(dir)        same as useBoxWheel
 *   onMove(delta, dir)  same as useBoxWheel (delta is in wheel-like units)
 *   gain                how many wheel units one pixel of swipe is worth (default 1.4)
 */
export function useBoxTouch(boxRef, { canMove, onMove, gain = 1.4 }) {
    const api = useRef({ canMove, onMove, gain });
    useEffect(() => {
        api.current = { canMove, onMove, gain };
    });

    useEffect(() => {
        const box = boxRef.current;
        if (!box) return undefined;
        let t = null;

        const start = (e) => {
            if (e.touches.length !== 1) { t = null; return; }
            const p = e.touches[0];
            t = { x: p.clientX, y: p.clientY, lx: p.clientX, ly: p.clientY, mode: "pending", axis: "x" };
        };

        const move = (e) => {
            if (!t || t.mode === "page" || e.touches.length !== 1) return;
            const p = e.touches[0];

            if (t.mode === "pending") {
                const dx = p.clientX - t.x;
                const dy = p.clientY - t.y;
                if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;

                t.axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";

                if (t.axis === "y") {
                    const r = box.getBoundingClientRect();
                    const mid = r.top + r.height / 2;
                    const H = window.innerHeight;
                    const dir = dy < 0 ? 1 : -1; // finger up = scroll down = next
                    // carousel mostly off screen, or already at that end: the page scrolls
                    if (mid < H * 0.15 || mid > H * 0.85 || !api.current.canMove(dir)) {
                        t.mode = "page";
                        return;
                    }
                }
                t.mode = "carousel";
            }

            const step = t.axis === "y" ? p.clientY - t.ly : p.clientX - t.lx;
            t.lx = p.clientX;
            t.ly = p.clientY;
            if (e.cancelable) e.preventDefault();

            const delta = -step * api.current.gain;
            if (delta === 0) return;
            const dir = delta > 0 ? 1 : -1;
            if (api.current.canMove(dir)) api.current.onMove(delta, dir);
        };

        const end = () => { t = null; };

        box.addEventListener("touchstart", start, { passive: true });
        box.addEventListener("touchmove", move, { passive: false });
        box.addEventListener("touchend", end, { passive: true });
        box.addEventListener("touchcancel", end, { passive: true });
        return () => {
            box.removeEventListener("touchstart", start);
            box.removeEventListener("touchmove", move);
            box.removeEventListener("touchend", end);
            box.removeEventListener("touchcancel", end);
        };
    }, [boxRef]);
}
