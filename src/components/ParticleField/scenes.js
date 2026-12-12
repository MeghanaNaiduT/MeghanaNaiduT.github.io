/* ==========================================================================
   PARTICLE FIELD – SCENES & SETTINGS
   --------------------------------------------------------------------------
   One fixed canvas sits behind the whole site. The same particles re-arrange
   themselves into different "scenes" as you scroll:

     globe   particles gather into a rotating globe (hero)
     flow    particles drift softly across the page
     helix   a slowly turning double helix plus a soft cloud on the left (About)
     orbit   a wide elliptical track under the carousel; spins when the carousel moves
     halo    a tilted ring circling the skills cards; spins when the cards change
     vortex  spiral arms swirling into the screen, mirroring the achievements carousel
     thread  a tall DNA-like double helix running through the gallery spiral
     globeEnd  the globe again, behind the contact card (needs data-particle-anchor="globe-end")
     galaxy  half a spiral galaxy glowing in from the left edge (projects grid view)
     constellation  a calm, drifting star-map gathered toward the left edge (About)
     bloom   a dense, softly morphing point-cloud orb with a few sparkles around it (About)
     frame   particles line up along the border of an element (kept, currently unused)
     quiet   same as flow, but almost invisible (use on carousel sections)
     hidden  fully faded out (they fade back in when the next scene starts)

   HOW TO USE IT IN A SECTION
   --------------------------------------------------------------------------
   Add a data attribute to the section, in page order:

     <section data-particle-scene="quiet">          // carousel – stay out of the way
     <section data-particle-scene="hidden">         // disappear completely
     <section data-particle-scene="flow" data-particle-opacity="0.3">   // custom opacity

   Special markers:
     data-particle-anchor="globe"   element the globe is centred in (hero-right)
     data-particle-frame            element whose border the particles trace
     data-particle-frame-pad="14"   optional gap (px) between element and particles

   HOW TO DRIVE IT FROM CODE (e.g. later scroll animations)
   --------------------------------------------------------------------------
     import { particleField } from "./components/ParticleField/engine";

     particleField.goTo("flow", { duration: 1.4 });   // morph to a scene (turns auto mode off)
     particleField.setOpacity(0.2, 0.8);              // multiplier 0..1, fade over 0.8s
     particleField.hide(0.8);  particleField.show(0.8);
     particleField.setAuto(true);                     // go back to scroll-driven scenes
     particleField.spin(1);                           // nudge the orbit ring one step (-1 for back)
   ========================================================================== */

// Colours per theme. The engine switches automatically when <html data-theme> changes.
export const PALETTES = {
  light: {
    teal: "#5FA39D",      // dust + nodes (a touch deeper than --primary so it reads on white)
    coral: "#FE9179",     // matches --accent
    line: "95,163,157",   // rgb of the connecting lines + globe rim
    mist: "188,221,220",  // globe body
    halo: "254,145,121",  // soft glow around the globe
    shadow: "53,95,88",   // ground shadow under the globe
    shadowA: 0.22,
    bodyA: 1,
    bloom: [[15, 168, 154], [227, 154, 45], [254, 123, 92]] // teal -> gold -> coral, top to bottom
  },
  dark: {
    teal: "#63D6C8",
    coral: "#FF9E86",
    line: "120,220,210",
    mist: "50,140,150",
    halo: "99,214,200",
    shadow: "99,214,200",
    shadowA: 0.13,
    bodyA: 0.55,
    bloom: [[99, 214, 200], [240, 177, 74], [255, 158, 134]]
  }
};

export const SCENES = {
  globe:  { type: "globe", opacity: 1,    orb: 1 },
  flow:   { type: "flow",  opacity: 0.6,  orb: 0 },
  helix:  { type: "helix", opacity: 1,    orb: 0 },
  constellation: { type: "constellation", opacity: 0.85, orb: 0 },
  bloom:  { type: "bloom", opacity: 1, orb: 0, bloom: 1 },
  orbit:  { type: "orbit", opacity: 0.7,  orb: 0 },
  halo:   { type: "halo",  opacity: 0.65, orb: 0 },
  vortex: { type: "vortex", opacity: 0.8, orb: 0 },
  thread: { type: "thread", opacity: 1,   orb: 0 },
  galaxy: { type: "galaxy", opacity: 0.9, orb: 0, glow: 1 },
  globeEnd: { type: "globe", anchor: "end", opacity: 0.95, orb: 1 },
  frame:  { type: "frame", opacity: 1,    orb: 0 },
  quiet:  { type: "flow",  opacity: 0.12, orb: 0 },
  hidden: { type: "flow",  opacity: 0,    orb: 0 }
};

export const DEFAULT_SCENE = "flow";

// Particle counts. "dust" = tiny dots, "nodes" = glowing dots joined by lines.
export const COUNTS = {
  // "extras" are the tiny points of light the About orb is built from. They drift
  // quietly as star-dust in every other section.
  desktop: { dust: 620, nodes: 96, extras: 2600 },
  mobile:  { dust: 280, nodes: 48, extras: 900 }
};

// When the NEXT section's top edge is between START and START-SPAN (as a
// fraction of viewport height) the scene morphs into that section's scene.
export const SCROLL = { start: 0.98, span: 0.8 };

// Share of particles that go to the border in the "frame" scene.
export const FRAME_SHARE = { nodes: 0.75, dust: 0.55 };

// Share of particles that form the helix strands in the "helix" scene.
export const HELIX = { nodes: 0.8, dust: 0.6 };

// Share of particles that ride the orbit ring in the "orbit" scene.
export const ORBIT = { nodes: 0.85, dust: 0.75 };

// Share of particles on the tall gallery thread (almost all of them).
export const THREAD = { nodes: 0.92, dust: 0.85 };

// Share of particles that form the galaxy arms (the rest drift faintly).
export const GALAXY = { nodes: 0.9, dust: 0.86 };

// Share of particles that ride the spiral arms in the "vortex" scene.
export const VORTEX = { nodes: 0.9, dust: 0.8 };

// Height (px) of the fixed navbar, so the globe sits below it.
export const NAV_HEIGHT = 96;
