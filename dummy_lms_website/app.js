/**
 * LearnHub LMS — Inspired Interactive STEM Experience
 * Integrates LearnIt Visual Engine with Real-Time Reactive Sliders & Cosmic Obsidian Theme
 */

import defaultCourseData from './courses_data.json';
import { LearnIt } from '/packages/runtime/src/index.ts';

if (!window.LearnIt) {
  window.LearnIt = LearnIt;
}

// --- LMS State ---
let courseData = null;
let currentChapterIdx = 0;
let currentLessonIdx = 0;
let currentStepIdx = 0;

let completedSteps = new Set();
let passedCheckpoints = new Set();
let studentXP = 0;
let telemetryEventsCount = 0;

let activeVisualInstance = null;
let activeVisualSceneUrl = null;
let activeCourseInstance = null;

let selectedOptionId = null;
let selectedOptionLabel = null;
let isCurrentStepChecked = false;

const STORAGE_KEY = 'learnhub_inspired_progress_v4';

// --- DOM Selectors ---
const els = {
  // Topbar
  btnToggleSidebar: document.getElementById('btn-toggle-sidebar'),
  navLessonBadge: document.getElementById('nav-lesson-badge'),
  lessonSegmentsTrack: document.getElementById('lesson-segments-track'),
  studentXp: document.getElementById('student-xp'),
  btnToggleInspector: document.getElementById('btn-toggle-inspector'),

  // Topics Drawer
  lmsSidebar: document.getElementById('lms-sidebar'),
  sidebarBackdrop: document.getElementById('sidebar-backdrop'),
  btnCloseDrawer: document.getElementById('btn-close-drawer'),
  sidebarCourseTitle: document.getElementById('sidebar-course-title'),
  sidebarInstructor: document.getElementById('sidebar-instructor'),
  curriculumTree: document.getElementById('curriculum-tree'),

  // Card Stage
  brilliantCardStage: document.getElementById('brilliant-card-stage'),
  stepTypeLabel: document.getElementById('step-type-label'),
  stepCounterBadge: document.getElementById('step-counter-badge'),
  stepTitle: document.getElementById('step-title'),
  stepNarrative: document.getElementById('step-narrative'),

  // Visual Stage & Direct X-Axis Teardrop Pointer
  visualMountStage: document.getElementById('visual-mount-stage'),
  axisSliderContainer: document.getElementById('axis-slider-container'),
  axisRangeInput: document.getElementById('axis-range-input'),
  axisTeardropPointer: document.getElementById('axis-teardrop-pointer'),
  visualSlidersContainer: document.getElementById('visual-sliders-container'),
  stepChipsContainer: document.getElementById('step-chips-container'),
  chipsList: document.getElementById('chips-list'),

  // Challenge / Checkpoint
  cardChallengeSection: document.getElementById('card-challenge-section'),
  checkpointPrompt: document.getElementById('checkpoint-prompt'),
  answerSlotContainer: document.getElementById('answer-slot-container'),
  answerSlotBox: document.getElementById('answer-slot-box'),
  answerSlotValue: document.getElementById('answer-slot-value'),
  answerSlotUnit: document.getElementById('answer-slot-unit'),
  checkpointOptions: document.getElementById('checkpoint-options'),
  stepGuidance: document.getElementById('step-guidance'),

  // Explanation & Footer Actions
  whyExplanationPanel: document.getElementById('why-explanation-panel'),
  whyExplanationText: document.getElementById('why-explanation-text'),
  btnActionExploreContinue: document.getElementById('btn-action-explore-continue'),
  btnActionCheck: document.getElementById('btn-action-check'),
  checkedActionsGroup: document.getElementById('checked-actions-group'),
  btnActionWhy: document.getElementById('btn-action-why'),
  btnActionContinueChecked: document.getElementById('btn-action-continue-checked'),

  // Inspector Drawer
  inspectorDrawer: document.getElementById('inspector-drawer'),
  inspectorBackdrop: document.getElementById('inspector-backdrop'),
  btnCloseInspector: document.getElementById('btn-close-inspector'),
  telemetryFeed: document.getElementById('telemetry-feed'),
  statProgressVal: document.getElementById('stat-progress-val'),
  statXpVal: document.getElementById('stat-xp-val'),
  statQuizVal: document.getElementById('stat-quiz-val'),
  statEventsVal: document.getElementById('stat-events-val'),
  btnResetProgress: document.getElementById('btn-reset-progress')
};

// --- Telemetry Logging Helper ---
function logTelemetry(type, msg, meta = null) {
  telemetryEventsCount++;
  if (els.statEventsVal) els.statEventsVal.textContent = telemetryEventsCount;

  const timeStr = new Date().toLocaleTimeString();
  const entry = document.createElement('div');
  entry.className = 'telemetry-entry';

  let badgeClass = 'badge-slide';
  if (type === 'ENGINE') badgeClass = 'badge-engine';
  else if (type === 'CHECKPOINT') badgeClass = 'badge-checkpoint';

  let metaHtml = '';
  if (meta) {
    metaHtml = `<div style="font-size: 0.65rem; color: #64748b; margin-top: 2px;">${escapeHtml(JSON.stringify(meta))}</div>`;
  }

  entry.innerHTML = `
    <div class="entry-header">
      <span class="entry-badge ${badgeClass}">[${type}]</span>
      <span class="entry-time">${timeStr}</span>
    </div>
    <div class="entry-msg">${escapeHtml(msg)}</div>
    ${metaHtml}
  `;

  if (els.telemetryFeed) {
    els.telemetryFeed.appendChild(entry);
    els.telemetryFeed.scrollTop = els.telemetryFeed.scrollHeight;
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// --- KaTeX Formula Parser Helper ---
function renderMath(text) {
  if (!text) return '';
  if (window.katex) {
    let processed = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, eq) => {
      try {
        return `<div class="katex-display-eq">${window.katex.renderToString(eq.trim(), { displayMode: true, throwOnError: false })}</div>`;
      } catch (e) {
        return `$$${eq}$$`;
      }
    });
    processed = processed.replace(/\$([^\$\n]+?)\$/g, (_, eq) => {
      try {
        return window.katex.renderToString(eq.trim(), { displayMode: false, throwOnError: false });
      } catch (e) {
        return `$${eq}$`;
      }
    });
    return processed.replace(/\n\n/g, '<p></p>').replace(/\n/g, '<br/>');
  }
  return text.replace(/\n\n/g, '<p></p>').replace(/\n/g, '<br/>');
}

// --- Persistence ---
function saveProgress() {
  try {
    const state = {
      currentChapterIdx,
      currentLessonIdx,
      currentStepIdx,
      completedSteps: Array.from(completedSteps),
      passedCheckpoints: Array.from(passedCheckpoints),
      studentXP
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('[LMS] LocalStorage save failed:', e);
  }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const state = JSON.parse(raw);
    if (state.completedSteps) completedSteps = new Set(state.completedSteps);
    if (state.passedCheckpoints) passedCheckpoints = new Set(state.passedCheckpoints);
    if (typeof state.studentXP === 'number') studentXP = state.studentXP;

    const urlParams = new URLSearchParams(window.location.search);
    if (!urlParams.has('c') && typeof state.currentChapterIdx === 'number') {
      currentChapterIdx = state.currentChapterIdx;
      currentLessonIdx = state.currentLessonIdx || 0;
      currentStepIdx = state.currentStepIdx || 0;
    }
  } catch (e) {
    console.warn('[LMS] LocalStorage load failed:', e);
  }
}

function updateProgressUI() {
  if (els.studentXp) {
    els.studentXp.textContent = `${studentXP} XP`;
  }
  if (els.statXpVal) {
    els.statXpVal.textContent = studentXP;
  }
  if (els.statQuizVal) {
    els.statQuizVal.textContent = `${passedCheckpoints.size}/8`;
  }

  let totalSteps = 0;
  if (courseData && courseData.chapters) {
    courseData.chapters.forEach(ch => {
      ch.lessons.forEach(l => {
        totalSteps += (l.steps || []).length;
      });
    });
  }
  const pct = totalSteps > 0 ? Math.round((completedSteps.size / totalSteps) * 100) : 0;
  if (els.statProgressVal) {
    els.statProgressVal.textContent = `${pct}%`;
  }
}

function triggerXpAnimation(amount) {
  if (!els.studentXp) return;
  els.studentXp.classList.add('xp-pulse');
  setTimeout(() => els.studentXp.classList.remove('xp-pulse'), 500);
}

// --- Topic Drawer Rendering ---
function renderCurriculumTree() {
  if (!els.curriculumTree || !courseData) return;
  els.curriculumTree.innerHTML = '';

  courseData.chapters.forEach((chapter, chIdx) => {
    const group = document.createElement('div');
    group.className = 'chapter-group';

    const header = document.createElement('div');
    header.className = 'chapter-header';
    header.innerHTML = `<span>${escapeHtml(chapter.title)}</span>`;
    group.appendChild(header);

    const list = document.createElement('div');
    list.className = 'lessons-list';

    chapter.lessons.forEach((lesson, lIdx) => {
      const item = document.createElement('div');
      item.className = 'lesson-item';
      if (chIdx === currentChapterIdx && lIdx === currentLessonIdx) {
        item.classList.add('active');
      }

      const allStepsDone = (lesson.steps || []).every(s => completedSteps.has(s.id));
      if (allStepsDone && (lesson.steps || []).length > 0) {
        item.classList.add('completed');
      }

      item.innerHTML = `
        <span class="lesson-name">${escapeHtml(lesson.title)}</span>
        <span class="lesson-status-icon">${allStepsDone ? '✓' : ''}</span>
      `;

      item.addEventListener('click', () => {
        closeTopicsDrawer();
        goToLesson(chIdx, lIdx, 0);
      });

      list.appendChild(item);
    });

    group.appendChild(list);
    els.curriculumTree.appendChild(group);
  });
}

function openTopicsDrawer() {
  if (els.lmsSidebar) els.lmsSidebar.classList.remove('collapsed');
  if (els.sidebarBackdrop) els.sidebarBackdrop.classList.add('active');
}

function closeTopicsDrawer() {
  if (els.lmsSidebar) els.lmsSidebar.classList.add('collapsed');
  if (els.sidebarBackdrop) els.sidebarBackdrop.classList.remove('active');
}

// --- Real-Time Reactive Scrubber & Physics Simulation Binding ---
function updateRateOfChangeSimulation(tVal) {
  if (!activeVisualInstance || !activeVisualInstance.parsedScene) return;

  const entityMap = activeVisualInstance.parsedScene.entityMap;
  const dataPoint = entityMap.get('data_point');
  const projLines = entityMap.get('projection_lines');
  const graphLine = entityMap.get('graph_line');
  const bottleWater = entityMap.get('bottle_water');

  // Origin is at (240, 310). Range t: [0, 10] maps to x in [240, 540]
  const x = 240 + (tVal / 10) * 300;

  // Rate of change: Step 3 slope is 40 ml/s; Step 1 & 2 slope is 50 ml/s
  const isStep3 = currentStepIdx === 2;
  const slope = isStep3 ? 40 : 50;

  // Ensure graph_line matches current step function slope
  if (graphLine && graphLine.primitives && graphLine.primitives[0]) {
    const linePrim = graphLine.primitives[0];
    const endX = isStep3 ? 570 : 540;
    const endY = isStep3 ? 81.2 : 50;
    if (linePrim.end && typeof linePrim.end.set === 'function') {
      linePrim.end.set(endX, endY);
    } else {
      linePrim.end = { x: endX, y: endY };
    }
  }

  const v = Math.min(500, Math.max(0, slope * tVal));

  // y is in [310, 50] (height 260px for 500ml)
  const y = 310 - (v / 500) * 260;

  // 1. Move data point on canvas
  if (dataPoint) {
    dataPoint.transform.setPosition(x, y);
  }

  // 2. Update projection dashed lines
  if (projLines && projLines.primitives && projLines.primitives.length >= 2) {
    const vLine = projLines.primitives[0];
    const hLine = projLines.primitives[1];
    if (vLine.start && typeof vLine.start.set === 'function') {
      vLine.start.set(x, y);
      vLine.end.set(x, 310);
    } else {
      vLine.start = { x, y };
      vLine.end = { x, y: 310 };
    }

    if (hLine.start && typeof hLine.start.set === 'function') {
      hLine.start.set(240, y);
      hLine.end.set(x, y);
    } else {
      hLine.start = { x: 240, y };
      hLine.end = { x, y };
    }
  }

  // 3. Update bottle water filling height
  if (bottleWater && bottleWater.primitives && bottleWater.primitives.length > 0) {
    const waterPrim = bottleWater.primitives[0];
    waterPrim.height = Math.max(2, (v / 500) * 115);
  }

  // 4. Update direct x-axis teardrop pointer position
  if (els.axisTeardropPointer) {
    els.axisTeardropPointer.style.left = `${(tVal / 10) * 100}%`;
  }
  if (els.axisRangeInput && parseFloat(els.axisRangeInput.value) !== tVal) {
    els.axisRangeInput.value = tVal;
  }

  // 5. Re-render canvas immediately
  if (typeof activeVisualInstance.render === 'function') {
    activeVisualInstance.render();
  }
}

function getCurrentStep() {
  if (!courseData || !courseData.chapters) return null;
  const chapter = courseData.chapters[currentChapterIdx];
  if (!chapter) return null;
  const lesson = chapter.lessons[currentLessonIdx];
  if (!lesson) return null;
  return (lesson.steps || [])[currentStepIdx] || null;
}

// --- Wave Mechanics Simulation (Chapter 6) ---
let waveAnimFrameId = null;
let waveSimTime = 0;
let waveLastTime = 0;
let waveWavelength = 240;
let waveAmplitude = 24;
const waveWaveSpeed = 192; // px/s -> f = 192 / 240 = 0.8 Hz
let waveCanvas = null;
let waveCtx = null;

function stopWaveAnimation() {
  if (waveAnimFrameId) {
    cancelAnimationFrame(waveAnimFrameId);
    waveAnimFrameId = null;
  }
}

function drawBuoyAsset(ctx) {
  // Sleek floating vessel buoy with mast and beacon
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-12, 11);
  ctx.lineTo(12, 11);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fillStyle = '#d97706';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // White flotation stripe
  ctx.beginPath();
  ctx.rect(-13, 3, 26, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Central mast
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -18);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Warning beacon light
  ctx.beginPath();
  ctx.arc(0, -18, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#f43f5e';
  ctx.fill();
}

function drawWaveSimulation(mode, time) {
  if (!waveCanvas || !waveCtx) return;
  const ctx = waveCtx;
  const w = 800;
  const h = 340;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  const k = (2 * Math.PI) / waveWavelength;
  const omega = 2 * Math.PI * (waveWaveSpeed / waveWavelength);
  const eqY = 195;
  const crest1X = 180;
  const crest2X = crest1X + waveWavelength;
  const troughX = crest1X + waveWavelength / 2;

  // 1. Shaded Deep Fluid Volume
  ctx.beginPath();
  ctx.moveTo(40, 325);
  ctx.lineTo(40, eqY);
  for (let x = 40; x <= 760; x += 3) {
    const tVal = mode === 'animated' ? time : 0;
    const phase = k * (x - crest1X) - omega * tVal;
    const y = eqY - waveAmplitude * Math.cos(phase);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(760, 325);
  ctx.closePath();

  const fluidGrad = ctx.createLinearGradient(0, eqY - waveAmplitude, 0, 325);
  fluidGrad.addColorStop(0, 'rgba(14, 165, 233, 0.35)');
  fluidGrad.addColorStop(0.5, 'rgba(2, 132, 199, 0.18)');
  fluidGrad.addColorStop(1, 'rgba(15, 23, 42, 0.65)');
  ctx.fillStyle = fluidGrad;
  ctx.fill();

  // 2. Equilibrium Reference Line
  ctx.beginPath();
  ctx.moveTo(40, eqY);
  ctx.lineTo(760, eqY);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Equilibrium Label
  ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Equilibrium Line (y = 0)', 48, eqY - 14);

  // 3. Water Surface Swell Line
  ctx.beginPath();
  for (let x = 40; x <= 760; x += 2) {
    const tVal = mode === 'animated' ? time : 0;
    const phase = k * (x - crest1X) - omega * tVal;
    const y = eqY - waveAmplitude * Math.cos(phase);
    if (x === 40) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4. Mode-specific Overlays
  if (mode === 'animated') {
    // Top Title
    ctx.font = 'bold 19px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText('Transverse Wave in Motion: Traveling Ocean Swell', 400, 26);

    // Orbital particles at depth z1 and z2
    const z1 = 40;
    const r1 = waveAmplitude * Math.exp(-k * z1 * 0.4);
    const orb1X = 220;
    const orb1Y = eqY + z1;
    const orb1Phase = k * (orb1X - crest1X) - omega * time;

    // Draw orbital path 1
    ctx.beginPath();
    ctx.arc(orb1X, orb1Y, r1, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Particle 1 dot
    const px1 = orb1X - r1 * Math.sin(orb1Phase);
    const py1 = orb1Y - r1 * Math.cos(orb1Phase);
    ctx.beginPath();
    ctx.arc(px1, py1, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    // Orbital path 2 (deeper, smaller radius)
    const z2 = 80;
    const r2 = waveAmplitude * Math.exp(-k * z2 * 0.4);
    const orb2X = 340;
    const orb2Y = eqY + z2;
    const orb2Phase = k * (orb2X - crest1X) - omega * time;

    ctx.beginPath();
    ctx.arc(orb2X, orb2Y, r2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const px2 = orb2X - r2 * Math.sin(orb2Phase);
    const py2 = orb2Y - r2 * Math.cos(orb2Phase);
    ctx.beginPath();
    ctx.arc(px2, py2, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fill();

    // Orbital Labels
    ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText('Orbital Path r(z)', orb1X, orb1Y + r1 + 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Decays with Depth', orb2X, orb2Y + r2 + 18);

    // Floating Buoy Vessel bobbing at x = 200
    const buoyX0 = 200;
    const bPhase = k * (buoyX0 - crest1X) - omega * time;
    const buoyX = buoyX0 - waveAmplitude * 0.4 * Math.sin(bPhase);
    const buoyY = eqY - waveAmplitude * Math.cos(bPhase);
    const bSlope = k * waveAmplitude * Math.sin(bPhase);

    ctx.save();
    ctx.translate(buoyX, buoyY - 10);
    ctx.rotate(bSlope * 0.45);
    drawBuoyAsset(ctx);
    ctx.restore();

    // Buoy Label
    ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'center';
    ctx.fillText('Floating Buoy', buoyX, buoyY - 32);

  } else {
    // FROZEN MODES: 'frozen_outline' or 'interactive_scrubber'
    // Title
    ctx.font = 'bold 19px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText(
      mode === 'interactive_scrubber'
        ? 'Interactive Wavelength Scrubber & Wave Equation'
        : 'Frozen Water Wave & Mathematical Sine Outline',
      400, 26
    );

    // GOLDEN SINE CURVE OUTLINE OVERLAY
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = 'rgba(251, 191, 36, 0.7)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let x = 40; x <= 760; x += 2) {
      const phase = k * (x - crest1X);
      const y = eqY - waveAmplitude * Math.cos(phase);
      if (x === 40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Floating Buoy perched on Crest 1
    ctx.save();
    ctx.translate(crest1X, eqY - waveAmplitude - 10);
    drawBuoyAsset(ctx);
    ctx.restore();

    // WAVELENGTH BRACKET (Crest 1 to Crest 2)
    ctx.beginPath();
    ctx.moveTo(crest1X, 115);
    ctx.lineTo(crest2X, 115);
    // End ticks
    ctx.moveTo(crest1X, 107); ctx.lineTo(crest1X, 123);
    ctx.moveTo(crest2X, 107); ctx.lineTo(crest2X, 123);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Wavelength Label
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Wavelength λ = ${Math.round(waveWavelength)} px (Crest-to-Crest)`, (crest1X + crest2X) / 2, 96);

    // AMPLITUDE ARROW (at Crest 2)
    ctx.beginPath();
    ctx.moveTo(crest2X, eqY);
    ctx.lineTo(crest2X, eqY - waveAmplitude);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(crest2X - 5, eqY - waveAmplitude + 6);
    ctx.lineTo(crest2X, eqY - waveAmplitude);
    ctx.lineTo(crest2X + 5, eqY - waveAmplitude + 6);
    ctx.fillStyle = '#4ade80';
    ctx.fill();

    // Amplitude Label
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#4ade80';
    ctx.textAlign = 'left';
    ctx.fillText(`Amplitude A = ${Math.round(waveAmplitude)} px`, crest2X + 12, eqY - waveAmplitude / 2);

    // Crest Callout (above Crest 1)
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText('▲ Wave Crest', crest1X, eqY - waveAmplitude - 34);

    // Trough Callout (below Trough)
    if (troughX < 740) {
      ctx.fillStyle = '#f87171';
      ctx.fillText('▼ Wave Trough', troughX, eqY + waveAmplitude + 26);
    }

    // Mathematical Contour Banner at Bottom
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'center';
    if (mode === 'interactive_scrubber') {
      const freq = (waveWaveSpeed / waveWavelength).toFixed(2);
      ctx.fillText(
        `Wave Speed v = 192 px/s   |   Frequency f = ${freq} Hz   |   Wavelength λ = ${Math.round(waveWavelength)} px`,
        400, 316
      );
    } else {
      ctx.fillText(
        'Mathematical Sine Contour: y(x) = A · sin(2π / λ · x)',
        400, 316
      );
    }
  }

  ctx.restore();
}

function updateWaveWavelength(lambdaVal) {
  waveWavelength = lambdaVal;
  // Position teardrop pointer under the second crest tick at crest2X (crest1X + lambda)
  const pct = Math.max(0, Math.min(100, ((lambdaVal - 140) / (320 - 140)) * 100));
  if (els.axisTeardropPointer) {
    els.axisTeardropPointer.style.left = `${pct}%`;
  }
  if (els.axisRangeInput && parseFloat(els.axisRangeInput.value) !== lambdaVal) {
    els.axisRangeInput.value = lambdaVal.toString();
  }
  drawWaveSimulation('interactive_scrubber', 0);
}

function setupWaveSimulation(step) {
  stopWaveAnimation();
  if (activeVisualInstance) {
    if (typeof activeVisualInstance.dispose === 'function') activeVisualInstance.dispose();
    activeVisualInstance = null;
    activeVisualSceneUrl = null;
  }
  els.visualMountStage.innerHTML = '';

  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.className = 'learnhub-wave-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.background = 'transparent';

  canvas.width = 800 * dpr;
  canvas.height = 340 * dpr;

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  waveCanvas = canvas;
  waveCtx = ctx;
  els.visualMountStage.appendChild(canvas);

  const mode = step.waveMode || 'animated';
  if (mode === 'animated') {
    waveLastTime = performance.now();
    function loop(now) {
      const dt = Math.min((now - waveLastTime) / 1000, 0.1);
      waveLastTime = now;
      waveSimTime += dt;
      drawWaveSimulation('animated', waveSimTime);
      waveAnimFrameId = requestAnimationFrame(loop);
    }
    waveAnimFrameId = requestAnimationFrame(loop);
  } else {
    drawWaveSimulation(mode, 0);
  }

  setupInteractiveScrubber(step);
}

function positionAxisSlider() {
  if (!els.axisSliderContainer) return;
  const canvas = els.visualMountStage ? els.visualMountStage.querySelector('canvas') : null;
  const wrapper = document.querySelector('.learnhub-visual-wrapper');
  if (!canvas || !wrapper) return;

  const canvasRect = canvas.getBoundingClientRect();
  const wrapperRect = wrapper.getBoundingClientRect();
  if (canvasRect.width === 0 || canvasRect.height === 0) return;

  const scaleX = canvasRect.width / 800;
  const scaleY = canvasRect.height / 340;
  const fitScale = Math.min(scaleX, scaleY);
  const fitOffsetX = (canvasRect.width - 800 * fitScale) / 2;
  const fitOffsetY = (canvasRect.height - 340 * fitScale) / 2;

  // Offset of canvas relative to wrapper
  const canvasRelLeft = canvasRect.left - wrapperRect.left;
  const canvasRelTop = canvasRect.top - wrapperRect.top;

  const step = getCurrentStep();
  if (step && step.waveMode === 'interactive_scrubber') {
    // Wavelength scrubber: crest 1 is at X = 180, crest 2 goes from 180 + 140 = 320 to 180 + 320 = 500
    const axisLeft = canvasRelLeft + 320 * fitScale + fitOffsetX;
    const axisWidth = (500 - 320) * fitScale;
    const pointerTop = canvasRelTop + 120 * fitScale + fitOffsetY;

    els.axisSliderContainer.style.left = `${Math.round(axisLeft)}px`;
    els.axisSliderContainer.style.width = `${Math.round(axisWidth)}px`;
    els.axisSliderContainer.style.top = `${Math.round(pointerTop)}px`;
    els.axisSliderContainer.style.height = `48px`;
    return;
  }

  // The x-axis spans from X = 240 to X = 540 in scene coordinates
  const axisLeft = canvasRelLeft + 240 * fitScale + fitOffsetX;
  const axisWidth = 300 * fitScale;

  // Pointer tip under the axis tick (Y ~ 316-320 in scene coords)
  const pointerTop = canvasRelTop + 316 * fitScale + fitOffsetY;

  els.axisSliderContainer.style.left = `${Math.round(axisLeft)}px`;
  els.axisSliderContainer.style.width = `${Math.round(axisWidth)}px`;
  els.axisSliderContainer.style.top = `${Math.round(pointerTop)}px`;
  els.axisSliderContainer.style.height = `48px`;
}

let isCanvasDragging = false;

function getTFromPointerEvent(e) {
  const canvas = els.visualMountStage ? els.visualMountStage.querySelector('canvas') : null;
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;

  const scaleX = rect.width / 800;
  const scaleY = rect.height / 340;
  const fitScale = Math.min(scaleX, scaleY);
  const fitOffsetX = (rect.width - 800 * fitScale) / 2;
  const fitOffsetY = (rect.height - 340 * fitScale) / 2;

  const sceneX = (clickX - fitOffsetX) / fitScale;
  const sceneY = (clickY - fitOffsetY) / fitScale;

  const step = getCurrentStep();
  if (step && step.waveMode === 'interactive_scrubber') {
    const lambda = Math.max(140, Math.min(320, sceneX - 180));
    return Math.round(lambda / 5) * 5;
  }

  // Active in interactive graph region
  if (sceneX < 200 || sceneX > 580 || sceneY < 30 || sceneY > 380) {
    return null;
  }

  const t = Math.max(0, Math.min(10, ((sceneX - 240) / 300) * 10));
  return Math.round(t * 10) / 10;
}

function setupInteractiveScrubber(step) {
  if (!els.axisSliderContainer) return;

  if (!step.hasTeardropSlider) {
    els.axisSliderContainer.style.display = 'none';
    if (els.visualMountStage) els.visualMountStage.style.cursor = 'default';
    return;
  }

  els.axisSliderContainer.style.display = 'flex';
  if (els.visualMountStage) els.visualMountStage.style.cursor = 'ew-resize';

  positionAxisSlider();
  setTimeout(positionAxisSlider, 60);
  setTimeout(positionAxisSlider, 250);

  if (step.waveMode === 'interactive_scrubber') {
    if (els.axisRangeInput) {
      els.axisRangeInput.min = '140';
      els.axisRangeInput.max = '320';
      els.axisRangeInput.step = '5';
      els.axisRangeInput.value = waveWavelength.toString();
      els.axisRangeInput.oninput = (e) => {
        const val = parseFloat(e.target.value);
        updateWaveWavelength(val);
        logTelemetry('ENGINE', `Axis teardrop pointer adjusted: λ = ${val}px`);
      };
    }
    updateWaveWavelength(waveWavelength);
  } else {
    if (els.axisRangeInput) {
      els.axisRangeInput.min = '0';
      els.axisRangeInput.max = '10';
      els.axisRangeInput.step = '0.1';
      els.axisRangeInput.value = '6';
      els.axisRangeInput.oninput = (e) => {
        const tVal = parseFloat(e.target.value);
        updateRateOfChangeSimulation(tVal);
        logTelemetry('ENGINE', `Axis teardrop pointer adjusted: t = ${tVal.toFixed(1)}s`);
      };
    }
    // Initialize position at t = 6
    updateRateOfChangeSimulation(6);
  }

  // Direct canvas pointer dragging
  if (els.visualMountStage && !els.visualMountStage._pointerAttached) {
    els.visualMountStage._pointerAttached = true;

    els.visualMountStage.addEventListener('pointerdown', (e) => {
      const curStep = getCurrentStep();
      if (!curStep || (!curStep.hasTeardropSlider && curStep.waveMode !== 'interactive_scrubber')) return;
      const t = getTFromPointerEvent(e);
      if (t !== null) {
        isCanvasDragging = true;
        try { els.visualMountStage.setPointerCapture(e.pointerId); } catch (_) {}
        if (els.axisSliderContainer) els.axisSliderContainer.classList.add('dragging');
        if (curStep.waveMode === 'interactive_scrubber') {
          updateWaveWavelength(t);
        } else {
          updateRateOfChangeSimulation(t);
        }
      }
    });

    els.visualMountStage.addEventListener('pointermove', (e) => {
      if (!isCanvasDragging) return;
      const curStep = getCurrentStep();
      if (!curStep) return;
      const t = getTFromPointerEvent(e);
      if (t !== null) {
        if (curStep.waveMode === 'interactive_scrubber') {
          updateWaveWavelength(t);
        } else {
          updateRateOfChangeSimulation(t);
        }
      }
    });

    const endDrag = (e) => {
      if (isCanvasDragging) {
        isCanvasDragging = false;
        try { els.visualMountStage.releasePointerCapture(e.pointerId); } catch (_) {}
        if (els.axisSliderContainer) els.axisSliderContainer.classList.remove('dragging');
      }
    };

    els.visualMountStage.addEventListener('pointerup', endDrag);
    els.visualMountStage.addEventListener('pointercancel', endDrag);
  }
}

// --- Calculus Geometric Sliders Binding ---
function updateCalculusSimulation() {
  if (!activeVisualInstance || !activeVisualInstance.parsedScene) return;
  const entityMap = activeVisualInstance.parsedScene.entityMap;

  const uInput = document.getElementById('slider_u');
  const vInput = document.getElementById('slider_v');
  const duInput = document.getElementById('slider_delta_u');
  const dvInput = document.getElementById('slider_delta_v');

  const u = uInput ? parseFloat(uInput.value) : 260;
  const v = vInput ? parseFloat(vInput.value) : 190;
  const du = duInput ? parseFloat(duInput.value) : 40;
  const dv = dvInput ? parseFloat(dvInput.value) : 30;

  const rectBase = entityMap.get('rect_base');
  const rectBaseLabel = entityMap.get('rect_base_label');
  const rectRight = entityMap.get('rect_strip_right');
  const rectRightLabel = entityMap.get('rect_strip_right_label');
  const rectTop = entityMap.get('rect_strip_top');
  const rectTopLabel = entityMap.get('rect_strip_top_label');
  const rectCorner = entityMap.get('rect_corner');
  const rectCornerLabel = entityMap.get('rect_corner_label');

  const originX = 180;
  const originY = 210;

  if (rectBase && rectBase.primitives[0]) {
    rectBase.primitives[0].width = u;
    rectBase.primitives[0].height = v;
  }
  if (rectBaseLabel) {
    rectBaseLabel.transform.setPosition(originX + u / 2, originY + v / 2);
  }

  if (rectRight && rectRight.primitives[0]) {
    rectRight.transform.setPosition(originX + u, originY);
    rectRight.primitives[0].width = du;
    rectRight.primitives[0].height = v;
  }
  if (rectRightLabel) {
    rectRightLabel.transform.setPosition(originX + u + du / 2, originY + v / 2);
  }

  if (rectTop && rectTop.primitives[0]) {
    rectTop.transform.setPosition(originX, originY + v);
    rectTop.primitives[0].width = u;
    rectTop.primitives[0].height = dv;
  }
  if (rectTopLabel) {
    rectTopLabel.transform.setPosition(originX + u / 2, originY + v + dv / 2);
  }

  if (rectCorner && rectCorner.primitives[0]) {
    rectCorner.transform.setPosition(originX + u, originY + v);
    rectCorner.primitives[0].width = du;
    rectCorner.primitives[0].height = dv;
  }
  if (rectCornerLabel) {
    rectCornerLabel.transform.setPosition(originX + u + du / 2, originY + v + dv / 2);
  }

  if (typeof activeVisualInstance.render === 'function') {
    activeVisualInstance.render();
  }
}

function setupDynamicSliders(step) {
  if (!els.visualSlidersContainer) return;
  if (!step.sliders || step.sliders.length === 0) {
    els.visualSlidersContainer.style.display = 'none';
    return;
  }

  els.visualSlidersContainer.style.display = 'grid';
  els.visualSlidersContainer.innerHTML = '';

  step.sliders.forEach(sliderDef => {
    const group = document.createElement('div');
    group.className = 'slider-group';

    group.innerHTML = `
      <span class="slider-label">${escapeHtml(sliderDef.label)}</span>
      <input type="range" class="slider-input" id="${sliderDef.id}"
             min="${sliderDef.min}" max="${sliderDef.max}" step="${sliderDef.step}" value="${sliderDef.value}" />
      <span class="slider-val-badge" id="${sliderDef.id}_val">${sliderDef.value}${sliderDef.unit || ''}</span>
    `;

    const input = group.querySelector('input');
    const badge = group.querySelector('.slider-val-badge');

    input.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      badge.textContent = `${val}${sliderDef.unit || ''}`;
      updateCalculusSimulation();
      logTelemetry('ENGINE', `Dynamic slider "${sliderDef.id}" updated to ${val}`);
    });

    els.visualSlidersContainer.appendChild(group);
  });
}

// --- Entity Chips ---
function setupEntityChips(step) {
  if (!els.stepChipsContainer || !els.chipsList) return;
  if (!step.chips || step.chips.length === 0) {
    els.stepChipsContainer.style.display = 'none';
    return;
  }

  els.stepChipsContainer.style.display = 'flex';
  els.chipsList.innerHTML = '';

  step.chips.forEach(chip => {
    const chipBtn = document.createElement('button');
    chipBtn.className = 'entity-chip';
    chipBtn.innerHTML = `<span>${escapeHtml(chip.label)}</span>`;

    chipBtn.addEventListener('click', () => {
      els.chipsList.querySelectorAll('.entity-chip').forEach(b => b.classList.remove('active'));
      chipBtn.classList.add('active');

      if (activeVisualInstance) {
        if (chip.state && typeof activeVisualInstance.applyState === 'function') {
          activeVisualInstance.applyState(chip.state);
        }
      }
      logTelemetry('ENGINE', `Activated chip: "${chip.label}"`);
    });

    els.chipsList.appendChild(chipBtn);
  });
}

// --- Visual Mounting & Smart Reuse ---
async function mountVisualStage(step) {
  stopWaveAnimation();

  if (step.waveMode) {
    setupWaveSimulation(step);
    setupDynamicSliders(step);
    setupEntityChips(step);
    return;
  }

  if (activeVisualInstance && activeVisualSceneUrl === step.sceneUrl) {
    if (step.initialState && typeof activeVisualInstance.applyState === 'function') {
      activeVisualInstance.applyState(step.initialState);
    }
    setupInteractiveScrubber(step);
    setupDynamicSliders(step);
    setupEntityChips(step);
    return;
  }

  if (activeVisualInstance) {
    if (typeof activeVisualInstance.dispose === 'function') activeVisualInstance.dispose();
    activeVisualInstance = null;
  }
  if (activeCourseInstance) {
    if (typeof activeCourseInstance.dispose === 'function') activeCourseInstance.dispose();
    activeCourseInstance = null;
  }

  els.visualMountStage.innerHTML = '';

  if (step.stepType === 'course_embed') {
    if (window.LearnIt && typeof window.LearnIt.createCourse === 'function') {
      activeCourseInstance = window.LearnIt.createCourse(els.visualMountStage, step.courseUrl, {
        layout: 'card',
        showHeader: false
      });
    }
    return;
  }

  if (window.LearnIt && typeof window.LearnIt.embed === 'function') {
    try {
      activeVisualInstance = await window.LearnIt.embed(els.visualMountStage, {
        scene: step.sceneUrl,
        controls: false,
        backgroundColor: 'transparent',
        onReady: (inst) => {
          if (step.initialState) {
            inst.applyState(step.initialState);
          }
          logTelemetry('ENGINE', `Mounted scene "${step.sceneUrl}" with transparent backdrop`);
        }
      });
      activeVisualSceneUrl = step.sceneUrl;
    } catch (err) {
      console.error('[LMS] Visual mount failed:', err);
      els.visualMountStage.innerHTML = `<div style="padding:16px; color:#ef4444;">Failed to load visual: ${escapeHtml(err.message)}</div>`;
    }
  }

  setupInteractiveScrubber(step);
  setupDynamicSliders(step);
  setupEntityChips(step);
}

// --- Segmented Stepper Bar Rendering ---
function renderSegmentedStepper(stepsList, activeIdx) {
  if (!els.lessonSegmentsTrack) return;
  els.lessonSegmentsTrack.innerHTML = '';

  stepsList.forEach((s, idx) => {
    const pill = document.createElement('div');
    pill.className = 'step-segment-pill';
    if (idx < activeIdx || completedSteps.has(s.id)) {
      pill.classList.add('completed');
    }
    if (idx === activeIdx) {
      pill.classList.add('active');
    }

    pill.title = `Step ${idx + 1}: ${s.title}`;
    pill.addEventListener('click', () => goToStep(idx));
    els.lessonSegmentsTrack.appendChild(pill);
  });
}

// --- Step Navigation & Rendering ---
function goToLesson(chapterIdx, lessonIdx, stepIdx = 0) {
  currentChapterIdx = chapterIdx;
  currentLessonIdx = lessonIdx;
  currentStepIdx = stepIdx;
  renderCurriculumTree();
  goToStep(stepIdx);
}

function goToStep(stepIdx) {
  const chapter = courseData.chapters[currentChapterIdx];
  if (!chapter) return;
  const lesson = chapter.lessons[currentLessonIdx];
  if (!lesson) return;
  const stepsList = lesson.steps || [];

  currentStepIdx = Math.max(0, Math.min(stepIdx, stepsList.length - 1));
  const step = stepsList[currentStepIdx];
  if (!step) return;

  selectedOptionId = null;
  selectedOptionLabel = null;
  isCurrentStepChecked = false;

  // Reset Card State
  if (els.brilliantCardStage) els.brilliantCardStage.classList.remove('success-glow');
  if (els.whyExplanationPanel) els.whyExplanationPanel.style.display = 'none';

  // Update Top Navigation
  if (els.navLessonBadge) els.navLessonBadge.textContent = lesson.title.split(':')[1] || lesson.title;
  renderSegmentedStepper(stepsList, currentStepIdx);

  // Update Card Header Meta
  if (els.stepCounterBadge) {
    els.stepCounterBadge.textContent = `Step ${currentStepIdx + 1} of ${stepsList.length}`;
  }
  if (els.stepTypeLabel) {
    els.stepTypeLabel.textContent = step.checkpoint ? 'Predict & Deduce' : 'Explore & Model';
  }
  if (els.stepTitle) {
    els.stepTitle.textContent = step.title;
  }
  if (els.stepNarrative) {
    els.stepNarrative.innerHTML = renderMath(step.narrative || '');
  }

  // Guidance Box
  if (els.stepGuidance) {
    if (step.guidance) {
      els.stepGuidance.style.display = 'block';
      els.stepGuidance.innerHTML = renderMath(step.guidance);
    } else {
      els.stepGuidance.style.display = 'none';
    }
  }

  // Mount Visual Stage
  mountVisualStage(step);

  // Configure Interactive Checkpoint / Explore Footer
  if (step.checkpoint) {
    els.cardChallengeSection.style.display = 'flex';
    els.btnActionExploreContinue.style.display = 'none';
    els.btnActionCheck.style.display = 'inline-flex';
    els.btnActionCheck.disabled = true;
    els.checkedActionsGroup.style.display = 'none';

    // Render Prompt
    if (els.checkpointPrompt) {
      if (step.checkpoint.prompt && step.checkpoint.prompt.trim().length > 0) {
        els.checkpointPrompt.style.display = 'block';
        els.checkpointPrompt.innerHTML = renderMath(step.checkpoint.prompt);
      } else {
        els.checkpointPrompt.style.display = 'none';
      }
    }

    // Render Answer Slot Unit
    if (step.checkpoint.unit) {
      els.answerSlotContainer.style.display = 'flex';
      els.answerSlotBox.className = 'answer-slot-box';
      els.answerSlotValue.textContent = '';
      els.answerSlotUnit.innerHTML = renderMath(`$$${step.checkpoint.unit}$$`);
    } else {
      els.answerSlotContainer.style.display = 'none';
    }

    // Render 2x2 Option Buttons
    renderCheckpointOptions(step.checkpoint);

    // Prepare Explanation
    if (els.whyExplanationText) {
      els.whyExplanationText.innerHTML = renderMath(step.checkpoint.explanation || 'Great deduction!');
    }
  } else {
    // Explore Mode
    els.cardChallengeSection.style.display = 'none';
    els.answerSlotContainer.style.display = 'none';
    els.btnActionCheck.style.display = 'none';
    els.checkedActionsGroup.style.display = 'none';
    els.btnActionExploreContinue.style.display = 'inline-flex';
    els.btnActionExploreContinue.textContent = (currentStepIdx === stepsList.length - 1) ? 'Complete Lesson →' : 'Continue →';

    // Auto-mark completed
    if (!completedSteps.has(step.id)) {
      completedSteps.add(step.id);
      studentXP += 10;
      triggerXpAnimation(10);
      logTelemetry('LMS', `Completed explore step "${step.title}" (+10 XP)`);
      saveProgress();
      updateProgressUI();
    }
  }

  logTelemetry('STEP', `Viewing Step ${currentStepIdx + 1}: ${step.title}`);
}

// --- 2x2 Option Buttons Rendering ---
function renderCheckpointOptions(checkpoint) {
  if (!els.checkpointOptions) return;
  els.checkpointOptions.innerHTML = '';

  const hasLongLabels = (checkpoint.options || []).some(o => (o.label || '').length > 22);
  const isGrid2x2 = checkpoint.isGrid2x2 === true || (checkpoint.isGrid2x2 !== false && !hasLongLabels && (checkpoint.options || []).length <= 4);
  els.checkpointOptions.className = isGrid2x2 ? 'learnhub-2x2-grid' : 'learnhub-2x2-grid single-col';

  (checkpoint.options || []).forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'learnhub-option-btn';
    btn.dataset.optId = opt.id;
    btn.dataset.label = opt.label;

    btn.innerHTML = `
      <span class="option-kbd-badge">${idx + 1}</span>
      <span>${escapeHtml(opt.label)}</span>
      <span class="option-check-badge">✓</span>
    `;

    btn.addEventListener('click', () => {
      if (isCurrentStepChecked) return;

      els.checkpointOptions.querySelectorAll('.learnhub-option-btn').forEach(b => b.classList.remove('selected', 'incorrect'));
      btn.classList.add('selected');

      selectedOptionId = opt.id;
      selectedOptionLabel = opt.label;

      // Update tactile answer box
      if (els.answerSlotValue) {
        els.answerSlotValue.textContent = opt.label;
        els.answerSlotBox.classList.add('has-value');
      }

      // Activate Check Button
      els.btnActionCheck.disabled = false;
    });

    els.checkpointOptions.appendChild(btn);
  });
}

// --- Check Answer Action ---
function handleCheckAnswer() {
  if (!selectedOptionId || isCurrentStepChecked) return;

  const chapter = courseData.chapters[currentChapterIdx];
  const lesson = chapter.lessons[currentLessonIdx];
  const step = lesson.steps[currentStepIdx];
  const checkpoint = step.checkpoint;

  const chosenOpt = checkpoint.options.find(o => o.id === selectedOptionId);
  const isCorrect = chosenOpt && chosenOpt.correct;

  const chosenBtn = els.checkpointOptions.querySelector(`[data-opt-id="${selectedOptionId}"]`);

  if (isCorrect) {
    isCurrentStepChecked = true;

    // 1. Highlight button in emerald green with checkmark badge
    if (chosenBtn) chosenBtn.classList.add('correct');

    // 2. Light up green border on card stage
    if (els.brilliantCardStage) els.brilliantCardStage.classList.add('success-glow');

    // 3. Mark answer slot box correct
    if (els.answerSlotBox) els.answerSlotBox.classList.add('correct');

    // 4. Switch action controls: hide Check, show [ 💡 View Intuition ] and [ Next Step → ]
    els.btnActionCheck.style.display = 'none';
    els.checkedActionsGroup.style.display = 'flex';

    // 5. Award XP & Telemetry
    if (!passedCheckpoints.has(checkpoint.id)) {
      passedCheckpoints.add(checkpoint.id);
      completedSteps.add(step.id);
      studentXP += 50;
      triggerXpAnimation(50);
      logTelemetry('CHECKPOINT', `Correct answer on "${checkpoint.title}" (+50 XP)`);
      saveProgress();
      updateProgressUI();
    }
  } else {
    // Incorrect feedback
    if (chosenBtn) {
      chosenBtn.classList.add('incorrect');
      setTimeout(() => chosenBtn.classList.remove('incorrect'), 600);
    }
    logTelemetry('CHECKPOINT', `Incorrect selection on "${checkpoint.title}"`);
  }
}

// --- Move to Next Step ---
function handleContinueNext() {
  const chapter = courseData.chapters[currentChapterIdx];
  const lesson = chapter.lessons[currentLessonIdx];
  const stepsList = lesson.steps || [];

  if (currentStepIdx < stepsList.length - 1) {
    goToStep(currentStepIdx + 1);
  } else {
    // Advance to next lesson
    if (currentLessonIdx < chapter.lessons.length - 1) {
      goToLesson(currentChapterIdx, currentLessonIdx + 1, 0);
    } else if (currentChapterIdx < courseData.chapters.length - 1) {
      goToLesson(currentChapterIdx + 1, 0, 0);
    } else {
      alert('🎉 You have completed all lessons in this course!');
    }
  }
}

// --- Event Listeners Setup ---
function setupEventListeners() {
  // Topics Drawer
  if (els.btnToggleSidebar) els.btnToggleSidebar.addEventListener('click', openTopicsDrawer);
  if (els.btnCloseDrawer) els.btnCloseDrawer.addEventListener('click', closeTopicsDrawer);
  if (els.sidebarBackdrop) els.sidebarBackdrop.addEventListener('click', closeTopicsDrawer);

  // Inspector Drawer
  if (els.btnToggleInspector) {
    els.btnToggleInspector.addEventListener('click', () => {
      els.inspectorDrawer.classList.toggle('open');
      els.inspectorBackdrop.classList.toggle('active');
    });
  }
  if (els.btnCloseInspector) {
    els.btnCloseInspector.addEventListener('click', () => {
      els.inspectorDrawer.classList.remove('open');
      els.inspectorBackdrop.classList.remove('active');
    });
  }
  if (els.inspectorBackdrop) {
    els.inspectorBackdrop.addEventListener('click', () => {
      els.inspectorDrawer.classList.remove('open');
      els.inspectorBackdrop.classList.remove('active');
    });
  }

  // Footer Action Buttons
  if (els.btnActionExploreContinue) {
    els.btnActionExploreContinue.addEventListener('click', handleContinueNext);
  }
  if (els.btnActionCheck) {
    els.btnActionCheck.addEventListener('click', handleCheckAnswer);
  }
  if (els.btnActionWhy) {
    els.btnActionWhy.addEventListener('click', () => {
      if (els.whyExplanationPanel) {
        const isVisible = els.whyExplanationPanel.style.display === 'block';
        els.whyExplanationPanel.style.display = isVisible ? 'none' : 'block';
      }
    });
  }
  if (els.btnActionContinueChecked) {
    els.btnActionContinueChecked.addEventListener('click', handleContinueNext);
  }

  // Reset Progress
  if (els.btnResetProgress) {
    els.btnResetProgress.addEventListener('click', () => {
      if (confirm('Reset all course progress?')) {
        localStorage.removeItem(STORAGE_KEY);
        completedSteps.clear();
        passedCheckpoints.clear();
        studentXP = 0;
        updateProgressUI();
        goToLesson(0, 0, 0);
        logTelemetry('LMS', 'Course progress reset');
      }
    });
  }

  // Keyboard Shortcuts (1-4 for options, Enter for Check/Continue, D for Inspector)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'd' || e.key === 'D') {
      if (els.inspectorDrawer) {
        els.inspectorDrawer.classList.toggle('open');
        els.inspectorBackdrop.classList.toggle('active');
      }
      return;
    }

    if (['1', '2', '3', '4'].includes(e.key)) {
      const idx = parseInt(e.key, 10) - 1;
      const btns = els.checkpointOptions.querySelectorAll('.learnhub-option-btn');
      if (btns[idx]) btns[idx].click();
      return;
    }

    if (e.key === 'Enter') {
      if (isCurrentStepChecked) {
        handleContinueNext();
      } else if (!els.btnActionCheck.disabled && els.btnActionCheck.style.display !== 'none') {
        handleCheckAnswer();
      } else if (els.btnActionExploreContinue.style.display !== 'none') {
        handleContinueNext();
      }
    }
  });
}

// --- App Initialization ---
async function init() {
  logTelemetry('LMS', 'Initializing LearnHub interactive experience');
  courseData = defaultCourseData.course;

  if (els.sidebarCourseTitle) els.sidebarCourseTitle.textContent = courseData.title;
  if (els.sidebarInstructor) els.sidebarInstructor.textContent = courseData.instructor;

  loadProgress();

  // Parse URL search params
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('c')) currentChapterIdx = parseInt(urlParams.get('c'), 10) || 0;
  if (urlParams.has('l')) currentLessonIdx = parseInt(urlParams.get('l'), 10) || 0;
  if (urlParams.has('s')) currentStepIdx = parseInt(urlParams.get('s'), 10) || 0;

  setupEventListeners();
  renderCurriculumTree();
  updateProgressUI();

  goToLesson(currentChapterIdx, currentLessonIdx, currentStepIdx);

  if (urlParams.has('inspector')) {
    els.inspectorDrawer.classList.add('open');
    els.inspectorBackdrop.classList.add('active');
  }

  if (urlParams.has('topics')) {
    openTopicsDrawer();
  }

  if (urlParams.has('autoselect')) {
    setTimeout(() => {
      const optId = urlParams.get('autoselect');
      const btn = els.checkpointOptions.querySelector(`[data-opt-id="${optId}"]`);
      if (btn) {
        btn.click();
        if (urlParams.has('autocheck')) {
          setTimeout(() => {
            handleCheckAnswer();
          }, 150);
        }
      }
    }, 300);
  }

  if (urlParams.has('sliderVal')) {
    setTimeout(() => {
      const val = parseFloat(urlParams.get('sliderVal'));
      updateRateOfChangeSimulation(val);
      if (els.axisRangeInput) {
        els.axisRangeInput.value = val;
      }
    }, 400);
  }

  window.addEventListener('resize', positionAxisSlider);
}

window.addEventListener('DOMContentLoaded', init);
