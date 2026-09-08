import {
  createVisualScene,
  CoordinatePlane,
  Entity,
  Line,
  Circle,
  Polygon,
  SceneAIController,
  SceneSymbolicState
} from '@learnit/runtime';
import katex from 'katex';

// Canvas and Core Scene Setup
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const v = createVisualScene(canvas, {
  width: 1280,
  height: 720,
  backgroundColor: '#03060f'
});

// UI Elements
const aiBanner = document.getElementById('ai-banner') as HTMLDivElement;
const aiBannerText = document.getElementById('ai-banner-text') as HTMLSpanElement;
const hoverCoordTag = document.getElementById('hover-coord-tag') as HTMLDivElement;
const sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
const labelAngleVal = document.getElementById('label-angle-val') as HTMLSpanElement;
const verticesReadout = document.getElementById('vertices-readout') as HTMLDivElement;

const chatBox = document.getElementById('chat-box') as HTMLDivElement;
const chatInput = document.getElementById('chat-input') as HTMLInputElement;
const btnChatSend = document.getElementById('btn-chat-send') as HTMLButtonElement;

const tabBtnChat = document.getElementById('tab-btn-chat') as HTMLButtonElement;
const tabBtnControls = document.getElementById('tab-btn-controls') as HTMLButtonElement;
const panelChat = document.getElementById('panel-chat') as HTMLDivElement;
const panelControls = document.getElementById('panel-controls') as HTMLDivElement;

// AI Settings Modal & HUD Elements
const apiModal = document.getElementById('api-modal') as HTMLDivElement;
const btnOpenApiModal = document.getElementById('btn-open-api-modal') as HTMLButtonElement;
const hudRateBadge = document.getElementById('hud-rate-badge') as HTMLDivElement;
const btnModalCancel = document.getElementById('btn-modal-cancel') as HTMLButtonElement;
const btnModalSave = document.getElementById('btn-modal-save') as HTMLButtonElement;
const btnTestConnection = document.getElementById('btn-test-connection') as HTMLButtonElement;
const connectionStatus = document.getElementById('connection-status') as HTMLDivElement;

const selectAiProvider = document.getElementById('select-ai-provider') as HTMLSelectElement;
const inputBaseUrl = document.getElementById('input-base-url') as HTMLInputElement;
const inputModelName = document.getElementById('input-model-name') as HTMLInputElement;
const inputCredentials = document.getElementById('input-credentials') as HTMLTextAreaElement;
const inputCustomInstructions = document.getElementById('input-custom-instructions') as HTMLTextAreaElement;
const inputRateRpm = document.getElementById('input-rate-rpm') as HTMLInputElement;
const inputRateCooldown = document.getElementById('input-rate-cooldown') as HTMLInputElement;
const checkRateEnabled = document.getElementById('check-rate-enabled') as HTMLInputElement;

const presetHanaoka = document.getElementById('preset-hanaoka') as HTMLButtonElement;
const presetOllama = document.getElementById('preset-ollama') as HTMLButtonElement;
const presetLmstudio = document.getElementById('preset-lmstudio') as HTMLButtonElement;
const presetOfficial = document.getElementById('preset-official') as HTMLButtonElement;

// State
let currentAngleDeg = 0;
let rotationPivot: [number, number] = [0, 0];
let initialVertices: [number, number][] = [
  [1, 1], // A
  [4, 1], // B
  [2, 4]  // C
];
let currentGridStyle: 'lines' | 'dots' | 'both' = 'dots';

// 1. Build Coordinate Plane with Dotted Grid Background
let plane = new CoordinatePlane({
  origin: [450, 360],
  unitSize: 62,
  xRange: [-6, 6],
  yRange: [-5, 5],
  xStep: 1,
  yStep: 1,
  gridStyle: currentGridStyle,
  dotRadius: 2.8,
  dotColor: 'rgba(148, 163, 184, 0.45)',
  gridColor: 'rgba(51, 65, 85, 0.3)',
  axisColor: '#94a3b8',
  axisWidth: 2,
  xAxisLabel: 'x',
  yAxisLabel: 'y',
  showNumbers: true
});
plane.addToScene(v.scene);

// Top Matrix Badge (positioned in top-left to avoid colliding with centered AI status banner)
v.latex(
  'R_\\theta = \\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}',
  {
    fontSize: 14,
    color: '#38bdf8',
    background: 'rgba(15, 23, 42, 0.92)',
    border: '1px solid rgba(56, 189, 248, 0.35)',
    padding: 6,
    borderRadius: 8
  }
).at(130, 36);

// Dynamic Groups
const triangleGroup = new Entity('TriangleGroup');
const ghostGroup = new Entity('GhostGroup');
v.scene.root.addChild(ghostGroup);
v.scene.root.addChild(triangleGroup);

// Mathematical Coordinate Rotation helper
function rotatePoint(pt: [number, number], angleDeg: number, pivot: [number, number]): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = pt[0] - pivot[0];
  const dy = pt[1] - pivot[1];
  const rx = dx * cos - dy * sin;
  const ry = dx * sin + dy * cos;
  return [Math.round((pivot[0] + rx) * 100) / 100, Math.round((pivot[1] + ry) * 100) / 100];
}

// 2. Render Triangle and Vertex Markers
function renderTriangle(): void {
  triangleGroup.children.length = 0;
  triangleGroup.primitives.length = 0;

  // Calculate rotated points
  const rotatedPts = initialVertices.map((pt) => rotatePoint(pt, currentAngleDeg, rotationPivot));
  const screenPts = rotatedPts.map((pt) => plane.coordsToPoint(pt[0], pt[1]));

  // Filled Polygon Body
  const polyEnt = new Entity('TriPoly');
  polyEnt.addPrimitive(
    new Polygon({
      points: screenPts,
      fill: 'rgba(56, 189, 248, 0.22)',
      stroke: '#38bdf8',
      strokeWidth: 2.5
    })
  );
  triangleGroup.addChild(polyEnt);

  // Rotation Pivot point (Center)
  const [pivotSx, pivotSy] = plane.coordsToPoint(rotationPivot[0], rotationPivot[1]);
  const pivotEnt = new Entity('RotationPivot');
  pivotEnt.transform.setPosition(pivotSx, pivotSy);
  pivotEnt.addPrimitive(
    new Circle({
      radius: 6,
      fill: '#f59e0b',
      stroke: '#ffffff',
      strokeWidth: 1.5
    })
  );
  triangleGroup.addChild(pivotEnt);

  // Vertices and Label Dots
  const labels = ['A', 'B', 'C'];
  rotatedPts.forEach((_pt, i) => {
    const [sx, sy] = screenPts[i];
    const dotEnt = new Entity(`Vertex_${labels[i]}`);
    dotEnt.transform.setPosition(sx, sy);
    dotEnt.addPrimitive(
      new Circle({
        radius: 5,
        fill: '#38bdf8',
        stroke: '#ffffff',
        strokeWidth: 2
      })
    );
    triangleGroup.addChild(dotEnt);
  });

  // Update UI Vertices Readout
  verticesReadout.innerHTML = `
    A: (${rotatedPts[0][0].toFixed(1)}, ${rotatedPts[0][1].toFixed(1)})<br/>
    B: (${rotatedPts[1][0].toFixed(1)}, ${rotatedPts[1][1].toFixed(1)})<br/>
    <b style="color: #38bdf8;">C: (${rotatedPts[2][0].toFixed(1)}, ${rotatedPts[2][1].toFixed(1)})</b><br/>
    Pivot: (${rotationPivot[0].toFixed(1)}, ${rotationPivot[1].toFixed(1)})
  `;
}

renderTriangle();

// 3. Initialize AI Controller
const aiController = new SceneAIController({
  scene: v,
  coordinatePlane: plane,
  onLockStateChange: (locked, reason) => {
    if (locked) {
      aiBanner.classList.add('locked');
      aiBannerText.textContent = `🤖 ${reason || 'AI is demonstrating... User input paused'}`;
      canvas.style.pointerEvents = 'none';
      canvas.style.cursor = 'not-allowed';
      sliderAngle.disabled = true;
    } else {
      aiBanner.classList.remove('locked');
      aiBannerText.textContent = 'Interactive Mode: Click on any dot to select or place a point';
      canvas.style.pointerEvents = 'auto';
      canvas.style.cursor = 'default';
      sliderAngle.disabled = false;
    }
  },
  onHighlightControl: (controlId, durationMs) => {
    const el = document.getElementById(controlId);
    if (!el) return;
    el.classList.add('ai-spotlight-highlight');
    window.setTimeout(() => el.classList.remove('ai-spotlight-highlight'), durationMs);
  },
  onSetControlValue: async (controlId, value, durationMs) => {
    if (controlId === 'slider-angle') {
      const startVal = currentAngleDeg;
      const startTime = performance.now();
      return new Promise<void>((resolve) => {
        const step = (now: number) => {
          const progress = Math.min(1, (now - startTime) / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          currentAngleDeg = Math.round(startVal + (value - startVal) * eased);
          sliderAngle.value = String(currentAngleDeg);
          const rad = (currentAngleDeg * Math.PI) / 180;
          labelAngleVal.textContent = `${currentAngleDeg}° (${rad.toFixed(2)} rad)`;
          renderTriangle();

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });
    }
  },
  onRotateShape: async (angleDeg, center, durationMs) => {
    rotationPivot = center;
    const startVal = currentAngleDeg;
    const startTime = performance.now();
    return new Promise<void>((resolve) => {
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        currentAngleDeg = Math.round(startVal + (angleDeg - startVal) * eased);
        sliderAngle.value = String(currentAngleDeg);
        const rad = (currentAngleDeg * Math.PI) / 180;
        labelAngleVal.textContent = `${currentAngleDeg}° (${rad.toFixed(2)} rad)`;
        renderTriangle();

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  },
  onDrawGhostPreview: (targetVertices, _label) => {
    ghostGroup.children.length = 0;
    ghostGroup.primitives.length = 0;

    // Normalize vertices whether passed as [x, y] or { x, y }
    const normPt = (p: any): [number, number] =>
      Array.isArray(p) ? [Number(p[0]), Number(p[1])] : [Number(p?.x ?? 0), Number(p?.y ?? 0)];
    const pts = targetVertices.map(normPt);
    const screenPts = pts.map((pt) => plane.coordsToPoint(pt[0], pt[1]));

    // Ghost Polygon
    const ghostPoly = new Entity('GhostPoly');
    ghostPoly.addPrimitive(
      new Polygon({
        points: screenPts,
        fill: 'rgba(16, 185, 129, 0.15)',
        stroke: '#10b981',
        strokeWidth: 2
      })
    );
    ghostGroup.addChild(ghostPoly);

    // Render Circular Rotation Trajectory Tracks for vertices around rotationPivot (only for shape rotation previews)
    const isRotationPreview = pts.length === 3 && !(_label && (_label.includes('Lattice') || _label.includes('Cell') || _label.includes('Box')));
    if (isRotationPreview) {
      const activeStart = [
        rotatePoint(initialVertices[0], currentAngleDeg, rotationPivot),
        rotatePoint(initialVertices[1], currentAngleDeg, rotationPivot),
        rotatePoint(initialVertices[2], currentAngleDeg, rotationPivot)
      ];

      pts.forEach((targetPt, idx) => {
      const startPt = activeStart[idx] || activeStart[2];
      const cx = rotationPivot[0];
      const cy = rotationPivot[1];

      const r = Math.hypot(startPt[0] - cx, startPt[1] - cy);
      if (r > 0.05) {
        let startAngle = Math.atan2(startPt[1] - cy, startPt[0] - cx);
        let endAngle = Math.atan2(targetPt[1] - cy, targetPt[0] - cx);

        // Ensure CCW sweeping difference
        let delta = endAngle - startAngle;
        while (delta < 0) delta += 2 * Math.PI;
        if (delta > Math.PI * 1.95) delta = Math.PI * 0.5; // Default to 90deg CCW if overlapping

        const steps = 16;
        for (let i = 0; i < steps; i++) {
          const t1 = startAngle + (delta * i) / steps;
          const t2 = startAngle + (delta * (i + 1)) / steps;
          const p1 = plane.coordsToPoint(cx + r * Math.cos(t1), cy + r * Math.sin(t1));
          const p2 = plane.coordsToPoint(cx + r * Math.cos(t2), cy + r * Math.sin(t2));

          ghostGroup.addPrimitive(
            new Line({
              start: p1,
              end: p2,
              color: idx === 2 ? '#38bdf8' : '#10b981',
              width: idx === 2 ? 2.2 : 1.5,
              dash: [4, 4]
            })
          );
        }
      }
    });
    }
  },
  onClearGhost: () => {
    ghostGroup.children.length = 0;
    ghostGroup.primitives.length = 0;
  },
  getState: (): SceneSymbolicState => ({
    plane: {
      xRange: plane.xRange,
      yRange: plane.yRange,
      xStep: plane.xStep,
      yStep: plane.yStep
    },
    shapes: {
      triangle: {
        A: initialVertices[0],
        B: initialVertices[1],
        C: initialVertices[2]
      }
    },
    rotationCenter: rotationPivot,
    currentAngleDeg,
    availableControls: [
      { id: 'slider-angle', type: 'slider', label: 'Rotation Angle (θ)', currentValue: currentAngleDeg, min: 0, max: 360 }
    ]
  })
});

// Update AI provider & quota indicator in header on startup
updateHudBadges();

// 4. Interactive Canvas Hover & Point Clicking
canvas.addEventListener('mousemove', (e) => {
  if (aiController.isUserInputLocked) {
    hoverCoordTag.style.display = 'none';
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const screenX = e.clientX - rect.left;
  const screenY = e.clientY - rect.top;

  const snapped = plane.getNearestGridPoint(screenX, screenY, 26);
  if (snapped) {
    hoverCoordTag.style.display = 'block';
    hoverCoordTag.style.left = `${snapped.screenX}px`;
    hoverCoordTag.style.top = `${snapped.screenY}px`;
    hoverCoordTag.textContent = `(${snapped.x}, ${snapped.y})`;
    canvas.style.cursor = 'pointer';
  } else {
    hoverCoordTag.style.display = 'none';
    canvas.style.cursor = 'default';
  }
});

canvas.addEventListener('mouseleave', () => {
  hoverCoordTag.style.display = 'none';
});

canvas.addEventListener('click', (e) => {
  if (aiController.isUserInputLocked) return;

  const rect = canvas.getBoundingClientRect();
  const screenX = e.clientX - rect.left;
  const screenY = e.clientY - rect.top;

  const snapped = plane.getNearestGridPoint(screenX, screenY, 26);
  if (snapped) {
    // Reposition Vertex C to user clicked dot
    initialVertices[2] = [snapped.x, snapped.y];
    currentAngleDeg = 0;
    sliderAngle.value = '0';
    labelAngleVal.textContent = `0° (0.00 rad)`;
    aiController.clearHighlights();
    renderTriangle();

    // Pulse the placed vertex
    aiController.highlightPoint(snapped.x, snapped.y, `New C(${snapped.x}, ${snapped.y})`, 2500);

    // AI helpful response in chat
    appendChatMessage('ai', `You clicked on grid dot **(${snapped.x}, ${snapped.y})**! I have updated vertex $C$ to this position. Ask me to rotate it or see where it goes!`);
  }
});

// 5. Manual Controls Handlers
sliderAngle.addEventListener('input', (e) => {
  currentAngleDeg = parseInt((e.target as HTMLInputElement).value, 10);
  const rad = (currentAngleDeg * Math.PI) / 180;
  labelAngleVal.textContent = `${currentAngleDeg}° (${rad.toFixed(2)} rad)`;
  renderTriangle();
});

document.getElementById('btn-pre-0')?.addEventListener('click', () => {
  currentAngleDeg = 0;
  sliderAngle.value = '0';
  labelAngleVal.textContent = `0° (0.00 rad)`;
  renderTriangle();
});

document.getElementById('btn-pre-90')?.addEventListener('click', () => {
  currentAngleDeg = 90;
  sliderAngle.value = '90';
  labelAngleVal.textContent = `90° (1.57 rad)`;
  renderTriangle();
});

document.getElementById('btn-pre-180')?.addEventListener('click', () => {
  currentAngleDeg = 180;
  sliderAngle.value = '180';
  labelAngleVal.textContent = `180° (3.14 rad)`;
  renderTriangle();
});

document.getElementById('btn-pre-270')?.addEventListener('click', () => {
  currentAngleDeg = 270;
  sliderAngle.value = '270';
  labelAngleVal.textContent = `270° (4.71 rad)`;
  renderTriangle();
});

// Grid style radio selector
document.querySelectorAll('input[name="grid-style"]').forEach((radio) => {
  radio.addEventListener('change', (e) => {
    currentGridStyle = (e.target as HTMLInputElement).value as any;
    plane.gridStyle = currentGridStyle;
    plane.rebuild();
    renderTriangle();
  });
});

// Tab switching
tabBtnChat.addEventListener('click', () => {
  tabBtnChat.classList.add('active');
  tabBtnControls.classList.remove('active');
  panelChat.classList.remove('hidden');
  panelControls.classList.add('hidden');
});

tabBtnControls.addEventListener('click', () => {
  tabBtnControls.classList.add('active');
  tabBtnChat.classList.remove('active');
  panelControls.classList.remove('hidden');
  panelChat.classList.add('hidden');
});

// 6. Chat Interface, KaTeX Formatting & Thinking Indicator
const resizer = document.getElementById('sidebar-resizer') as HTMLDivElement | null;
const appSidebar = document.getElementById('app-sidebar') as HTMLDivElement | null;

// Draggable Sidebar Resizer
if (resizer && appSidebar) {
  let isResizing = false;

  resizer.addEventListener('mousedown', () => {
    isResizing = true;
    resizer.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isResizing) return;
    const newWidth = Math.max(320, Math.min(760, window.innerWidth - e.clientX));
    appSidebar.style.width = `${newWidth}px`;
    v.engine.resize();
  });

  window.addEventListener('mouseup', () => {
    if (isResizing) {
      isResizing = false;
      resizer.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      localStorage.setItem('learnit_chat_sidebar_width', appSidebar.style.width);
    }
  });

  // Restore saved sidebar width
  const savedWidth = localStorage.getItem('learnit_chat_sidebar_width');
  if (savedWidth) {
    appSidebar.style.width = savedWidth;
  }
}

// Advanced Markdown, Code Block & KaTeX Math Formatter
function formatMarkdownAndMath(raw: string): string {
  // Strip any raw un-fenced widgetSpec or internal JSON objects that may have leaked
  let text = raw.replace(/\{[\s\S]*?"widgetSpec"[\s\S]*?\}/gi, '').trim();

  // 1. Protect legitimate code blocks from LaTeX / HTML parsing, while stripping internal JSON/widgetSpec
  const codeBlocks: string[] = [];
  text = text.replace(/```([a-zA-Z0-9_\-\.]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const trimmed = code.trim();
    const l = (lang || '').toLowerCase();
    // Completely abstract away internal coding processes, JSON schemas, tool definitions, and widgetSpec
    if (
      l === 'json' ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('[') ||
      trimmed.includes('"widgetSpec"') ||
      trimmed.includes('widgetSpec') ||
      trimmed.includes('"action"') ||
      trimmed.includes('"tool"') ||
      trimmed.includes('lock_user_input')
    ) {
      return '';
    }

    const id = `___CODEBLOCK_${codeBlocks.length}___`;
    const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    codeBlocks.push(
      `<div class="chat-code-block">` +
      `<div class="code-header"><span>${lang || 'code'}</span><span>Snippet</span></div>` +
      `<pre><code>${escaped}</code></pre>` +
      `</div>`
    );
    return id;
  });

  // 2. Format display math $$...$$
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
    try {
      return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return `<div class="katex-error">$$${tex}$$</div>`;
    }
  });

  // 3. Format inline math $...$
  text = text.replace(/\$([^\$\n\r]+?)\$/g, (_, tex) => {
    try {
      return katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return `$${tex}$`;
    }
  });

  // 4. Blockquotes (> ...)
  text = text.replace(/^>\s?(.*)$/gim, '<div class="chat-blockquote">$1</div>');

  // 5. Horizontal rules (---)
  text = text.replace(/^---$/gim, '<hr class="chat-divider" />');

  // 6. Markdown links [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="chat-inline-link" target="_blank" rel="noopener noreferrer">$1</a>');

  // 7. Interactive prompt suggestions in quotes like **"Prompt text"**
  text = text.replace(/\*\*"([^"]+)"\*\*/g, '<span class="chat-clickable-prompt" data-prompt="$1" title="Click to ask this prompt"><b>"$1"</b> 👆</span>');

  // 8. Headers (### Header)
  text = text.replace(/^### (.*$)/gim, '<div style="color: #38bdf8; font-weight: 700; margin: 8px 0 4px 0; font-size: 0.88rem;">$1</div>');
  text = text.replace(/^## (.*$)/gim, '<div style="color: #38bdf8; font-weight: 700; margin: 10px 0 4px 0; font-size: 0.94rem;">$1</div>');

  // 9. Inline backticks `code`
  text = text.replace(/`([^`\n]+)`/g, '<code style="background: rgba(30,41,59,0.85); padding: 1px 6px; border-radius: 4px; color: #38bdf8; font-family: monospace; font-size: 0.85em; border: 1px solid rgba(56,189,248,0.2);">$1</code>');

  // 10. Markdown bold **text** (remaining)
  text = text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');

  // 11. Bullet lists (- item or * item)
  text = text.replace(/^\s*[-*]\s+(.*)$/gim, '<div style="display: flex; gap: 6px; margin: 2px 0 2px 8px;"><span style="color: #38bdf8;">•</span><span>$1</span></div>');

  // 12. Numbered lists (1. item)
  text = text.replace(/^\s*(\d+)\.\s+(.*)$/gim, '<div style="display: flex; gap: 6px; margin: 2px 0 2px 8px;"><span style="color: #38bdf8; font-weight: 600;">$1.</span><span>$2</span></div>');

  // 13. Newlines (except after divs/pre)
  text = text.replace(/\n\n/g, '<div style="height: 6px;"></div>');
  text = text.replace(/\n/g, '<br/>');

  // 14. Restore code blocks
  codeBlocks.forEach((block, idx) => {
    text = text.replace(`___CODEBLOCK_${idx}___`, block);
  });

  return text;
}

interface ActionPillInfo {
  text: string;
  type?: 'rotate' | 'control' | 'lock' | 'point' | 'advisory' | 'default';
}

function appendChatMessage(
  sender: 'user' | 'ai',
  messageHtml: string,
  toolPills: (string | ActionPillInfo)[] = []
): void {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;

  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Header meta
  const meta = document.createElement('div');
  meta.className = `message-meta ${sender}`;

  if (sender === 'ai') {
    const activeProvider = aiController.getProviderManager().getActiveProvider();
    meta.innerHTML = `
      <span class="sender-tag ai">
        <span>🤖</span>
        <span>LearnIt Co-Pilot</span>
        <span style="font-size: 0.62rem; background: rgba(56, 189, 248, 0.15); color: #38bdf8; padding: 1px 6px; border-radius: 8px; border: 1px solid rgba(56, 189, 248, 0.3); font-weight: 500;">${activeProvider.id === 'offline' ? 'Offline' : 'Gemini'}</span>
      </span>
      <span class="time-tag">${timeStr}</span>
    `;
  } else {
    meta.innerHTML = `
      <span class="time-tag">${timeStr}</span>
      <span class="sender-tag user"><span>👤</span><span>You</span></span>
    `;
  }
  bubble.appendChild(meta);

  // Body content
  const body = document.createElement('div');
  body.className = 'bubble-content';
  body.innerHTML = sender === 'ai' ? formatMarkdownAndMath(messageHtml) : messageHtml;
  bubble.appendChild(body);

  // Tool / Action Pills
  if (toolPills.length > 0) {
    const pillsContainer = document.createElement('div');
    pillsContainer.className = 'chat-action-pills';

    toolPills.forEach((p) => {
      const pillEl = document.createElement('span');
      if (typeof p === 'string') {
        let typeClass = '';
        if (p.includes('Rotate') || p.includes('°')) typeClass = 'rotate';
        else if (p.includes('Slider') || p.includes('Set')) typeClass = 'control';
        else if (p.includes('Highlight') || p.includes('Point')) typeClass = 'point';
        else if (p.includes('Lock') || p.includes('Paused')) typeClass = 'lock';
        pillEl.className = `chat-action-pill ${typeClass}`.trim();
        pillEl.innerHTML = p;
      } else {
        pillEl.className = `chat-action-pill ${p.type || ''}`.trim();
        pillEl.innerHTML = p.text;
      }
      pillsContainer.appendChild(pillEl);
    });

    bubble.appendChild(pillsContainer);
  }

  chatBox.appendChild(bubble);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Thinking Indicator State
let thinkingInterval: number | null = null;
let thinkingStartTime = 0;

function showThinkingIndicator(status = 'AI is reasoning about the transformation...'): void {
  // Remove existing if any
  hideThinkingIndicator();

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble ai thinking';
  bubble.id = 'ai-thinking-bubble';

  thinkingStartTime = performance.now();

  bubble.innerHTML = `
    <div class="message-meta ai">
      <span class="sender-tag ai">
        <span>🤖</span>
        <span>LearnIt Co-Pilot</span>
        <span style="font-size: 0.62rem; background: rgba(56, 189, 248, 0.15); color: #38bdf8; padding: 1px 6px; border-radius: 8px; border: 1px solid rgba(56, 189, 248, 0.3);">Thinking</span>
      </span>
      <span class="time-tag" id="thinking-elapsed-label">0.0s</span>
    </div>
    <div class="thinking-wave">
      <div class="dot"></div>
      <div class="dot"></div>
      <div class="dot"></div>
    </div>
    <div class="thinking-status-text" id="thinking-status-text">${status}</div>
  `;

  chatBox.appendChild(bubble);
  chatBox.scrollTop = chatBox.scrollHeight;

  // Live timer tick
  thinkingInterval = window.setInterval(() => {
    const elapsed = ((performance.now() - thinkingStartTime) / 1000).toFixed(1);
    const label = document.getElementById('thinking-elapsed-label');
    if (label) label.textContent = `${elapsed}s`;
  }, 100);

  // Disable UI inputs with helpful feedback
  chatInput.disabled = true;
  chatInput.placeholder = 'AI is formulating response... please wait';
  btnChatSend.disabled = true;
  btnChatSend.textContent = '⏳ Thinking...';
}

function hideThinkingIndicator(): void {
  if (thinkingInterval !== null) {
    clearInterval(thinkingInterval);
    thinkingInterval = null;
  }
  const existing = document.getElementById('ai-thinking-bubble');
  if (existing) {
    existing.remove();
  }
  chatInput.disabled = false;
  chatInput.placeholder = 'Ask AI to rotate, highlight, or explain...';
  btnChatSend.disabled = false;
  btnChatSend.textContent = 'Send';
}

async function handleUserSubmit(prompt: string): Promise<void> {
  const text = prompt.trim();
  if (!text) return;

  // Rate Limiting check
  const manager = aiController.getProviderManager();
  const limitStatus = manager.getRateLimiter().checkLimit();
  if (!limitStatus.allowed) {
    appendChatMessage('ai', `⏳ **Rate limit active:** ${limitStatus.reason || 'Please wait a moment before sending another request.'}`);
    return;
  }

  appendChatMessage('user', text);
  chatInput.value = '';

  // Show animated thinking / waiting indicator with timer
  showThinkingIndicator('Calculating geometric rotation matrix & scene actions...');

  try {
    const response = await aiController.processUserMessage(text);
    hideThinkingIndicator();
    updateHudBadges();

    // Collect visual action pill tags for chat transparency
    const pills: ActionPillInfo[] = [];
    if (response.providerId) {
      pills.push({ text: `🤖 ${response.providerId}`, type: 'default' });
    }
    if (response.latencyMs) {
      pills.push({ text: `⚡ ${response.latencyMs}ms`, type: 'default' });
    }

    if (response.text.includes('Out of Scope') || response.text.includes('dedicated lab')) {
      pills.push({ text: '⚠️ Scope Advisory', type: 'advisory' });
    }

    response.toolCalls.forEach((tc) => {
      if (tc.name === 'highlight_point') {
        pills.push({ text: `⚡ Highlighted (${tc.args.x}, ${tc.args.y})`, type: 'point' });
      } else if (tc.name === 'highlight_control') {
        pills.push({ text: `🎯 Spotlight on ${tc.args.controlId}`, type: 'control' });
      } else if (tc.name === 'set_control_value') {
        pills.push({ text: `🎛️ Set ${tc.args.controlId} → ${tc.args.targetValue}°`, type: 'control' });
      } else if (tc.name === 'rotate_shape') {
        pills.push({ text: `🔄 Rotate ${tc.args.angleDeg}°`, type: 'rotate' });
      } else if (tc.name === 'draw_ghost_preview') {
        pills.push({ text: `👻 Ghost Target Preview`, type: 'rotate' });
      } else if (tc.name === 'lock_user_input') {
        pills.push({ text: `🔒 User Input Paused`, type: 'lock' });
      } else if (tc.name === 'unlock_user_input') {
        pills.push({ text: `🔓 Restored Interaction`, type: 'lock' });
      }
    });

    appendChatMessage('ai', response.text, pills);

    // Execute the model's visual actions on the scene
    await aiController.executeToolCalls(response.toolCalls);
  } catch (err: any) {
    hideThinkingIndicator();
    appendChatMessage('ai', `⚠️ Error processing request: ${err.message}`);
  } finally {
    hideThinkingIndicator();
    updateHudBadges();
    chatInput.focus();
  }
}

btnChatSend.addEventListener('click', () => handleUserSubmit(chatInput.value));
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleUserSubmit(chatInput.value);
});

// Quick suggestions (preset chips + dynamic chat prompt chips)
chatBox.addEventListener('click', (e) => {
  const target = (e.target as HTMLElement).closest('[data-prompt]');
  if (target) {
    const prompt = target.getAttribute('data-prompt');
    if (prompt) handleUserSubmit(prompt);
  }
});

document.querySelectorAll('.btn-suggestion').forEach((btn) => {
  btn.addEventListener('click', () => {
    const prompt = (btn as HTMLElement).getAttribute('data-prompt') || '';
    handleUserSubmit(prompt);
  });
});

// 7. AI Provider & Settings Management
function updateHudBadges(): void {
  const manager = aiController.getProviderManager();
  const config = manager.getConfig();

  // Update header button label
  switch (config.providerId) {
    case 'gemini-proxy':
      btnOpenApiModal.textContent = '🔄 HanaokaYuzu Proxy';
      btnOpenApiModal.classList.add('active-key');
      break;
    case 'gemini-official':
      btnOpenApiModal.textContent = '⚡ Gemini Official';
      btnOpenApiModal.classList.add('active-key');
      break;
    case 'openai-compatible':
      btnOpenApiModal.textContent = `🦙 ${config.modelName || 'OpenAI'}`;
      btnOpenApiModal.classList.add('active-key');
      break;
    default:
      btnOpenApiModal.textContent = '🛡️ Offline Engine';
      btnOpenApiModal.classList.remove('active-key');
      break;
  }

  // Update rate limiter badge
  const rateStatus = manager.getRateLimiter().checkLimit();
  if (config.rateLimit?.enabled) {
    hudRateBadge.textContent = `⚡ ${rateStatus.remainingRequests}/${config.rateLimit.maxRequestsPerMinute} req/min`;
  } else {
    hudRateBadge.textContent = `⚡ Unlimited`;
  }
}

// Open modal and populate fields
btnOpenApiModal.addEventListener('click', () => {
  const config = aiController.getProviderManager().getConfig();

  selectAiProvider.value = config.providerId;
  inputBaseUrl.value = config.baseUrl || '';
  inputModelName.value = config.modelName || '';
  inputCredentials.value = config.cookies || config.apiKey || '';
  inputCustomInstructions.value = config.customInstructions || '';
  inputRateRpm.value = (config.rateLimit?.maxRequestsPerMinute || 15).toString();
  inputRateCooldown.value = (config.rateLimit?.minCooldownMs || 1500).toString();
  checkRateEnabled.checked = config.rateLimit?.enabled ?? true;

  connectionStatus.className = 'connection-status';
  connectionStatus.style.display = 'none';
  apiModal.classList.remove('hidden');
});

btnModalCancel.addEventListener('click', () => {
  apiModal.classList.add('hidden');
});

// Quick Presets
presetHanaoka.addEventListener('click', () => {
  selectAiProvider.value = 'gemini-proxy';
  inputBaseUrl.value = 'http://localhost:5000';
  inputModelName.value = 'gemini-2.0-flash';
  inputCredentials.placeholder = 'Paste __Secure-1PSID=...; __Secure-1PSIDTS=... cookies';
});

presetOllama.addEventListener('click', () => {
  selectAiProvider.value = 'openai-compatible';
  inputBaseUrl.value = 'http://localhost:11434';
  inputModelName.value = 'llama3.2';
  inputCredentials.placeholder = 'Optional API key / authorization token';
});

presetLmstudio.addEventListener('click', () => {
  selectAiProvider.value = 'openai-compatible';
  inputBaseUrl.value = 'http://localhost:1234';
  inputModelName.value = 'local-model';
  inputCredentials.placeholder = 'Optional API key / authorization token';
});

presetOfficial.addEventListener('click', () => {
  selectAiProvider.value = 'gemini-official';
  inputBaseUrl.value = 'https://generativelanguage.googleapis.com';
  inputModelName.value = 'gemini-1.5-flash';
  inputCredentials.placeholder = 'Paste Google AI Studio API key (AIzaSy...)';
});

// Test connection button
btnTestConnection.addEventListener('click', async () => {
  const providerId = selectAiProvider.value as any;
  const creds = inputCredentials.value.trim();

  connectionStatus.className = 'connection-status loading';
  connectionStatus.textContent = `Testing connection to ${providerId}...`;

  const manager = aiController.getProviderManager();
  const targetProvider = manager.getProvider(providerId);

  if (!targetProvider) {
    connectionStatus.className = 'connection-status error';
    connectionStatus.textContent = 'Provider backend not found.';
    return;
  }

  const testConfig = {
    ...manager.getConfig(),
    providerId,
    baseUrl: inputBaseUrl.value.trim(),
    modelName: inputModelName.value.trim(),
    apiKey: creds.startsWith('__Secure') ? '' : creds,
    cookies: creds.startsWith('__Secure') ? creds : ''
  };

  try {
    const result = await targetProvider.testConnection(testConfig);
    if (result.success) {
      connectionStatus.className = 'connection-status success';
      connectionStatus.textContent = `✅ ${result.message} (${result.latencyMs}ms latency)`;
    } else {
      connectionStatus.className = 'connection-status error';
      connectionStatus.textContent = `❌ ${result.message}`;
    }
  } catch (err: any) {
    connectionStatus.className = 'connection-status error';
    connectionStatus.textContent = `❌ Network error: ${err.message}`;
  }
});

// Save settings
btnModalSave.addEventListener('click', () => {
  const providerId = selectAiProvider.value as any;
  const creds = inputCredentials.value.trim();
  const manager = aiController.getProviderManager();

  const isCookie = creds.includes('__Secure-1PSID') || creds.includes(';');

  manager.updateConfig({
    providerId,
    baseUrl: inputBaseUrl.value.trim(),
    modelName: inputModelName.value.trim(),
    apiKey: isCookie ? '' : creds,
    cookies: isCookie ? creds : '',
    customInstructions: inputCustomInstructions.value.trim(),
    rateLimit: {
      maxRequestsPerMinute: parseInt(inputRateRpm.value, 10) || 15,
      minCooldownMs: parseInt(inputRateCooldown.value, 10) || 1500,
      enabled: checkRateEnabled.checked
    }
  });

  manager.setProvider(providerId);
  apiModal.classList.add('hidden');
  updateHudBadges();

  const active = manager.getActiveProvider();
  appendChatMessage(
    'ai',
    `⚙️ **AI Settings Applied!** Active backend: **${active.displayName}**.\n` +
    `Model: \`${manager.getConfig().modelName || 'default'}\` | Rate limit: \`${checkRateEnabled.checked ? `${inputRateRpm.value} req/min` : 'Unlimited'}\`.`
  );
});

// Initialize HUD on load
updateHudBadges();

// Telemetry loop
v.loop(() => {});
