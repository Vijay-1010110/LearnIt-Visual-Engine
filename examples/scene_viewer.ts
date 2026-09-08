import {
  SceneParser,
  Engine,
  Canvas2DRenderer,
  SceneIR,
  Timeline,
  Tween,
  Rectangle,
  Arrow,
  TextLabel,
  Line,
  Polygon,
  Camera3D,
  OrbitControls
} from '@learnit/runtime';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const hudTitle = document.getElementById('hud-scene-title') as HTMLSpanElement;
const hudEntityCount = document.getElementById('hud-entity-count') as HTMLSpanElement;
const hudFps = document.getElementById('hud-fps') as HTMLSpanElement;
const statesBar = document.getElementById('states-bar') as HTMLDivElement;
const statesContainer = document.getElementById('states-container') as HTMLDivElement;
const btnAnimate = document.getElementById('btn-animate') as HTMLButtonElement;
const animLabel = document.getElementById('anim-label') as HTMLSpanElement;
const btnAutoTour = document.getElementById('btn-auto-tour') as HTMLButtonElement;
const sceneSelect = document.getElementById('scene-select') as HTMLSelectElement;

// Extract scene parameter from URL, defaulting to 'growing_rectangle'
const urlParams = new URLSearchParams(window.location.search);
const sceneId = urlParams.get('scene') || 'growing_rectangle';

if (sceneSelect) {
  sceneSelect.value = sceneId;
  sceneSelect.addEventListener('change', () => {
    window.location.search = `?scene=${sceneSelect.value}`;
  });
}

let active3DControls: OrbitControls | null = null;

async function loadAndRenderScene(): Promise<void> {
  if (active3DControls) {
    active3DControls.dispose();
    active3DControls = null;
  }
  try {
    const response = await fetch(`/scenes/${sceneId}.json`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to load /scenes/${sceneId}.json`);
    }

    const jsonIR: SceneIR = await response.json();

    // Parse declarative Scene IR
    const parsed = SceneParser.parse(jsonIR);

    hudTitle.textContent = jsonIR.title;
    hudEntityCount.textContent = jsonIR.entities.length.toString();

    // Initialize Engine & Master Animation Timeline
    const renderer = new Canvas2DRenderer();
    const engine = new Engine({
      canvas,
      scene: parsed.scene,
      renderer,
      autoResize: true
    });

    const timeline = new Timeline();

    // State management & smooth transitions
    const stateButtons = new Map<string, HTMLButtonElement>();
    const stateKeys = jsonIR.states ? Object.keys(jsonIR.states) : [];
    let currentTourIndex = 0;
    let autoTourActive = false;
    let autoTourTimer: number | null = null;

    function updateActiveButton(activeKey: string) {
      stateButtons.forEach((btn, key) => {
        if (key === activeKey) btn.classList.add('active');
        else btn.classList.remove('active');
      });
    }

    function applyStateSmoothly(key: string, duration = 0.55): void {
      const stateDef = jsonIR.states?.[key];
      if (!stateDef) return;

      timeline.clear();

      for (const [entityId, overrides] of Object.entries(stateDef.overrides)) {
        const entity = parsed.entityMap.get(entityId);
        if (!entity) continue;

        if (overrides.opacity !== undefined) {
          const startOpacity = entity.opacity;
          const targetOpacity = overrides.opacity;
          timeline.add(
            new Tween(
              (t) => {
                entity.opacity = startOpacity + (targetOpacity - startOpacity) * t;
              },
              { duration, easing: 'easeInOutCubic' }
            )
          );
        }

        if (overrides.visible !== undefined) {
          entity.visible = overrides.visible;
        }

        if (overrides.position) {
          const startX = entity.transform.position.x;
          const startY = entity.transform.position.y;
          const [endX, endY] = overrides.position;
          timeline.add(
            new Tween(
              (t) => {
                entity.transform.setPosition(
                  startX + (endX - startX) * t,
                  startY + (endY - startY) * t
                );
              },
              { duration, easing: 'easeInOutCubic' }
            )
          );
        }
      }
    }

    // Build State buttons if states are defined
    if (stateKeys.length > 0) {
      statesBar.style.display = 'flex';
      statesContainer.innerHTML = '';

      for (let i = 0; i < stateKeys.length; i++) {
        const key = stateKeys[i];
        const stateDef = jsonIR.states![key];
        const btn = document.createElement('button');
        btn.className = `state-btn ${i === 0 ? 'active' : ''}`;
        btn.textContent = stateDef.name || key;

        btn.addEventListener('click', () => {
          stopAutoTour();
          currentTourIndex = i;
          updateActiveButton(key);
          applyStateSmoothly(key);
        });

        statesContainer.appendChild(btn);
        stateButtons.set(key, btn);
      }
    } else {
      btnAutoTour.style.display = 'none';
      const divider = document.querySelector('.panel-divider') as HTMLElement | null;
      if (divider) divider.style.display = 'none';
      const label = statesBar.querySelector('span:not(#anim-label)') as HTMLElement | null;
      if (label) label.style.display = 'none';
    }

    // Auto-tour management
    function startAutoTour(): void {
      if (stateKeys.length === 0) return;
      autoTourActive = true;
      btnAutoTour.classList.add('active');

      const step = () => {
        if (!autoTourActive) return;
        currentTourIndex = (currentTourIndex + 1) % stateKeys.length;
        const nextKey = stateKeys[currentTourIndex];
        updateActiveButton(nextKey);
        applyStateSmoothly(nextKey, 0.7);
        autoTourTimer = window.setTimeout(step, 3600);
      };

      autoTourTimer = window.setTimeout(step, 3600);
    }

    function stopAutoTour(): void {
      autoTourActive = false;
      btnAutoTour.classList.remove('active');
      if (autoTourTimer !== null) {
        clearTimeout(autoTourTimer);
        autoTourTimer = null;
      }
    }

    btnAutoTour.addEventListener('click', () => {
      if (autoTourActive) stopAutoTour();
      else startAutoTour();
    });

    // ================================================================
    // Real-Time Procedural Animation Engine (Breathing Mode)
    // ================================================================
    let isBreathing = false;
    let animTime = 0;

    // References for 'growing_rectangle' visual
    const rightStrip = parsed.entityMap.get('rect_strip_right');
    const rightStripRect = rightStrip?.primitives[0] as Rectangle | undefined;
    const rightLabel = parsed.entityMap.get('rect_strip_right_label');
    const rightLabelText = rightLabel?.primitives[0] as TextLabel | undefined;

    const topStrip = parsed.entityMap.get('rect_strip_top');
    const topStripRect = topStrip?.primitives[0] as Rectangle | undefined;
    const topLabel = parsed.entityMap.get('rect_strip_top_label');
    const topLabelText = topLabel?.primitives[0] as TextLabel | undefined;

    const corner = parsed.entityMap.get('rect_corner');
    const cornerRect = corner?.primitives[0] as Rectangle | undefined;
    const cornerLabel = parsed.entityMap.get('rect_corner_label');
    const cornerLabelText = cornerLabel?.primitives[0] as TextLabel | undefined;

    const arrowU = parsed.entityMap.get('dim_u_arrow')?.primitives[0] as Arrow | undefined;
    const labelU = parsed.entityMap.get('dim_u_label');
    const arrowDu = parsed.entityMap.get('dim_du_arrow')?.primitives[0] as Arrow | undefined;
    const labelDu = parsed.entityMap.get('dim_du_label');
    const labelDuText = labelDu?.primitives[0] as TextLabel | undefined;

    const arrowDv = parsed.entityMap.get('dim_dv_arrow')?.primitives[0] as Arrow | undefined;
    const labelDv = parsed.entityMap.get('dim_dv_label');
    const labelDvText = labelDv?.primitives[0] as TextLabel | undefined;

    // References for 'spring_oscillator'
    const springMass = parsed.entityMap.get('mass');
    const springLine = parsed.entityMap.get('spring')?.primitives[0] as Line | undefined;

    function resetGrowingRectangleGeometry(): void {
      if (rightStripRect) rightStripRect.width = 100;
      if (rightLabel) {
        rightLabel.transform.setPosition(490, 305);
        if (rightLabelText) rightLabelText.text = 'v · Δu';
      }
      if (topStripRect) topStripRect.height = 70;
      if (topLabel) {
        topLabel.transform.setPosition(310, 435);
        if (topLabelText) topLabelText.text = 'u · Δv';
      }
      if (cornerRect) {
        cornerRect.width = 100;
        cornerRect.height = 70;
      }
      if (cornerLabel) {
        cornerLabel.transform.setPosition(490, 435);
        if (cornerLabelText) cornerLabelText.text = 'Δu · Δv';
      }
      if (arrowU) {
        arrowU.start.set(180, 505);
        arrowU.end.set(440, 505);
      }
      if (labelU) labelU.transform.setPosition(310, 530);
      if (arrowDu) {
        arrowDu.start.set(440, 505);
        arrowDu.end.set(540, 505);
      }
      if (labelDu) {
        labelDu.transform.setPosition(490, 530);
        if (labelDuText) labelDuText.text = 'Δu';
      }
      if (arrowDv) {
        arrowDv.start.set(145, 400);
        arrowDv.end.set(145, 470);
      }
      if (labelDv) {
        labelDv.transform.setPosition(115, 435);
        if (labelDvText) labelDvText.text = 'Δv';
      }
    }

    function toggleBreathing(): void {
      isBreathing = !isBreathing;
      btnAnimate.classList.toggle('active', isBreathing);
      const icon = btnAnimate.querySelector('.icon') as HTMLElement;

      if (isBreathing) {
        if (icon) icon.textContent = '⏸';
        animLabel.textContent = sceneId === 'growing_rectangle' ? 'Pause Growth' : 'Pause Animation';
      } else {
        if (icon) icon.textContent = '▶';
        animLabel.textContent = sceneId === 'growing_rectangle' ? 'Animate Growth' : 'Animate Scene';
        if (sceneId === 'growing_rectangle') {
          resetGrowingRectangleGeometry();
        }
      }
    }

    btnAnimate.addEventListener('click', toggleBreathing);

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        toggleBreathing();
      } else if (e.key.toLowerCase() === 't') {
        if (stateKeys.length > 0) {
          if (autoTourActive) stopAutoTour();
          else startAutoTour();
        }
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < stateKeys.length) {
          stopAutoTour();
          currentTourIndex = idx;
          const k = stateKeys[idx];
          updateActiveButton(k);
          applyStateSmoothly(k);
        }
      }
    });

    // Main 60 FPS tick loop
    let frameCount = 0;
    let lastFpsTime = performance.now();

    engine.onTick((dt) => {
      // 1. Advance timeline animations
      timeline.update(dt);

      // 2. Continuous procedural animation
      if (isBreathing) {
        animTime += dt;

        // Growing Rectangle procedural expansion
        if (sceneId === 'growing_rectangle' && rightStripRect && topStripRect && cornerRect) {
          // Continuous smooth oscillation: du oscillates [25..135], dv oscillates [18..92]
          const deltaU = 80 + 55 * Math.sin(animTime * 2.0);
          const deltaV = 55 + 37 * Math.sin(animTime * 2.0 - 0.5);

          // Update strip geometry
          rightStripRect.width = deltaU;
          if (rightLabel) {
            rightLabel.transform.setPosition(440 + deltaU / 2, 305);
            if (rightLabelText) rightLabelText.text = `v · Δu (${Math.round(190 * deltaU)})`;
          }

          topStripRect.height = deltaV;
          if (topLabel) {
            topLabel.transform.setPosition(310, 400 + deltaV / 2);
            if (topLabelText) topLabelText.text = `u · Δv (${Math.round(260 * deltaV)})`;
          }

          cornerRect.width = deltaU;
          cornerRect.height = deltaV;
          if (cornerLabel) {
            cornerLabel.transform.setPosition(440 + deltaU / 2, 400 + deltaV / 2);
            if (cornerLabelText) cornerLabelText.text = `Δu·Δv (${Math.round(deltaU * deltaV)})`;
          }

          // Dynamic dimension arrows tracking the expanding boundary
          const bottomY = 400 + deltaV + 35;
          if (arrowU) {
            arrowU.start.set(180, bottomY);
            arrowU.end.set(440, bottomY);
          }
          if (labelU) {
            labelU.transform.setPosition(310, bottomY + 20);
          }

          if (arrowDu) {
            arrowDu.start.set(440, bottomY);
            arrowDu.end.set(440 + deltaU, bottomY);
          }
          if (labelDu) {
            labelDu.transform.setPosition(440 + deltaU / 2, bottomY + 20);
            if (labelDuText) labelDuText.text = `Δu: ${Math.round(deltaU)}`;
          }

          if (arrowDv) {
            arrowDv.start.set(145, 400);
            arrowDv.end.set(145, 400 + deltaV);
          }
          if (labelDv) {
            labelDv.transform.setPosition(115, 400 + deltaV / 2);
            if (labelDvText) labelDvText.text = `Δv: ${Math.round(deltaV)}`;
          }
        }

        // Spring oscillator harmonic motion
        if (sceneId === 'spring_oscillator' && springMass && springLine) {
          const massY = 360 + 90 * Math.cos(animTime * 3.2);
          springMass.transform.setPosition(640, massY);
          springLine.end.set(640, massY - 24);
        }
      }

      // 3. FPS counter telemetry
      frameCount++;
      const now = performance.now();
      if (now - lastFpsTime >= 250) {
        const fps = (frameCount * 1000) / (now - lastFpsTime);
        frameCount = 0;
        lastFpsTime = now;
        hudFps.textContent = fps.toFixed(1);
      }
    });

    // ================================================================
    // 3D Surface Interactive Orbit, Free Move (Pan), and Zoom
    // ================================================================
    if (sceneId === 'area_under_surface') {
      const surfCamera = new Camera3D({
        yaw: 42,
        pitch: 30,
        panX: 0,
        panY: 0,
        zoom: 1.0,
        scale: 48,
        center: [390, 400]
      });

      function project3D(x: number, y: number, z: number): [number, number, number] {
        return surfCamera.project(x, y, z);
      }

      function update3DScene(): void {
        // 1. Update ground box
        const gbEnt = parsed.entityMap.get('ground_box');
        if (gbEnt && gbEnt.primitives.length >= 4) {
          const g0 = project3D(-2.5, -2.5, 0);
          const g1 = project3D(2.5, -2.5, 0);
          const g2 = project3D(2.5, 2.5, 0);
          const g3 = project3D(-2.5, 2.5, 0);
          (gbEnt.primitives[0] as Line).start.set(g0[0], g0[1]);
          (gbEnt.primitives[0] as Line).end.set(g1[0], g1[1]);
          (gbEnt.primitives[1] as Line).start.set(g1[0], g1[1]);
          (gbEnt.primitives[1] as Line).end.set(g2[0], g2[1]);
          (gbEnt.primitives[2] as Line).start.set(g2[0], g2[1]);
          (gbEnt.primitives[2] as Line).end.set(g3[0], g3[1]);
          (gbEnt.primitives[3] as Line).start.set(g3[0], g3[1]);
          (gbEnt.primitives[3] as Line).end.set(g0[0], g0[1]);
        }

        // 2. Update Axes
        const o = project3D(0, 0, 0);
        const axX = project3D(3.1, 0, 0);
        const axY = project3D(0, 3.1, 0);
        const axZ = project3D(0, 0, 3.0);

        const axXEnt = parsed.entityMap.get('axis_x')?.primitives[0] as Arrow | Line | undefined;
        if (axXEnt) { axXEnt.start.set(o[0], o[1]); axXEnt.end.set(axX[0], axX[1]); }
        const axYEnt = parsed.entityMap.get('axis_y')?.primitives[0] as Arrow | Line | undefined;
        if (axYEnt) { axYEnt.start.set(o[0], o[1]); axYEnt.end.set(axY[0], axY[1]); }
        const axZEnt = parsed.entityMap.get('axis_z')?.primitives[0] as Arrow | Line | undefined;
        if (axZEnt) { axZEnt.start.set(o[0], o[1]); axZEnt.end.set(axZ[0], axZ[1]); }

        const lblX = parsed.entityMap.get('axis_x_label');
        if (lblX) lblX.transform.setPosition(axX[0] + 10, axX[1] + 8);
        const lblY = parsed.entityMap.get('axis_y_label');
        if (lblY) lblY.transform.setPosition(axY[0] - 12, axY[1] + 8);
        const lblZ = parsed.entityMap.get('axis_z_label');
        if (lblZ) lblZ.transform.setPosition(axZ[0], axZ[1] - 16);

        // 3. Update Surface Mesh Quads
        const meshEnt = parsed.entityMap.get('surface_mesh');
        if (meshEnt && meshEnt.primitives.length === 144) {
          const N = 12;
          const dx = 5.0 / N;
          const dy = 5.0 / N;
          let idx = 0;
          interface QuadSortItem {
            depth: number;
            pts: [number, number][];
            poly: Polygon;
          }
          const items: QuadSortItem[] = [];

          for (let i = 0; i < N; i++) {
            const x0 = -2.5 + i * dx;
            const x1 = x0 + dx;
            for (let j = 0; j < N; j++) {
              const y0 = -2.5 + j * dy;
              const y1 = y0 + dy;

              const z00 = Math.max(0.08, 1.35 + 0.75 * Math.sin(x0) * Math.cos(y0) + 0.3 * Math.cos(1.2 * x0));
              const z10 = Math.max(0.08, 1.35 + 0.75 * Math.sin(x1) * Math.cos(y0) + 0.3 * Math.cos(1.2 * x1));
              const z11 = Math.max(0.08, 1.35 + 0.75 * Math.sin(x1) * Math.cos(y1) + 0.3 * Math.cos(1.2 * x1));
              const z01 = Math.max(0.08, 1.35 + 0.75 * Math.sin(x0) * Math.cos(y1) + 0.3 * Math.cos(1.2 * x0));

              const p00 = project3D(x0, y0, z00);
              const p10 = project3D(x1, y0, z10);
              const p11 = project3D(x1, y1, z11);
              const p01 = project3D(x0, y1, z01);
              const avgDepth = (p00[2] + p10[2] + p11[2] + p01[2]) * 0.25;

              const poly = meshEnt.primitives[idx++] as Polygon;
              if (poly && poly.type === 'polygon') {
                items.push({
                  depth: avgDepth,
                  pts: [[p00[0], p00[1]], [p10[0], p10[1]], [p11[0], p11[1]], [p01[0], p01[1]]],
                  poly
                });
              }
            }
          }

          items.sort((a, b) => a.depth - b.depth);
          for (let k = 0; k < items.length; k++) {
            items[k].poly.setPoints(items[k].pts);
          }
        }

        // 4. Update Fubini Slicing Plane Polygon
        const fubEnt = parsed.entityMap.get('fubini_slice');
        if (fubEnt && fubEnt.primitives[0] && fubEnt.primitives[0].type === 'polygon') {
          const poly = fubEnt.primitives[0] as Polygon;
          const sPos = 0; // Center slice y = 0
          const NUM_SEGS = 16;
          const dS = 5.0 / NUM_SEGS;
          const pts: [number, number][] = [];
          const bLeft = project3D(-2.5, sPos, 0);
          const bRight = project3D(2.5, sPos, 0);
          pts.push([bRight[0], bRight[1]]);
          pts.push([bLeft[0], bLeft[1]]);
          for (let s = 0; s <= NUM_SEGS; s++) {
            const cx = -2.5 + s * dS;
            const cz = Math.max(0.08, 1.35 + 0.75 * Math.sin(cx) * Math.cos(sPos) + 0.3 * Math.cos(1.2 * cx));
            const pt = project3D(cx, sPos, cz);
            pts.push([pt[0], pt[1]]);
          }
          poly.setPoints(pts);
        }

        // 5. Update Cuboids (4x4 = 16 cuboids)
        const cdx = 5.0 / 4;
        const cdy = 5.0 / 4;
        for (let ci = 0; ci < 4; ci++) {
          const cx0 = -2.5 + ci * cdx;
          const cx1 = cx0 + cdx;
          const cxc = cx0 + cdx * 0.5;
          for (let cj = 0; cj < 4; cj++) {
            const cy0 = -2.5 + cj * cdy;
            const cy1 = cy0 + cdy;
            const cyc = cy0 + cdy * 0.5;
            const cz = Math.max(0.08, 1.35 + 0.75 * Math.sin(cxc) * Math.cos(cyc) + 0.3 * Math.cos(1.2 * cxc));
            const cubEnt = parsed.entityMap.get(`cuboid_${ci}_${cj}`);
            if (cubEnt && cubEnt.primitives.length >= 7) {
              const c0 = project3D(cx0, cy0, cz);
              const c1 = project3D(cx1, cy0, cz);
              const c2 = project3D(cx1, cy1, cz);
              const c3 = project3D(cx0, cy1, cz);

              const b0 = project3D(cx0, cy0, 0);
              const b1 = project3D(cx1, cy0, 0);
              const b2 = project3D(cx1, cy1, 0);

              (cubEnt.primitives[0] as Line).start.set(c0[0], c0[1]);
              (cubEnt.primitives[0] as Line).end.set(c1[0], c1[1]);
              (cubEnt.primitives[1] as Line).start.set(c1[0], c1[1]);
              (cubEnt.primitives[1] as Line).end.set(c2[0], c2[1]);
              (cubEnt.primitives[2] as Line).start.set(c2[0], c2[1]);
              (cubEnt.primitives[2] as Line).end.set(c3[0], c3[1]);
              (cubEnt.primitives[3] as Line).start.set(c3[0], c3[1]);
              (cubEnt.primitives[3] as Line).end.set(c0[0], c0[1]);

              (cubEnt.primitives[4] as Line).start.set(c0[0], c0[1]);
              (cubEnt.primitives[4] as Line).end.set(b0[0], b0[1]);
              (cubEnt.primitives[5] as Line).start.set(c1[0], c1[1]);
              (cubEnt.primitives[5] as Line).end.set(b1[0], b1[1]);
              (cubEnt.primitives[6] as Line).start.set(c2[0], c2[1]);
              (cubEnt.primitives[6] as Line).end.set(b2[0], b2[1]);
            }
          }
        }
      }

      active3DControls = new OrbitControls({
        camera: surfCamera,
        canvas,
        onChange: () => update3DScene()
      });
    }

    engine.start();
  } catch (err: any) {
    hudTitle.textContent = `Error: ${err.message}`;
    hudTitle.style.color = '#ef4444';
  }
}

loadAndRenderScene();
