import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Close } from "../icons";

const pad = (n) => String(n).padStart(2, "0");

/**
 * Opens a gallery photo in its original ratio, as large as the screen allows.
 * Esc or a click outside closes it; left/right arrows move between photos.
 */
export default function Lightbox({ items, index, onClose, onIndex }) {
    const item = items[index];
    const closeRef = useRef(null);
    const natural = useRef({ w: 0, h: 0 });
    const [size, setSize] = useState(null);

    const fit = useCallback(() => {
        const { w, h } = natural.current;
        if (!w || !h) return;
        const maxW = Math.min(window.innerWidth * 0.9, 1100) - 32;
        const maxH = window.innerHeight * 0.72;
        const k = Math.min(maxW / w, maxH / h); // may scale small photos up
        setSize({ w: Math.round(w * k), h: Math.round(h * k) });
    }, []);

    useEffect(() => {
        const opener = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        window.addEventListener("resize", fit);
        return () => {
            window.removeEventListener("resize", fit);
            document.body.style.overflow = prevOverflow;
            opener?.focus?.();
        };
    }, [fit]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowRight") onIndex(Math.min(items.length - 1, index + 1));
            if (e.key === "ArrowLeft") onIndex(Math.max(0, index - 1));
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [index, items.length, onClose, onIndex]);

    // a new photo: measure it again
    useEffect(() => {
        natural.current = { w: 0, h: 0 };
        setSize(null);
    }, [index]);

    return createPortal(
        <div
            className="lb-backdrop"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <figure className="lb-frame" role="dialog" aria-modal="true" aria-label={item.caption}>
                <button ref={closeRef} type="button" className="lb-close" onClick={onClose} aria-label="Close photo">
                    <Close size={18} />
                </button>

                <img
                    key={item.id}
                    className="lb-img"
                    src={item.image}
                    alt={item.caption}
                    draggable="false"
                    style={size ? { width: size.w, height: size.h } : { visibility: "hidden" }}
                    onLoad={(e) => {
                        natural.current = { w: e.target.naturalWidth, h: e.target.naturalHeight };
                        fit();
                    }}
                />

                <figcaption className="lb-caption">{item.caption}</figcaption>

                <div className="lb-nav">
                    <button type="button" onClick={() => onIndex(index - 1)} disabled={index === 0} aria-label="Previous photo">
                        <ChevronLeft size={20} />
                    </button>
                    <span>{pad(index + 1)} / {pad(items.length)}</span>
                    <button type="button" onClick={() => onIndex(index + 1)} disabled={index === items.length - 1} aria-label="Next photo">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </figure>
        </div>,
        document.body
    );
}
