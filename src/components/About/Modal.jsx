import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Close } from "../icons";

/**
 * Centered rectangular popup. Closes with Esc, a click outside, or the X button.
 * Rendered in <body> so it always sits above the navbar and page.
 */
export default function Modal({ open, onClose, title, image, children }) {
    const closeRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const opener = document.activeElement;
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
            opener?.focus?.();
        };
    }, [open, onClose]);

    if (!open) return null;

    return createPortal(
        <div
            className="modal-backdrop"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Close">
                    <Close size={18} />
                </button>
                <img className="modal-image" src={image} alt="" />
                <div className="modal-body">
                    <h3 id="modal-title">{title}</h3>
                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
}
