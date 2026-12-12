import { useEffect, useRef } from "react";
import "./ParticleField.css";
import { particleField } from "./engine";

/**
 * One fixed canvas behind the whole site.
 * Mount it once (App.jsx). Sections choose a scene with data-particle-scene.
 * See scenes.js for everything you can control.
 */
export default function ParticleField() {
  const ref = useRef(null);

  useEffect(() => particleField.mount(ref.current), []);

  return <canvas ref={ref} className="particle-field" aria-hidden="true" />;
}
