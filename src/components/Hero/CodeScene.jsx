import { useEffect, useRef } from "react";
import "./CodeScene.css";

/* ==========================================================================
   Floating "holographic" code windows for the hero.
   Everything here is decoration, so it is hidden from screen readers.
   Edit the snippets below to show your own code.
   ========================================================================== */

const MAIN = [
    "# scalable. distributed. intelligent.",
    "class IntelligentSystem:",
    "    def __init__(self, model):",
    "        self.model = model.cuda()",
    "        self.queue = Queue(size=512)",
    "",
    "    async def predict(self, batch):",
    "        x = self.encode(batch)",
    "        with torch.no_grad():",
    "            logits = self.model(x)",
    "        return logits.argmax(-1)"
];

const JAVA = [
    "@RestController",
    "public class JobApi {",
    "  @GetMapping(\"/status\")",
    "  public Status check() {",
    "    return service.health();",
    "  }",
    "  @PostMapping(\"/train\")",
    "  public Job train(Spec s) {",
    "    return queue.submit(s);",
    "  }",
    "}"
];

const YAML = [
    "apiVersion: apps/v1",
    "kind: Deployment",
    "spec:",
    "  replicas: 3",
    "  template:",
    "    containers:",
    "      - image: ml-api:2.1",
    "        port: 8080"
];

const SOLIDITY = [
    "contract Escrow {",
    "  mapping(address => uint) held;",
    "  function release(address to) {",
    "    require(held[to] > 0);",
    "    send(to, held[to]);",
    "  }",
    "}"
];

const SHELL = [
    "FROM python:3.11",
    "COPY . /app",
    "RUN pip install -r req.txt",
    "CMD [\"uvicorn\", \"api:app\"]",
    "",
    "$ kubectl rollout status",
    "deployment \"ml-api\" successfully",
    "rolled out"
];

/* a tiny syntax highlighter: comments, strings, numbers, keywords, calls */
const KEYWORDS = new Set([
    "class", "def", "return", "async", "await", "import", "from", "with", "if", "else", "for", "in",
    "public", "private", "void", "function", "contract", "mapping", "require", "new", "const", "let",
    "self", "None", "True", "False", "FROM", "RUN", "COPY", "CMD", "kind", "spec"
]);
const TOKEN = /(#.*$|\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(@\w+)|(\b[A-Za-z_]\w*\b)/g;

function highlight(line) {
    const out = [];
    let last = 0;
    let m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(line)) !== null) {
        if (m.index > last) out.push(line.slice(last, m.index));
        const [text, comment, str, num, deco, word] = m;
        let cls = null;
        if (comment) cls = "c";
        else if (str) cls = "s";
        else if (num) cls = "n";
        else if (deco) cls = "s";
        else if (word) {
            if (KEYWORDS.has(word)) cls = "k";
            else if (line[m.index + text.length] === "(") cls = "f";
        }
        out.push(cls ? <span key={m.index} className={`t-${cls}`}>{text}</span> : text);
        last = m.index + text.length;
    }
    if (last < line.length) out.push(line.slice(last));
    return out;
}

function Panel({ file, lines, typing = false, gutter = true }) {
    return (
        <div className="cs-panel">
            <div className="cs-bar">
                <i /><i /><i />
                <span>{file}</span>
            </div>
            <div className="cs-body">
                {gutter && (
                    <div className="cs-gutter">
                        <b /><b /><b /><b /><b />
                    </div>
                )}
                <pre className="cs-code">
                    {lines.map((line, i) => (
                        <div
                            key={i}
                            className={`cs-line${typing ? " is-typed" : ""}`}
                            style={{ "--n": i }}
                        >
                            {highlight(line) || "\u00a0"}
                        </div>
                    ))}
                    {typing && <span className="cs-cursor" />}
                </pre>
            </div>
        </div>
    );
}

function Item({ cls, d = 0, dur = 7, children }) {
    return (
        <div className={`cs-item ${cls}`} style={{ "--d": d }}>
            <div className="cs-in">
                <div className="cs-float" style={{ "--dur": `${dur}s`, "--del": `${-d * 1.1}s` }}>
                    {children}
                </div>
            </div>
        </div>
    );
}

const BARS = [38, 62, 46, 80, 58, 92, 70, 54, 86];

export default function CodeScene() {
    const wrapRef = useRef(null);
    const sceneRef = useRef(null);

    // scale the 640 x 560 scene to whatever space the hero gives it
    useEffect(() => {
        const wrap = wrapRef.current;
        const scene = sceneRef.current;
        if (!wrap || !scene) return undefined;
        const fit = () => {
            const s = Math.min(wrap.clientWidth / 700, wrap.clientHeight / 610, 1.6);
            scene.style.setProperty("--s", Math.max(0.3, s).toFixed(3));
        };
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(wrap);
        return () => ro.disconnect();
    }, []);

    // gentle tilt that follows the mouse (mouse only, never on touch)
    const onMove = (e) => {
        if (e.pointerType !== "mouse") return;
        const r = wrapRef.current.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        const el = sceneRef.current;
        el.style.setProperty("--ry", `${(-8 + nx * 7).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(3 - ny * 5).toFixed(2)}deg`);
    };
    const onLeave = () => {
        const el = sceneRef.current;
        el.style.removeProperty("--ry");
        el.style.removeProperty("--rx");
    };

    return (
        <div className="cs-wrap" ref={wrapRef} onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true">
            <div className="cs-scene" ref={sceneRef}>
                {/* glowing orbit lines, like the reference */}
                {/* <div className="cs-item cs-orbit-a">
                    <svg viewBox="0 0 260 130" className="cs-orbit">
                        <defs>
                            <linearGradient id="csGrad" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0" stopColor="var(--c-teal)" />
                                <stop offset="0.55" stopColor="var(--c-gold)" />
                                <stop offset="1" stopColor="var(--c-coral)" />
                            </linearGradient>
                        </defs>
                        <ellipse cx="130" cy="65" rx="122" ry="50" fill="none" stroke="url(#csGrad)" strokeWidth="1.4" opacity="0.8" />
                        <circle cx="252" cy="65" r="4.5" fill="var(--c-gold)" />
                    </svg>
                </div> */}
                <div className="cs-item cs-hud">
                    <svg viewBox="0 0 110 110" className="cs-hud-svg">
                        <circle cx="55" cy="55" r="46" fill="none" stroke="var(--c-teal)" strokeWidth="2.4" strokeDasharray="70 30 20 40" strokeLinecap="round" />
                        <circle cx="55" cy="55" r="32" fill="none" stroke="var(--c-coral)" strokeWidth="1.6" strokeDasharray="30 18" className="cs-hud-inner" />
                        <circle cx="55" cy="55" r="6" fill="var(--c-gold)" />
                    </svg>
                </div>

                {/* code windows */}
                <Item cls="cs-left" d={1} dur={8}>
                    <Panel file="JobApi.java" lines={JAVA} />
                </Item>
                <Item cls="cs-topright" d={2} dur={7.5}>
                    <Panel file="deploy.yaml" lines={YAML} gutter={false} />
                </Item>
                <Item cls="cs-bottomleft" d={3} dur={9}>
                    <Panel file="Escrow.sol" lines={SOLIDITY} gutter={false} />
                </Item>
                <Item cls="cs-bottomright" d={4} dur={8.5}>
                    <Panel file="Dockerfile" lines={SHELL} gutter={false} />
                </Item>
                <Item cls="cs-main" d={0} dur={9}>
                    <Panel file="agent.py" lines={MAIN} typing />
                </Item>

                {/* small widgets */}
                <Item cls="cs-pill" d={5} dur={6}>
                    <div className="cs-chip cs-chip--pill"><i /> build passing</div>
                </Item>
                <Item cls="cs-progress" d={6} dur={7}>
                    <div className="cs-chip">
                        <span className="cs-chip-label">training</span>
                        <span className="cs-bar-track"><i /></span>
                    </div>
                </Item>
                <Item cls="cs-latency" d={7} dur={6.5}>
                    <div className="cs-chip cs-chip--stat"><b>12</b><span>ms</span></div>
                </Item>
                <Item cls="cs-rings" d={8} dur={7.5}>
                    <div className="cs-chip cs-chip--rings">
                        <span style={{ "--p": 62, "--rc": "var(--c-teal)" }}><em>cpu</em></span>
                        <span style={{ "--p": 84, "--rc": "var(--c-gold)" }}><em>gpu</em></span>
                        <span style={{ "--p": 41, "--rc": "var(--c-coral)" }}><em>mem</em></span>
                    </div>
                </Item>
                <Item cls="cs-chart" d={9} dur={8}>
                    <div className="cs-chip cs-chip--chart">
                        {BARS.map((h, i) => (
                            <i key={i} style={{ "--h": `${h}%`, "--i": i }} />
                        ))}
                    </div>
                </Item>
            </div>
        </div>
    );
}
