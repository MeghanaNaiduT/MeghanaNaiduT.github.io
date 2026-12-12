import {
  SCENES,
  PALETTES,
  HELIX,
  ORBIT,
  VORTEX,
  THREAD,
  GALAXY,
  COUNTS,
  SCROLL,
  FRAME_SHARE,
  DEFAULT_SCENE,
  NAV_HEIGHT
} from "./scenes";

/* ==========================================================================
   Particle engine – plain canvas 2D, no dependencies.
   Exported as a singleton (`particleField`) so any component can drive it.
   ========================================================================== */

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

const STAGGER = 0.7;      // how much particles lag behind each other while morphing
const FRAME_SPEED = 0.014; // laps per second of the border flow
const LINE_BUCKETS = 5;

/* seeded random so the globe looks the same on every load */
function rng32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* cheap "continent" mask: > 0.15 means land */
const landMask = (x, y, z) =>
  Math.sin(x * 2.6 + 0.8) * Math.cos(y * 3.1 - 0.4) +
  Math.sin(z * 3.4 + x * 1.7) * 0.8 +
  Math.cos(x * 5.2 + y * 4.1 + z * 2.3) * 0.35;

/* point on a rounded rectangle perimeter, u in [0,1) */
function perimeterPoint(f, u, out) {
  const { x, y, w, h, r } = f;
  const sw = w - 2 * r;
  const sh = h - 2 * r;
  const arc = (Math.PI * r) / 2;
  const total = 2 * sw + 2 * sh + 4 * arc;
  let d = (((u % 1) + 1) % 1) * total;
  let a, cx, cy;

  if (d < sw) { out.x = x + r + d; out.y = y; return; }
  d -= sw;
  if (d < arc) { a = -Math.PI / 2 + d / r; cx = x + w - r; cy = y + r; }
  else {
    d -= arc;
    if (d < sh) { out.x = x + w; out.y = y + r + d; return; }
    d -= sh;
    if (d < arc) { a = d / r; cx = x + w - r; cy = y + h - r; }
    else {
      d -= arc;
      if (d < sw) { out.x = x + w - r - d; out.y = y + h; return; }
      d -= sw;
      if (d < arc) { a = Math.PI / 2 + d / r; cx = x + r; cy = y + h - r; }
      else {
        d -= arc;
        if (d < sh) { out.x = x; out.y = y + h - r - d; return; }
        d -= sh;
        a = Math.PI + d / r; cx = x + r; cy = y + r;
      }
    }
  }
  out.x = cx + Math.cos(a) * r;
  out.y = cy + Math.sin(a) * r;
}

function makeSprite(size, stops) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const px = Math.round(size * dpr);
  const cv = document.createElement("canvas");
  cv.width = cv.height = px;
  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px / 2);
  stops.forEach(([o, c]) => grad.addColorStop(o, c));
  g.fillStyle = grad;
  g.fillRect(0, 0, px, px);
  return cv;
}

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

class ParticleEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.nodes = [];
    this.mobile = null;

    this.auto = true;
    this.manual = null;
    this.userOp = 1;
    this.opTarget = 1;
    this.opDur = 0.8;

    this.t = 0;
    this.s = null;
    this.intro = 0;
    this.vel = 0;
    this.orbitPhase = 0;
    this.orbitTarget = 0;
    this.lastY = 0;
    this.lastTime = 0;
    this.dirty = true;
    this.reduced = false;
    this.state = null;

    this.segs = Array.from({ length: LINE_BUCKETS }, () => []);
    this.c = { globe: null, frame: null };
    this.tA = { x: 0, y: 0, a: 0, s: 1, cv: 0 };
    this.tB = { x: 0, y: 0, a: 0, s: 1, cv: 0 };
  }

  /* ------------------------------------------------------------ lifecycle */

  mount(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    const mk = (pal) => {
      const t = hexToRgb(pal.teal);
      const k = hexToRgb(pal.coral);
      const dot = (c) => makeSprite(32, [[0, `rgba(${c},1)`], [0.38, `rgba(${c},0.95)`], [0.5, `rgba(${c},0.3)`], [1, `rgba(${c},0)`]]);
      const node = (c, mid) => makeSprite(64, [[0, `rgba(${c},1)`], [0.16, `rgba(${c},1)`], [0.24, `rgba(${c},0.5)`], [0.5, `rgba(${c},${mid})`], [1, `rgba(${c},0)`]]);
      return { dust: [dot(t), dot(k)], node: [node(t, 0.14), node(k, 0.16)] };
    };
    this.sprites = { light: mk(PALETTES.light), dark: mk(PALETTES.dark) };

    // smooth colour ramps for the bloom (teal -> gold -> coral)
    const ramp = (stops) => {
      const out = [];
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        const seg = t < 0.5 ? 0 : 1;
        const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
        const a = stops[seg];
        const b2 = stops[seg + 1];
        out.push(`rgb(${Math.round(lerp(a[0], b2[0], u))},${Math.round(lerp(a[1], b2[1], u))},${Math.round(lerp(a[2], b2[2], u))})`);
      }
      return out;
    };
    this.bloomRamp = { light: ramp(PALETTES.light.bloom), dark: ramp(PALETTES.dark.bloom) };

    // redraw when the theme is toggled (matters when motion is reduced)
    this.mo = new MutationObserver(() => { this.dirty = true; });
    this.mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    this.mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reduced = this.mq.matches;
    this.onMq = (e) => { this.reduced = e.matches; this.dirty = true; };
    this.mq.addEventListener?.("change", this.onMq);

    this.onResize = () => { this.resize(); };
    this.onScroll = () => { this.dirty = true; };
    window.addEventListener("resize", this.onResize);
    window.addEventListener("scroll", this.onScroll, { passive: true });

    this.intro = this.reduced ? 1 : 0;
    this.s = null;
    this.lastY = window.scrollY;
    this.lastTime = 0;
    this.mobile = null;
    this.resize();

    this.raf = requestAnimationFrame(this.frame);
    return () => this.unmount();
  }

  unmount() {
    cancelAnimationFrame(this.raf);
    this.mo?.disconnect();
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("scroll", this.onScroll);
    this.mq?.removeEventListener?.("change", this.onMq);
    this.canvas = null;
    this.ctx = null;
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.dpr = dpr;
    this.canvas.width = Math.round(this.W * dpr);
    this.canvas.height = Math.round(this.H * dpr);

    const mobile = this.W < 768;
    if (mobile !== this.mobile) {
      this.mobile = mobile;
      this.build(mobile);
    }
    this.dirty = true;
  }

  /* ------------------------------------------------------------ particles */

  build(mobile) {
    const { dust, nodes } = mobile ? COUNTS.mobile : COUNTS.desktop;
    const rnd = rng32(20261108);
    const unit = () => {
      const z = rnd() * 2 - 1;
      const th = rnd() * TAU;
      const r = Math.sqrt(1 - z * z);
      return [r * Math.cos(th), z, r * Math.sin(th)];
    };

    // nodes: spread out on "land"
    const nodeUnits = [];
    const minDot = Math.cos(Math.sqrt((4 * Math.PI) / nodes) * 0.78);
    let tries = 0;
    while (nodeUnits.length < nodes && tries < 20000) {
      tries++;
      const u = unit();
      if (tries < 6000 && landMask(u[0], u[1], u[2]) < 0.1) continue;
      const gap = tries < 10000 ? minDot : minDot + 0.03;
      if (nodeUnits.every((v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2] < gap)) nodeUnits.push(u);
    }
    while (nodeUnits.length < nodes) nodeUnits.push(unit());

    // dust: dense on land, a few strays over the ocean
    const dustUnits = [];
    while (dustUnits.length < dust) {
      const u = unit();
      if (landMask(u[0], u[1], u[2]) > 0.15 || rnd() < 0.1) dustUnits.push(u);
    }

    const W = window.innerWidth;
    const H = window.innerHeight;
    const rnd2 = rng32(777); // separate stream, so the other scenes keep their look
    const make = (kind, u, slot) => {
      const p = {
        kind, // 0 dust, 1 node
        ux: u[0], uy: u[1], uz: u[2],
        hx: rnd(), hy: rnd(),
        amp: 30 + rnd() * 75,
        f1: 0.2 + rnd() * 0.4, f2: 0.2 + rnd() * 0.4,
        ph1: rnd() * TAU, ph2: rnd() * TAU,
        par: 0.4 + rnd() * 1.1,
        delay: rnd(),
        curve: rnd() * 2 - 1,
        jx: (rnd() - 0.5) * 5, jy: (rnd() - 0.5) * 5,
        fr: rnd(),
        slot,
        tint: rnd() < (kind ? 0.34 : 0.12) ? 1 : 0,
        size: kind ? 1 : 0.7 + rnd() * 0.7,
        x: 0, y: 0, a: 0, s: 1
      };
      const vz = rnd2() * 2 - 1;
      const vth = rnd2() * TAU;
      const vr = Math.sqrt(1 - vz * vz);
      p.vx = vr * Math.cos(vth);
      p.vy = vz;
      p.vz = vr * Math.sin(vth);
      p.x = p.hx * W; // start scattered, then gather into the globe on load
      p.y = p.hy * H;
      return p;
    };

    this.nodes = nodeUnits.map((u, i) => make(1, u, i));
    const dustP = dustUnits.map((u) => make(0, u, -1));
    // extras: thousands of tiny points. Together they form the About orb; elsewhere they
    // drift faintly, so the orb is always built by the same particles you see travelling.
    const E = mobile ? COUNTS.mobile.extras : COUNTS.desktop.extras;
    const extraP = [];
    for (let i = 0; i < E; i++) {
      const fy = 1 - (2 * (i + 0.5)) / E;
      const fr = Math.sqrt(1 - fy * fy);
      const th = i * 2.399963229728653 + rnd2() * 0.35;
      const ep = make(0, [Math.cos(th) * fr, fy, Math.sin(th) * fr], -1);
      ep.extra = true;
      ep.fx = Math.cos(th) * fr;
      ep.fy = fy;
      ep.fz = Math.sin(th) * fr;
      ep.cv = ep.tint ? 0.88 : 0.08;
      extraP.push(ep);
    }
    this.particles = [...dustP, ...extraP, ...this.nodes];
    this.extraIdx = new Uint16Array(extraP.length);
    let ei = 0;
    this.particles.forEach((p, k) => { if (p.extra) this.extraIdx[ei++] = k; });
    this.ebin = new Uint8Array(extraP.length);
    this.eorder = new Uint16Array(extraP.length);
    this.nodeFrameCount = Math.max(3, Math.round(nodes * FRAME_SHARE.nodes));
    this.nodeGalaxyCount = Math.max(6, Math.round(nodes * GALAXY.nodes));
    this.nodeThreadCount = Math.max(6, Math.round(nodes * THREAD.nodes));
    this.nodeVortexCount = Math.max(6, Math.round(nodes * VORTEX.nodes));
    this.nodeOrbitCount = Math.max(4, Math.round(nodes * ORBIT.nodes));
    this.nodeHelixCount = Math.max(4, Math.round(nodes * HELIX.nodes));
  }

  /* -------------------------------------------------------------- scenes */

  /** Morph to a scene by name. Switches off scroll-driven mode. */
  goTo(name, { duration = 1.4, opacity } = {}) {
    const scene = typeof name === "string" ? SCENES[name] : name;
    if (!scene) return;
    const st = this.state;
    const from = st
      ? (this.manual && !this.auto ? (st.b < 0.5 ? st.A : st.B) : st.b < 0.5 ? st.A : st.B)
      : { scene: SCENES[DEFAULT_SCENE], opacity: SCENES[DEFAULT_SCENE].opacity };
    this.manual = {
      from,
      to: { scene, opacity: opacity ?? scene.opacity },
      b: 0,
      dur: Math.max(0.01, duration)
    };
    this.auto = false;
    this.dirty = true;
  }

  /** Go back to scroll-driven scenes (data-particle-scene on sections). */
  setAuto(on = true) {
    this.auto = !!on;
    this.dirty = true;
  }

  /** Nudge the orbit ring (used by the projects carousel). +1 / -1 = one step. */
  spin(steps = 1) {
    this.orbitTarget += steps * 0.42;
    this.dirty = true;
  }

  /** Global opacity multiplier (0..1), faded over `duration` seconds. */
  setOpacity(value, duration = 0.8) {
    this.opTarget = clamp(value);
    this.opDur = Math.max(0.01, duration);
    this.dirty = true;
  }

  hide(duration = 0.8) { this.setOpacity(0, duration); }
  show(duration = 0.8) { this.setOpacity(1, duration); }

  refresh() { this.dirty = true; }

  /* ------------------------------------------------------------- targets */

  measure(c) {
    const { W, H } = this;

    // globe anchor
    const gEl = document.querySelector('[data-particle-anchor="globe"]');
    if (gEl) {
      const r = gEl.getBoundingClientRect();
      let top = r.top < NAV_HEIGHT ? r.top + NAV_HEIGHT : r.top + 12;
      let bottom = r.bottom - 28;
      if (bottom - top < 120) { top = r.top; bottom = r.bottom; }
      const gcx = r.left + r.width / 2;
      c.globe = {
        cx: gcx,
        cy: (top + bottom) / 2,
        // never let the globe run off the right edge of the screen
        R: Math.max(50, Math.min(r.width * 0.44, (bottom - top) / 2, W - gcx - 28))
      };
    } else {
      c.globe = { cx: W * 0.72, cy: H * 0.5, R: Math.min(W, H) * 0.36 };
    }

    // galaxy: centred on the left edge of the screen, so only half of it shows
    const gr = Math.min(W * 0.34, H * 0.72);
    c.galaxy = { cx: -W * 0.01, cy: H * 0.5, R: gr, tilt: -0.32, squash: 0.74 };

    // bloom: a soft orb behind the About portrait
    const bEl = document.querySelector('[data-particle-anchor="bloom"]');
    if (bEl) {
      const r = bEl.getBoundingClientRect();
      const bx = r.left + r.width / 2;
      c.bloom = {
        cx: bx,
        cy: r.top + r.height / 2,
        R: Math.max(80, Math.min(Math.max(r.width, r.height) * 0.92, W * 0.5))
      };
    } else {
      c.bloom = { cx: W * 0.72, cy: H * 0.5, R: Math.min(W, H) * 0.34 };
    }

    // second globe (contact section)
    const g2El = document.querySelector('[data-particle-anchor="globe-end"]');
    if (g2El) {
      const r = g2El.getBoundingClientRect();
      const gx = r.left + r.width / 2;
      c.globeEnd = {
        cx: gx,
        cy: r.top + r.height / 2,
        R: Math.max(50, Math.min(Math.min(r.width, r.height) * 0.58, W - gx - 16))
      };
    } else {
      c.globeEnd = c.globe;
    }

    // thread: a tall DNA helix centred on the gallery stage
    const tEl = document.querySelector('[data-particle-anchor="thread"]');
    const tr = tEl ? tEl.getBoundingClientRect() : null;
    const tper = Math.ceil(this.nodeThreadCount / 3);
    c.thread = {
      cx: tr ? tr.left + tr.width / 2 : W * 0.66,
      R: clamp((tr ? tr.width : W * 0.5) * 0.085, 34, 66),
      turns: (H * 1.08) / 300,
      scrollPhase: window.scrollY * 0.0065,
      spacing: (H * 1.08) / tper
    };

    // frame target
    const fEl = document.querySelector("[data-particle-frame]");
    if (fEl) {
      const r = fEl.getBoundingClientRect();
      const pad = parseFloat(fEl.dataset.particleFramePad ?? "14");
      const br = parseFloat(getComputedStyle(fEl).borderTopLeftRadius) || 0;
      const w = r.width + pad * 2;
      const h = r.height + pad * 2;
      const rad = clamp(br + pad, 0, Math.min(w, h) / 2);
      const total = 2 * (w - 2 * rad) + 2 * (h - 2 * rad) + 2 * Math.PI * rad;
      c.frame = {
        x: r.left - pad, y: r.top - pad, w, h, r: rad,
        spacing: total / this.nodeFrameCount
      };
    } else {
      c.frame = null;
    }

    // orbit: an ellipse hugging the bottom of the carousel stage
    const oEl = document.querySelector('[data-particle-anchor="orbit"]');
    if (oEl) {
      const r = oEl.getBoundingClientRect();
      c.orbit = {
        cx: r.left + r.width / 2,
        cy: r.top + r.height * 0.86,
        rx: Math.min(W * 0.46, r.width * 0.5 + 60),
        ry: Math.max(40, r.height * 0.13)
      };
    } else {
      c.orbit = { cx: W / 2, cy: H * 0.7, rx: W * 0.4, ry: H * 0.1 };
    }

    // vortex: spiral arms centred on the achievements carousel
    const vEl = document.querySelector('[data-particle-anchor="vortex"]');
    if (vEl) {
      const r = vEl.getBoundingClientRect();
      c.vortex = {
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        R: Math.min(r.width, r.height) * 0.66
      };
    } else {
      c.vortex = { cx: W * 0.72, cy: H * 0.5, R: Math.min(W, H) * 0.4 };
    }

    // halo: a tilted ring around the skills card stack
    const hEl = document.querySelector('[data-particle-anchor="halo"]');
    if (hEl) {
      const r = hEl.getBoundingClientRect();
      const hcx = r.left + r.width / 2;
      c.halo = {
        cx: hcx,
        cy: r.top + r.height / 2,
        rx: Math.min(r.width * 0.62, W - hcx - 16), // keep the ring on screen
        ry: r.height * 0.46,
        tilt: -0.35
      };
    } else {
      c.halo = { cx: W * 0.72, cy: H * 0.5, rx: W * 0.25, ry: H * 0.3, tilt: -0.35 };
    }

    // helix: a vertical double helix in the left gutter
    const narrow = W < 768;
    const per = Math.ceil(this.nodeHelixCount / 2);
    c.helix = {
      cx: narrow ? 28 : clamp(W * 0.07, 44, 120),
      R: narrow ? 15 : clamp(W * 0.028, 22, 40),
      turns: (H * 1.08) / (narrow ? 260 : 340),
      scrollPhase: window.scrollY * 0.003,
      spacing: (H * 1.08) / per
    };
  }

  flowTarget(p, c, out) {
    const vOff = clamp(c.vel * 0.03 * p.par, -80, 80);
    out.x = p.hx * c.W + Math.sin(c.t * p.f1 + p.ph1) * p.amp;
    out.y = p.hy * c.H + Math.cos(c.t * p.f2 + p.ph2) * p.amp - vOff;
    out.a = p.kind ? 0.8 : 0.55;
    out.s = 1;
  }

  /** Where an "extra" point of light goes: onto the morphing orb in About, drifting elsewhere. */
  extraTarget(scene, p, c, out) {
    if (scene.type === "bloom") {
      const b = c.bloom;
      const t = c.t;
      const yaw = t * 0.11 + 0.8;
      const cy1 = Math.cos(yaw);
      const sy1 = Math.sin(yaw);
      const x1 = p.fx * cy1 + p.fz * sy1;
      const z1 = -p.fx * sy1 + p.fz * cy1;
      const ny = p.fy;
      // an organic, slowly changing shape: a few low-frequency waves over the surface
      const def =
        1 +
        0.17 * Math.sin(2.2 * x1 + t * 0.35) * Math.cos(1.9 * ny - t * 0.28) +
        0.11 * Math.sin(3.1 * z1 + 1.7 * x1 + t * 0.42) +
        0.06 * Math.sin(5 * ny + 4 * x1 - t * 0.55);
      const ct = Math.cos(0.38);
      const st = Math.sin(0.38);
      const Y = ny * def;
      const Z = z1 * def;
      const y2 = Y * ct - Z * st;
      const z2 = Y * st + Z * ct;
      const R = b.R * 0.8;
      const depth = clamp((z2 / 1.25 + 1) / 2, 0, 1);
      const rim = Math.pow(1 - Math.abs(z1), 2.4);
      const tw = 0.88 + 0.12 * Math.sin(t * 1.3 + p.ph1);
      out.x = b.cx + x1 * def * R;
      out.y = b.cy + y2 * R;
      out.a = clamp((0.18 + 0.45 * depth + 0.6 * rim) * tw, 0, 1);
      out.s = 1.1 + depth + 0.9 * rim; // size in px
      out.cv = clamp((y2 / def + 1) / 2, 0, 1); // teal at the top -> gold -> coral at the bottom
      return;
    }
    this.flowTarget(p, c, out);
    out.a = 0.34;
    out.s = 1.3;
    out.cv = p.tint ? 0.88 : 0.08;
  }

  target(scene, p, c, out) {
    if (p.extra) {
      this.extraTarget(scene, p, c, out);
      return;
    }
    if (scene.type === "globe") {
      const g = scene.anchor === "end" ? c.globeEnd : c.globe;
      const x1 = p.ux * c.cosA + p.uz * c.sinA;
      const z1 = -p.ux * c.sinA + p.uz * c.cosA;
      const y2 = p.uy * c.cosT - z1 * c.sinT;
      const z2 = p.uy * c.sinT + z1 * c.cosT;
      const depth = (z2 + 1) / 2;
      out.x = g.cx + x1 * g.R;
      out.y = g.cy + y2 * g.R;
      out.a = p.kind ? 0.3 + depth * 0.7 : 0.14 + depth * 0.62;
      out.s = 0.7 + depth * 0.55;
      return;
    }

    if (scene.type === "bloom") {
      // sparkles orbiting the orb at different distances; the orb itself is built from the "extras"
      const b = c.bloom;
      const yaw = c.t * 0.05 * (1 + p.f1) + p.ph1;
      const cs = Math.cos(yaw);
      const sn = Math.sin(yaw);
      const x1 = p.vx * cs + p.vz * sn;
      const z1 = -p.vx * sn + p.vz * cs;
      const rr = b.R * (1.08 + 0.6 * p.hx);
      const dpt = (z1 + 1) / 2;
      out.x = b.cx + x1 * rr;
      out.y = b.cy + p.vy * rr * 0.92;
      out.a = (p.kind ? 0.55 : 0.28) * (0.35 + 0.65 * dpt);
      out.s = 0.55 + 0.6 * dpt;
      return;
    }

    if (scene.type === "constellation") {
      // a calm star-map: points drift slowly and are densest along the left edge
      this.flowTarget(p, c, out);
      out.x = Math.pow(p.hx, 1.9) * c.W * 0.44 + Math.sin(c.t * p.f1 * 0.7 + p.ph1) * p.amp * 0.9;
      const k = clamp(1 - out.x / (c.W * 0.5), 0, 1);
      out.a = (p.kind ? 0.3 : 0.16) + k * (p.kind ? 0.55 : 0.42);
      out.s = 0.8 + k * 0.4;
      return;
    }

    if (scene.type === "galaxy") {
      const gx = c.galaxy;
      let on = false;
      let r = 0;
      let ph = 0;
      let core = false;
      if (p.kind) {
        if (p.slot < this.nodeGalaxyCount) {
          on = true;
          const t = (((p.slot >> 1) + 0.5) / Math.ceil(this.nodeGalaxyCount / 2));
          r = gx.R * (0.08 + 0.92 * t);
          ph = (p.slot & 1) * Math.PI + 4.2 * t;
        }
      } else if (p.hx < 0.18) {
        // bright core
        on = true;
        core = true;
        const u = p.hx / 0.18;
        r = gx.R * 0.2 * Math.pow(u, 0.6);
        ph = p.ph1;
      } else if (p.fr < GALAXY.dust) {
        on = true;
        const t = p.fr / GALAXY.dust;
        r = gx.R * (0.08 + 0.92 * t) * (1 + p.curve * 0.2);
        ph = (p.hy < 0.5 ? 0 : Math.PI) + 4.2 * t + p.jx * 0.05;
      }
      if (on) {
        const rot = ph + c.t * 0.03;
        const ex = Math.cos(rot) * r;
        const ey = Math.sin(rot) * r * gx.squash;
        const ct = Math.cos(gx.tilt);
        const st = Math.sin(gx.tilt);
        out.x = gx.cx + ex * ct - ey * st + (core ? 0 : p.jx * 3);
        out.y = gx.cy + ex * st + ey * ct + (core ? 0 : p.jy * 3);
        const k = clamp(r / gx.R, 0, 1);
        out.a = core ? 0.5 + (1 - k) * 0.45 : (p.kind ? 0.3 : 0.14) + (1 - k) * (p.kind ? 0.65 : 0.5);
        out.s = core ? 0.9 + (1 - k) * 0.6 : 0.55 + (1 - k) * 0.8;
        return;
      }
      this.flowTarget(p, c, out);
      out.a *= 0.25;
      return;
    }

    if (scene.type === "vortex") {
      const v = c.vortex;
      let on = false;
      let t = 0;
      let arm = 0;
      if (p.kind) {
        if (p.slot < this.nodeVortexCount) {
          on = true;
          arm = p.slot % 3;
          t = (((p.slot / 3) | 0) + 0.5) / Math.ceil(this.nodeVortexCount / 3);
        }
      } else if (p.fr < VORTEX.dust) {
        on = true;
        t = p.fr / VORTEX.dust;
        arm = Math.floor(p.hy * 3);
      }
      if (on) {
        // logarithmic spiral: the arms curl inward and shrink away from the viewer
        const r = v.R * Math.exp(-2.1 * t) * (1 + (p.kind ? 0 : p.curve * 0.05));
        const ph = (arm * TAU) / 3 + t * TAU * 0.9 - c.orbitPhase * 0.8 - c.t * 0.05;
        out.x = v.cx + Math.cos(ph) * r + (p.kind ? 0 : p.jx);
        out.y = v.cy + Math.sin(ph) * r + (p.kind ? 0 : p.jy);
        out.a = (p.kind ? 0.25 : 0.12) + (1 - t) * (p.kind ? 0.7 : 0.5);
        out.s = 0.5 + (1 - t) * 0.75;
        return;
      }
      this.flowTarget(p, c, out);
      out.a *= 0.3;
      return;
    }

    if (scene.type === "orbit" || scene.type === "halo") {
      const o = scene.type === "halo" ? c.halo : c.orbit;
      let onRing = false;
      let u = 0;
      if (p.kind) {
        if (p.slot < this.nodeOrbitCount) {
          onRing = true;
          u = (p.slot + 0.5) / this.nodeOrbitCount;
        }
      } else if (p.fr < ORBIT.dust) {
        onRing = true;
        u = p.fr / ORBIT.dust;
      }
      if (onRing) {
        const ph = u * TAU + c.orbitPhase + c.t * 0.06;
        const sn = Math.sin(ph);
        const depth = (sn + 1) / 2;
        const th = p.kind ? 0 : p.curve * 0.07;
        const ex = Math.cos(ph) * o.rx * (1 + th);
        const ey = sn * o.ry * (1 + th);
        const tl = o.tilt || 0;
        const ct = Math.cos(tl);
        const st = Math.sin(tl);
        out.x = o.cx + ex * ct - ey * st;
        out.y = o.cy + ex * st + ey * ct + (p.kind ? 0 : p.jy * 1.6);
        out.a = (p.kind ? 0.35 : 0.2) + depth * (p.kind ? 0.6 : 0.5);
        out.s = 0.7 + depth * 0.6;
        return;
      }
      this.flowTarget(p, c, out);
      out.a *= 0.3;
      return;
    }

    if (scene.type === "helix" || scene.type === "thread") {
      const isThread = scene.type === "thread";
      const h = isThread ? c.thread : c.helix;
      const nCount = isThread ? this.nodeThreadCount : this.nodeHelixCount;
      const dShare = isThread ? THREAD.dust : HELIX.dust;
      const strands = isThread ? 3 : 2; // the gallery thread is a triple helix
      let onHelix = false;
      let u = 0;
      let strand = 0;
      let spread = 0;
      if (p.kind) {
        if (p.slot < nCount) {
          onHelix = true;
          u = (Math.floor(p.slot / strands) + 0.5) / Math.ceil(nCount / strands);
          strand = p.slot % strands;
        }
      } else if (p.fr < dShare) {
        onHelix = true;
        u = p.fr / dShare;
        strand = Math.floor(p.hy * strands);
        spread = p.curve * (isThread ? 0.55 : 0.4);
      }
      if (onHelix && isThread) {
        // gallery thread: three loose strands that sway and weave, never a rigid spiral
        const yn = u;
        const t = c.t;
        const sp = strand * (TAU / 3);
        const ph =
          yn * h.turns * TAU * 0.75 +
          t * 0.5 +
          sp +
          0.95 * Math.sin(yn * 3.3 + t * 0.23 + strand * 1.9) +
          h.scrollPhase +
          c.orbitPhase * 1.5;
        const breathe = 1 + 0.5 * Math.sin(yn * 5.1 + t * 0.19 + strand * 2.3);
        const drift =
          h.R * 0.5 * Math.sin(yn * 8.7 + t * 0.37 + strand * 1.4) +
          h.R * 0.25 * Math.sin(yn * 15 - t * 0.29 + strand * 3.1);
        const depth = (Math.sin(ph) + 1) / 2;
        out.x = h.cx + Math.cos(ph) * h.R * breathe * (1 + spread) + drift + (p.kind ? 0 : p.jx);
        out.y =
          lerp(-0.04 * c.H, 1.04 * c.H, yn) +
          Math.sin(yn * 11 + t * 0.4 + strand) * 7 +
          (p.kind ? 0 : p.jy);
        out.a = (p.kind ? 0.4 : 0.22) + depth * (p.kind ? 0.6 : 0.55);
        out.s = 0.75 + depth * 0.55;
        return;
      }
      if (onHelix) {
        const ph = u * h.turns * TAU + c.t * 0.7 + strand * (TAU / strands) + h.scrollPhase + (isThread ? c.orbitPhase * 1.5 : 0);
        const depth = (Math.sin(ph) + 1) / 2;
        out.x = h.cx + Math.cos(ph) * h.R * (1 + spread) + (p.kind ? 0 : p.jx);
        out.y = lerp(-0.04 * c.H, 1.04 * c.H, u) + (p.kind ? 0 : p.jy);
        out.a = (p.kind ? 0.4 : 0.22) + depth * (p.kind ? 0.6 : 0.55);
        out.s = 0.75 + depth * 0.55;
        return;
      }
      // everyone else: a soft cloud hugging the left side of the page
      this.flowTarget(p, c, out);
      if (!isThread) out.x = Math.pow(p.hx, 2.2) * c.W * 0.42 + Math.sin(c.t * p.f1 + p.ph1) * p.amp * 0.6;
      out.a *= 0.35;
      return;
    }

    if (scene.type === "frame" && c.frame) {
      const inFrame = p.kind ? p.slot < this.nodeFrameCount : p.fr < FRAME_SHARE.dust;
      if (inFrame) {
        const u = p.kind
          ? (p.slot + 0.5) / this.nodeFrameCount
          : p.fr / FRAME_SHARE.dust;
        perimeterPoint(c.frame, u + c.t * FRAME_SPEED, out);
        if (!p.kind) { out.x += p.jx; out.y += p.jy; }
        out.a = p.kind ? 0.95 : 0.6;
        out.s = 1;
        return;
      }
      this.flowTarget(p, c, out);
      out.a *= 0.22;
      return;
    }

    this.flowTarget(p, c, out);
  }

  linkDistance(scene, c) {
    if (scene.type === "globe") return (scene.anchor === "end" ? c.globeEnd : c.globe).R * 0.36;
    if (scene.type === "thread") return Math.max(36, c.thread.spacing * 2.1);
    if (scene.type === "galaxy") return Math.max(38, c.galaxy.R * 0.075);
    if (scene.type === "constellation") return clamp(c.W * 0.09, 90, 130);
    if (scene.type === "bloom") return 0; // no network lines: just points of light
    if (scene.type === "helix") return Math.max(36, c.helix.spacing * 2.1);
    if (scene.type === "vortex") return Math.max(50, c.vortex.R * 0.24);
    if (scene.type === "orbit" || scene.type === "halo") {
      const o = scene.type === "halo" ? c.halo : c.orbit;
      const perim = TAU * Math.sqrt((o.rx * o.rx + o.ry * o.ry) / 2);
      return Math.max(50, (perim / this.nodeOrbitCount) * 1.7);
    }
    if (scene.type === "frame" && c.frame) return c.frame.spacing * 1.4;
    return clamp(c.W * 0.11, 100, 170);
  }

  /* --------------------------------------------------------------- frame */

  frame = (now) => {
    if (!this.canvas) return;
    this.raf = requestAnimationFrame(this.frame);

    const dt = clamp((now - (this.lastTime || now)) / 1000, 0.001, 0.05);
    this.lastTime = now;
    const reduced = this.reduced;
    if (reduced && !this.dirty) return;
    this.dirty = false;

    const { W, H, ctx } = this;
    if (!ctx) return;

    if (!reduced) this.t += dt;
    if (this.intro < 1) this.intro = Math.min(1, this.intro + dt / 2.6);

    // scroll velocity (for a small parallax nudge)
    const sy = window.scrollY;
    const rawVel = reduced ? 0 : (sy - this.lastY) / dt;
    this.lastY = sy;
    this.vel += (rawVel - this.vel) * (1 - Math.exp(-dt * 6));

    // shared per-frame values
    const c = this.c;
    c.W = W; c.H = H; c.t = this.t; c.vel = this.vel;
    const ang = 0.6 + this.t * 0.16;
    c.cosA = Math.cos(ang); c.sinA = Math.sin(ang);
    c.cosT = Math.cos(0.32); c.sinT = Math.sin(0.32);
    this.orbitPhase += (this.orbitTarget - this.orbitPhase) * (reduced ? 1 : 1 - Math.exp(-dt * 3.2));
    c.orbitPhase = this.orbitPhase;
    this.measure(c);

    // ---- which scenes are we between?
    let A, B, b;
    if (this.auto) {
      const els = document.querySelectorAll("[data-particle-scene]");
      const entries = [];
      let sTarget = 0;
      els.forEach((el, i) => {
        const sc = SCENES[el.dataset.particleScene] || SCENES[DEFAULT_SCENE];
        const o = parseFloat(el.dataset.particleOpacity);
        entries.push({ scene: sc, opacity: Number.isNaN(o) ? sc.opacity : o });
        if (i > 0) {
          const top = el.getBoundingClientRect().top;
          sTarget += smooth(clamp((H * SCROLL.start - top) / (H * SCROLL.span)));
        }
      });
      if (!entries.length) {
        const sc = SCENES[DEFAULT_SCENE];
        entries.push({ scene: sc, opacity: sc.opacity });
      }
      if (this.s === null || reduced) this.s = sTarget;
      else this.s += (sTarget - this.s) * (1 - Math.exp(-dt * 5));
      const last = entries.length - 1;
      const idx = Math.min(last, Math.floor(this.s + 1e-6));
      A = entries[idx];
      B = entries[Math.min(last, idx + 1)];
      b = idx >= last ? 0 : clamp(this.s - idx);
    } else {
      const m = this.manual;
      m.b = reduced ? 1 : Math.min(1, m.b + dt / m.dur);
      A = m.from; B = m.to; b = m.b;
    }
    this.state = { A, B, b };

    // ---- global opacity
    const k = 1 - Math.exp(-dt * 3 / this.opDur);
    this.userOp = reduced ? this.opTarget : this.userOp + (this.opTarget - this.userOp) * k;
    const fade = smooth(clamp(this.intro * 2.2));
    const bs = smooth(b);
    const gop = lerp(A.opacity, B.opacity, bs) * this.userOp * fade;
    // each globe-type scene draws its own orb, weighted by how far the morph has gone
    const geom = (sc) => (sc.anchor === "end" ? c.globeEnd : c.globe);
    const orbs = A.scene === B.scene
      ? [[geom(A.scene), A.scene.orb]]
      : [[geom(A.scene), A.scene.orb * (1 - bs)], [geom(B.scene), B.scene.orb * bs]];
    const L = lerp(this.linkDistance(A.scene, c), this.linkDistance(B.scene, c), bs);

    // ---- move particles
    const rate = lerp(2.2, 11, smooth(this.intro));
    const spring = reduced ? 1 : 1 - Math.exp(-dt * rate);
    const tA = this.tA;
    const tB = this.tB;
    const same = A.scene === B.scene;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      this.target(A.scene, p, c, tA);
      let x = tA.x, y = tA.y, a = tA.a, s = tA.s, cv = tA.cv;

      if (!same && b > 0.0001) {
        this.target(B.scene, p, c, tB);
        const bp = smooth(clamp(b * (1 + STAGGER) - p.delay * STAGGER));
        const dx = tB.x - tA.x;
        const dy = tB.y - tA.y;
        const dist = Math.hypot(dx, dy) || 1;
        const off = Math.sin(Math.PI * bp) * p.curve * dist * 0.16;
        x = lerp(tA.x, tB.x, bp) - (dy / dist) * off;
        y = lerp(tA.y, tB.y, bp) + (dx / dist) * off;
        a = lerp(tA.a, tB.a, bp);
        s = lerp(tA.s, tB.s, bp);
        cv = lerp(tA.cv, tB.cv, bp);
      }

      p.x += (x - p.x) * spring;
      p.y += (y - p.y) * spring;
      p.a += (a - p.a) * spring;
      p.s += (s - p.s) * spring;
      if (p.extra) p.cv += (cv - p.cv) * spring;
    }

    const glow = lerp(A.scene.glow || 0, B.scene.glow || 0, bs);
    const bloom = lerp(A.scene.bloom || 0, B.scene.bloom || 0, bs);
    this.draw(c, gop, orbs, L, glow, bloom);
  };

  /* ---------------------------------------------------------------- draw */

  draw(c, gop, orbs, L, glow = 0, bloom = 0) {
    const { ctx, W, H, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (gop < 0.004) return;

    const dark = document.documentElement.dataset.theme === "dark";
    const pal = dark ? PALETTES.dark : PALETTES.light;
    const sprites = dark ? this.sprites.dark : this.sprites.light;

    // globe body + atmosphere
    for (const [g, w] of orbs) {
      const ow = w * gop;
      if (ow <= 0.01) continue;
      const body = ctx.createRadialGradient(g.cx - g.R * 0.3, g.cy - g.R * 0.35, g.R * 0.05, g.cx, g.cy, g.R);
      body.addColorStop(0, `rgba(${pal.mist},${0.42 * ow * pal.bodyA})`);
      body.addColorStop(0.7, `rgba(${pal.mist},${0.16 * ow * pal.bodyA})`);
      body.addColorStop(1, `rgba(${pal.mist},${0.1 * ow * pal.bodyA})`);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, g.R, 0, TAU);
      ctx.fill();

      // soft ground shadow so the globe feels anchored to the page
      ctx.save();
      ctx.translate(g.cx, g.cy + g.R * 1.04);
      ctx.scale(1, 0.13);
      const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, g.R * 0.95);
      sg.addColorStop(0, `rgba(${pal.shadow},${pal.shadowA * ow})`);
      sg.addColorStop(1, `rgba(${pal.shadow},0)`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, g.R * 0.95, 0, TAU);
      ctx.fill();
      ctx.restore();

      // soft peach halo just outside the rim (transparent inside the globe)
      const atm = ctx.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, g.R * 1.28);
      atm.addColorStop(0, `rgba(${pal.halo},0)`);
      atm.addColorStop(0.72, `rgba(${pal.halo},0)`);
      atm.addColorStop(0.78, `rgba(${pal.halo},${0.16 * ow * pal.bodyA})`);
      atm.addColorStop(1, `rgba(${pal.halo},0)`);
      ctx.fillStyle = atm;
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, g.R * 1.28, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = `rgba(${pal.line},${0.28 * ow})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, g.R, 0, TAU);
      ctx.stroke();
    }

    // soft glow behind the About orb
    if (bloom * gop > 0.01) {
      const b = c.bloom;
      const bw = bloom * gop;
      const halo = ctx.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, b.R * 1.15);
      halo.addColorStop(0, `rgba(${pal.line},${0.1 * bw})`);
      halo.addColorStop(0.6, `rgba(${pal.halo},${0.05 * bw})`);
      halo.addColorStop(1, `rgba(${pal.halo},0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, b.R * 1.15, 0, TAU);
      ctx.fill();
    }

    // soft milky-way haze behind the galaxy
    if (glow * gop > 0.01) {
      const gx = c.galaxy;
      const gw = glow * gop;
      ctx.save();
      ctx.translate(gx.cx, gx.cy);
      ctx.rotate(gx.tilt);
      ctx.scale(1, gx.squash);
      const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, gx.R * 0.95);
      haze.addColorStop(0, `rgba(${pal.halo},${0.34 * gw})`);
      haze.addColorStop(0.25, `rgba(${pal.halo},${0.14 * gw})`);
      haze.addColorStop(0.6, `rgba(${pal.mist},${0.1 * gw})`);
      haze.addColorStop(1, `rgba(${pal.mist},0)`);
      ctx.fillStyle = haze;
      ctx.beginPath();
      ctx.arc(0, 0, gx.R * 0.95, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // network lines between nodes
    const segs = this.segs;
    for (let i = 0; i < LINE_BUCKETS; i++) segs[i].length = 0;
    const nodes = this.nodes;
    const L2 = L * L;
    for (let i = 0; i < nodes.length; i++) {
      const n1 = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const n2 = nodes[j];
        const dx = n1.x - n2.x;
        if (dx > L || dx < -L) continue;
        const dy = n1.y - n2.y;
        if (dy > L || dy < -L) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= L2) continue;
        const q = (1 - d2 / L2) * Math.min(n1.a, n2.a);
        if (q < 0.04) continue;
        segs[Math.min(LINE_BUCKETS - 1, (q * LINE_BUCKETS) | 0)].push(n1.x, n1.y, n2.x, n2.y);
      }
    }
    ctx.lineWidth = 1;
    for (let b = 0; b < LINE_BUCKETS; b++) {
      const s = segs[b];
      if (!s.length) continue;
      ctx.strokeStyle = `rgba(${pal.line},${((b + 0.5) / LINE_BUCKETS) * 0.7 * gop})`;
      ctx.beginPath();
      for (let k = 0; k < s.length; k += 4) {
        ctx.moveTo(s[k], s[k + 1]);
        ctx.lineTo(s[k + 2], s[k + 3]);
      }
      ctx.stroke();
    }

    // dust, then nodes
    const dustPx = this.mobile ? 5 : 6;
    const nodePx = this.mobile ? 20 : 26;
    const ps = this.particles;
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";

    // the tiny points of light (the About orb is built from these)
    {
      const ex = this.extraIdx;
      const E = ex.length;
      const ramp = this.bloomRamp[dark ? "dark" : "light"];
      const NB = ramp.length;
      const cnt = this._ecounts || (this._ecounts = new Int32Array(NB + 1));
      cnt.fill(0);
      for (let k = 0; k < E; k++) {
        const bin = Math.min(NB - 1, Math.max(0, Math.round(ps[ex[k]].cv * (NB - 1))));
        this.ebin[k] = bin;
        cnt[bin + 1]++;
      }
      for (let k = 0; k < NB; k++) cnt[k + 1] += cnt[k];
      const fillAt = this._efill || (this._efill = new Int32Array(NB));
      for (let k = 0; k < NB; k++) fillAt[k] = cnt[k];
      for (let k = 0; k < E; k++) this.eorder[fillAt[this.ebin[k]]++] = k;
      for (let k = 0; k < NB; k++) {
        if (cnt[k + 1] === cnt[k]) continue;
        ctx.fillStyle = ramp[k];
        for (let o = cnt[k]; o < cnt[k + 1]; o++) {
          const p = ps[ex[this.eorder[o]]];
          const a = p.a * gop;
          if (a < 0.012 || p.x < -4 || p.x > W + 4 || p.y < -4 || p.y > H + 4) continue;
          ctx.globalAlpha = a > 1 ? 1 : a;
          ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
        }
      }
    }

    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      if (p.extra) continue;
      if (p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) continue;
      const sz = (p.kind ? nodePx : dustPx) * p.size * p.s;
      ctx.globalAlpha = clamp(p.a * gop);
      ctx.drawImage(
        (p.kind ? sprites.node : sprites.dust)[p.tint],
        p.x - sz / 2, p.y - sz / 2, sz, sz
      );
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}

export const particleField = new ParticleEngine();

// Dev helper: type `particleField` in the browser console to inspect or drive it.
if (typeof window !== "undefined" && import.meta.env?.DEV) {
  window.particleField = particleField;
}
