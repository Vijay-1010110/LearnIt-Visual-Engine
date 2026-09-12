import { IRenderer, RenderStats } from './IRenderer';
import { Scene } from '../core/Scene';
import { Entity } from '../core/Entity';
import { Circle } from '../primitives/Circle';
import { Rectangle } from '../primitives/Rectangle';
import { Line } from '../primitives/Line';
import { Arrow } from '../primitives/Arrow';
import { TextLabel } from '../primitives/TextLabel';
import { Particles } from '../primitives/Particles';
import { Polygon } from '../primitives/Polygon';
import { PrimitiveRegistry } from '../primitives/PrimitiveRegistry';

// 2D vertex shader with 3x3 matrix transforms
const VS_SOURCE = `#version 300 es
in vec2 a_position;

uniform mat3 u_projection;
uniform mat3 u_model;

out vec2 v_uv;

void main() {
  v_uv = a_position;
  // Apply model matrix then projection matrix to get NDC
  vec3 worldPos = u_model * vec3(a_position, 1.0);
  vec3 clipPos = u_projection * worldPos;
  gl_Position = vec4(clipPos.xy, 0.0, 1.0);
}
`;

// Fragment shader supporting SDF shapes, textured quads (text), and rounded rects with smooth antialiasing
const FS_SOURCE = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec4 u_fillColor;
uniform vec4 u_strokeColor;
uniform float u_strokeWidth;
uniform int u_shapeType; // 0 = solid quad/triangle, 1 = circle SDF, 2 = textured quad (text), 3 = rounded rect SDF
uniform vec2 u_dimensions; // width, height for rects or radius for circle
uniform float u_cornerRadius;
uniform float u_opacity;

uniform sampler2D u_texture;

void main() {
  vec4 color = vec4(0.0);

  if (u_shapeType == 1) {
    // Circle SDF: v_uv ranges from -1 to 1
    float dist = length(v_uv);
    float delta = fwidth(dist);
    float alpha = 1.0 - smoothstep(1.0 - delta, 1.0 + delta, dist);

    if (u_strokeWidth > 0.0 && u_strokeColor.a > 0.0) {
      float innerR = 1.0 - (u_strokeWidth / (u_dimensions.x * 0.5));
      float strokeAlpha = smoothstep(innerR - delta, innerR + delta, dist) * alpha;
      vec4 fill = u_fillColor * (1.0 - smoothstep(innerR - delta, innerR + delta, dist));
      color = mix(fill, u_strokeColor, strokeAlpha);
    } else {
      color = u_fillColor * alpha;
    }
  } else if (u_shapeType == 2) {
    // Textured Quad for TextLabels and billboards (v_uv is [-1, 1], map to [0, 1])
    vec2 texCoord = vec2(v_uv.x * 0.5 + 0.5, v_uv.y * 0.5 + 0.5);
    color = texture(u_texture, texCoord);
  } else if (u_shapeType == 3) {
    // Rounded Rectangle SDF
    vec2 halfDim = u_dimensions * 0.5;
    vec2 p = abs(v_uv * halfDim) - halfDim + vec2(u_cornerRadius);
    float dist = length(max(p, 0.0)) + min(max(p.x, p.y), 0.0) - u_cornerRadius;
    float delta = fwidth(dist);
    float alpha = 1.0 - smoothstep(-delta, delta, dist);

    if (u_strokeWidth > 0.0 && u_strokeColor.a > 0.0) {
      float innerDist = dist + u_strokeWidth;
      float strokeAlpha = smoothstep(-delta, delta, innerDist) * alpha;
      vec4 fill = u_fillColor * (1.0 - smoothstep(-delta, delta, innerDist));
      color = mix(fill, u_strokeColor, strokeAlpha);
    } else {
      color = u_fillColor * alpha;
    }
  } else {
    // Standard solid quad, line, or polygon triangle
    color = u_fillColor;
  }

  color.a *= u_opacity;
  fragColor = color;
}
`;

interface CachedTextTexture {
  texture: WebGLTexture;
  width: number;
  height: number;
}

export class WebGLRenderer implements IRenderer {
  public readonly name = 'webgl';
  public readonly stats: RenderStats = {
    drawCalls: 0,
    primitiveCount: 0,
    frameTimeMs: 0
  };

  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private startTime = 0;

  public get devicePixelRatio(): number {
    return this.dpr;
  }

  // WebGL resources
  private program: WebGLProgram | null = null;
  private quadVao: WebGLVertexArrayObject | null = null;
  private quadVbo: WebGLBuffer | null = null;
  private polyVao: WebGLVertexArrayObject | null = null;
  private polyVbo: WebGLBuffer | null = null;

  // Text texture cache
  private textCache = new Map<string, CachedTextTexture>();

  // Uniform locations
  private uProjectionLoc: WebGLUniformLocation | null = null;
  private uModelLoc: WebGLUniformLocation | null = null;
  private uFillColorLoc: WebGLUniformLocation | null = null;
  private uStrokeColorLoc: WebGLUniformLocation | null = null;
  private uStrokeWidthLoc: WebGLUniformLocation | null = null;
  private uShapeTypeLoc: WebGLUniformLocation | null = null;
  private uDimensionsLoc: WebGLUniformLocation | null = null;
  private uCornerRadiusLoc: WebGLUniformLocation | null = null;
  private uOpacityLoc: WebGLUniformLocation | null = null;
  private uTextureLoc: WebGLUniformLocation | null = null;

  private fitScale = 1;
  private fitOffsetX = 0;
  private fitOffsetY = 0;

  public init(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false
    }) as WebGL2RenderingContext | null;

    if (!gl) {
      throw new Error(
        "WebGL 2.0 context could not be created on this canvas. " +
        "Ensure hardware acceleration is enabled in your browser settings."
      );
    }
    this.gl = gl;

    this.initShaders();
    this.initGeometry();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  private initShaders(): void {
    const gl = this.gl!;

    const vs = this.compileShader(gl.VERTEX_SHADER, VS_SOURCE);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, FS_SOURCE);

    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const err = gl.getProgramInfoLog(program);
      throw new Error(`Failed to link WebGL shader program: ${err}`);
    }

    this.program = program;

    // Retrieve uniform locations
    this.uProjectionLoc = gl.getUniformLocation(program, 'u_projection');
    this.uModelLoc = gl.getUniformLocation(program, 'u_model');
    this.uFillColorLoc = gl.getUniformLocation(program, 'u_fillColor');
    this.uStrokeColorLoc = gl.getUniformLocation(program, 'u_strokeColor');
    this.uStrokeWidthLoc = gl.getUniformLocation(program, 'u_strokeWidth');
    this.uShapeTypeLoc = gl.getUniformLocation(program, 'u_shapeType');
    this.uDimensionsLoc = gl.getUniformLocation(program, 'u_dimensions');
    this.uCornerRadiusLoc = gl.getUniformLocation(program, 'u_cornerRadius');
    this.uOpacityLoc = gl.getUniformLocation(program, 'u_opacity');
    this.uTextureLoc = gl.getUniformLocation(program, 'u_texture');
  }

  private compileShader(type: number, source: string): WebGLShader {
    const gl = this.gl!;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compilation error: ${info}`);
    }
    return shader;
  }

  private initGeometry(): void {
    const gl = this.gl!;

    // 1. Static Quad VAO (covering [-1, -1] to [1, 1])
    this.quadVao = gl.createVertexArray();
    gl.bindVertexArray(this.quadVao);

    const quadVertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1
    ]);

    this.quadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

    const aPosLoc = gl.getAttribLocation(this.program!, 'a_position');
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    // 2. Dynamic Polygon / Mesh VAO
    this.polyVao = gl.createVertexArray();
    gl.bindVertexArray(this.polyVao);

    this.polyVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.polyVbo);
    gl.bufferData(gl.ARRAY_BUFFER, 4096 * 4, gl.DYNAMIC_DRAW);

    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);
  }

  public resize(width: number, height: number, dpr = window.devicePixelRatio || 1): void {
    this.width = width;
    this.height = height;
    this.dpr = dpr;

    if (!this.canvas || !this.gl) return;

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);

    if (this.canvas.style.position !== 'absolute') {
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
    }

    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  public beginFrame(clearColor?: string): void {
    this.startTime = performance.now();
    this.stats.drawCalls = 0;
    this.stats.primitiveCount = 0;

    const gl = this.gl;
    if (!gl) return;

    if (clearColor) {
      const rgba = this.hexToRgba(clearColor);
      gl.clearColor(rgba[0], rgba[1], rgba[2], rgba[3]);
      gl.clear(gl.COLOR_BUFFER_BIT);
    } else {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    gl.useProgram(this.program);
    gl.bindVertexArray(this.quadVao);

    // Build default 2D orthographic projection matrix:
    const w = this.width;
    const h = this.height;
    const proj = new Float32Array([
      2 / w,  0,       0,
      0,     -2 / h,   0,
     -1,      1,       1
    ]);
    gl.uniformMatrix3fv(this.uProjectionLoc, false, proj);
  }

  public renderScene(scene: Scene): void {
    const gl = this.gl;
    if (!gl) return;

    // Compute aspect-ratio fit scale and centering offsets for virtual scene dimensions
    if (scene.width > 0 && scene.height > 0 && this.width > 0 && this.height > 0) {
      const scaleX = this.width / scene.width;
      const scaleY = this.height / scene.height;
      this.fitScale = Math.min(scaleX, scaleY);
      this.fitOffsetX = (this.width - scene.width * this.fitScale) / 2;
      this.fitOffsetY = (this.height - scene.height * this.fitScale) / 2;
    } else {
      this.fitScale = 1;
      this.fitOffsetX = 0;
      this.fitOffsetY = 0;
    }

    // Update projection matrix uniform with fit scaling and offset
    if (this.program && this.uProjectionLoc) {
      const w = this.width;
      const h = this.height;
      const scale = this.fitScale;
      const ox = this.fitOffsetX;
      const oy = this.fitOffsetY;

      const proj = new Float32Array([
        2 * scale / w,         0,                    0,
        0,                    -2 * scale / h,        0,
        2 * ox / w - 1,        1 - 2 * oy / h,       1
      ]);
      gl.uniformMatrix3fv(this.uProjectionLoc, false, proj);
    }

    scene.update(0);
    this.renderEntity(scene.root);
  }

  private renderEntity(entity: Entity): void {
    if (!entity.visible || entity.computedOpacity <= 0) return;

    for (const prim of entity.primitives) {
      if (!prim.visible) continue;
      this.drawPrimitive(prim, entity);
      this.stats.primitiveCount++;
    }

    for (const child of entity.children) {
      this.renderEntity(child);
    }
  }

  private createTextTexture(text: TextLabel, effectiveFontSize?: number, f: number = 1): CachedTextTexture | null {
    const gl = this.gl;
    if (!gl || typeof document === 'undefined') return null;

    const offscreen = document.createElement('canvas');
    const ctx = offscreen.getContext('2d');
    if (!ctx) return null;

    const effSize = effectiveFontSize ?? text.fontSize;
    const fontScaleFactor = effSize / text.fontSize;
    const fontStr = `${text.fontWeight} ${effSize}px ${text.fontFamily}`;

    ctx.font = fontStr;
    const metrics = ctx.measureText(text.text);
    const pad = text.padding * fontScaleFactor;
    const textW = Math.ceil(metrics.width);
    const textH = Math.ceil(effSize * 1.3);
    const virtualW = textW + pad * 2;
    const virtualH = textH + pad * 2;

    // High-DPI crisp rasterization mapped to physical screen pixels:
    const dpr = this.dpr || 1;
    const renderScale = Math.max(1, f * dpr);
    const pixelW = Math.max(1, Math.ceil(virtualW * renderScale));
    const pixelH = Math.max(1, Math.ceil(virtualH * renderScale));

    offscreen.width = pixelW;
    offscreen.height = pixelH;

    ctx.scale(renderScale, renderScale);
    ctx.font = fontStr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (text.background) {
      ctx.fillStyle = text.background;
      const cornerRadius = text.cornerRadius * fontScaleFactor;
      if (cornerRadius > 0 && typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(0, 0, virtualW, virtualH, cornerRadius);
        ctx.fill();
      } else {
        ctx.fillRect(0, 0, virtualW, virtualH);
      }
    }

    ctx.fillStyle = text.fill?.color ?? '#ffffff';
    ctx.fillText(text.text, virtualW * 0.5, virtualH * 0.5);

    const texture = gl.createTexture();
    if (!texture) return null;

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    return { texture, width: virtualW, height: virtualH };
  }

  private drawPrimitive(primitive: any, entity: Entity): void {
    const gl = this.gl;
    if (!gl) return;

    const worldMat = entity.transform.worldMatrix.data;
    gl.uniform1f(this.uOpacityLoc, entity.computedOpacity);

    switch (primitive.type) {
      case 'circle': {
        const circle = primitive as Circle;
        const r = circle.radius;

        const model = new Float32Array(worldMat);
        model[0] *= r; model[1] *= r;
        model[3] *= r; model[4] *= r;

        gl.bindVertexArray(this.quadVao);
        gl.uniformMatrix3fv(this.uModelLoc, false, model);
        gl.uniform1i(this.uShapeTypeLoc, 1); // Circle SDF
        gl.uniform2f(this.uDimensionsLoc, r * 2, r * 2);

        if (circle.fill) {
          gl.uniform4fv(this.uFillColorLoc, this.hexToRgba(circle.fill.color));
        } else {
          gl.uniform4f(this.uFillColorLoc, 0, 0, 0, 0);
        }

        if (circle.stroke) {
          gl.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(circle.stroke.color));
          gl.uniform1f(this.uStrokeWidthLoc, circle.stroke.width);
        } else {
          gl.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0);
          gl.uniform1f(this.uStrokeWidthLoc, 0);
        }

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        this.stats.drawCalls++;
        break;
      }

      case 'rectangle': {
        const rect = primitive as Rectangle;
        const halfW = rect.width * 0.5;
        const halfH = rect.height * 0.5;

        const ax = (0.5 - rect.anchor.x) * rect.width;
        const ay = (0.5 - rect.anchor.y) * rect.height;

        const model = new Float32Array(worldMat);
        const base0 = model[0];
        const base1 = model[1];
        const base3 = model[3];
        const base4 = model[4];
        const base6 = model[6];
        const base7 = model[7];

        model[0] = base0 * halfW;
        model[1] = base1 * halfW;
        model[3] = base3 * halfH;
        model[4] = base4 * halfH;
        model[6] = base0 * ax + base3 * ay + base6;
        model[7] = base1 * ax + base4 * ay + base7;

        gl.bindVertexArray(this.quadVao);
        gl.uniformMatrix3fv(this.uModelLoc, false, model);

        const hasCornerRadius = (rect.cornerRadius || 0) > 0;
        gl.uniform1i(this.uShapeTypeLoc, hasCornerRadius ? 3 : 0);
        gl.uniform2f(this.uDimensionsLoc, rect.width, rect.height);
        gl.uniform1f(this.uCornerRadiusLoc, rect.cornerRadius || 0);

        if (rect.fill) {
          gl.uniform4fv(this.uFillColorLoc, this.hexToRgba(rect.fill.color));
        } else {
          gl.uniform4f(this.uFillColorLoc, 0, 0, 0, 0);
        }

        if (rect.stroke) {
          gl.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(rect.stroke.color));
          gl.uniform1f(this.uStrokeWidthLoc, rect.stroke.width);
        } else {
          gl.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0);
          gl.uniform1f(this.uStrokeWidthLoc, 0);
        }

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        this.stats.drawCalls++;
        break;
      }

      case 'line': {
        const line = primitive as Line;
        const x0 = line.start.x;
        const y0 = line.start.y;
        const x1 = line.end.x;
        const y1 = line.end.y;

        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) break;

        const angle = Math.atan2(dy, dx);
        const midX = (x0 + x1) * 0.5;
        const midY = (y0 + y1) * 0.5;
        const halfLen = len * 0.5;
        const halfWidth = (line.stroke?.width ?? 2) * 0.5;

        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const m0 = cos * halfLen;
        const m1 = sin * halfLen;
        const m3 = -sin * halfWidth;
        const m4 = cos * halfWidth;

        const w = worldMat;
        const model = new Float32Array([
          w[0] * m0 + w[3] * m1,
          w[1] * m0 + w[4] * m1,
          0,
          w[0] * m3 + w[3] * m4,
          w[1] * m3 + w[4] * m4,
          0,
          w[0] * midX + w[3] * midY + w[6],
          w[1] * midX + w[4] * midY + w[7],
          1
        ]);

        gl.bindVertexArray(this.quadVao);
        gl.uniformMatrix3fv(this.uModelLoc, false, model);
        gl.uniform1i(this.uShapeTypeLoc, 0); // Solid quad
        gl.uniform2f(this.uDimensionsLoc, len, halfWidth * 2);

        const color = this.hexToRgba(line.stroke?.color ?? '#38bdf8');
        gl.uniform4fv(this.uFillColorLoc, color);
        gl.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0);
        gl.uniform1f(this.uStrokeWidthLoc, 0);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        this.stats.drawCalls++;
        break;
      }

      case 'arrow': {
        const arrow = primitive as Arrow;
        const x0 = arrow.start.x;
        const y0 = arrow.start.y;
        const x1 = arrow.end.x;
        const y1 = arrow.end.y;

        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) break;

        const color = this.hexToRgba(arrow.stroke?.color ?? '#f59e0b');
        const arrowWidth = arrow.stroke?.width ?? 3;
        const halfWidth = arrowWidth * 0.5;
        const angle = Math.atan2(dy, dx);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const hLen = Math.min(len * 0.5, arrow.headLength);
        const shaftLen = Math.max(0, len - hLen * (arrow.doubleHeaded ? 2 : 1));
        const shaftMidX = arrow.doubleHeaded ? (x0 + x1) * 0.5 : (x0 + (x1 - cos * hLen)) * 0.5;
        const shaftMidY = arrow.doubleHeaded ? (y0 + y1) * 0.5 : (y0 + (y1 - sin * hLen)) * 0.5;

        gl.bindVertexArray(this.quadVao);
        gl.uniform1i(this.uShapeTypeLoc, 0);
        gl.uniform4fv(this.uFillColorLoc, color);
        gl.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0);
        gl.uniform1f(this.uStrokeWidthLoc, 0);

        if (shaftLen > 0) {
          const m0 = cos * shaftLen * 0.5;
          const m1 = sin * shaftLen * 0.5;
          const m3 = -sin * halfWidth;
          const m4 = cos * halfWidth;
          const w = worldMat;
          const model = new Float32Array([
            w[0] * m0 + w[3] * m1,
            w[1] * m0 + w[4] * m1,
            0,
            w[0] * m3 + w[3] * m4,
            w[1] * m3 + w[4] * m4,
            0,
            w[0] * shaftMidX + w[3] * shaftMidY + w[6],
            w[1] * shaftMidX + w[4] * shaftMidY + w[7],
            1
          ]);
          gl.uniformMatrix3fv(this.uModelLoc, false, model);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          this.stats.drawCalls++;
        }

        // Arrowhead triangle
        const hAngle = arrow.headAngle;
        const p1x = x1 - hLen * Math.cos(angle - hAngle);
        const p1y = y1 - hLen * Math.sin(angle - hAngle);
        const p2x = x1 - hLen * Math.cos(angle + hAngle);
        const p2y = y1 - hLen * Math.sin(angle + hAngle);

        const headVerts = new Float32Array([
          x1, y1,
          p1x, p1y,
          p2x, p2y
        ]);

        gl.bindVertexArray(this.polyVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.polyVbo);
        gl.bufferData(gl.ARRAY_BUFFER, headVerts, gl.DYNAMIC_DRAW);
        gl.uniformMatrix3fv(this.uModelLoc, false, worldMat);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        this.stats.drawCalls++;

        if (arrow.doubleHeaded) {
          const sp1x = x0 + hLen * Math.cos(angle - hAngle);
          const sp1y = y0 + hLen * Math.sin(angle - hAngle);
          const sp2x = x0 + hLen * Math.cos(angle + hAngle);
          const sp2y = y0 + hLen * Math.sin(angle + hAngle);
          const head2Verts = new Float32Array([
            x0, y0,
            sp1x, sp1y,
            sp2x, sp2y
          ]);
          gl.bufferData(gl.ARRAY_BUFFER, head2Verts, gl.DYNAMIC_DRAW);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          this.stats.drawCalls++;
        }
        break;
      }

      case 'polygon': {
        const poly = primitive as Polygon;
        const pts = poly.points;
        if (!pts || pts.length < 3) break;

        const numTris = pts.length - 2;
        const vertArray = new Float32Array(numTris * 6);
        let vIdx = 0;

        const p0x = (pts[0] as any).x !== undefined ? (pts[0] as any).x : (pts[0] as any)[0];
        const p0y = (pts[0] as any).y !== undefined ? (pts[0] as any).y : (pts[0] as any)[1];

        for (let i = 1; i < pts.length - 1; i++) {
          const pAx = (pts[i] as any).x !== undefined ? (pts[i] as any).x : (pts[i] as any)[0];
          const pAy = (pts[i] as any).y !== undefined ? (pts[i] as any).y : (pts[i] as any)[1];
          const pBx = (pts[i + 1] as any).x !== undefined ? (pts[i + 1] as any).x : (pts[i + 1] as any)[0];
          const pBy = (pts[i + 1] as any).y !== undefined ? (pts[i + 1] as any).y : (pts[i + 1] as any)[1];

          vertArray[vIdx++] = p0x; vertArray[vIdx++] = p0y;
          vertArray[vIdx++] = pAx; vertArray[vIdx++] = pAy;
          vertArray[vIdx++] = pBx; vertArray[vIdx++] = pBy;
        }

        gl.bindVertexArray(this.polyVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.polyVbo);
        gl.bufferData(gl.ARRAY_BUFFER, vertArray, gl.DYNAMIC_DRAW);

        gl.uniformMatrix3fv(this.uModelLoc, false, worldMat);
        gl.uniform1i(this.uShapeTypeLoc, 0); // Solid
        gl.uniform1f(this.uOpacityLoc, entity.computedOpacity * (poly.opacity ?? 1.0));

        if (poly.fill) {
          gl.uniform4fv(this.uFillColorLoc, this.hexToRgba(poly.fill.color));
          gl.drawArrays(gl.TRIANGLES, 0, numTris * 3);
          this.stats.drawCalls++;
        }

        // Stroke perimeter lines
        if (poly.stroke) {
          const strokeColor = this.hexToRgba(poly.stroke.color);
          const strokeWidth = poly.stroke.width || 1;
          const halfW = strokeWidth * 0.5;

          gl.bindVertexArray(this.quadVao);
          gl.uniform4fv(this.uFillColorLoc, strokeColor);

          for (let i = 0; i < pts.length; i++) {
            const nextI = (i + 1) % pts.length;
            const x0 = (pts[i] as any).x !== undefined ? (pts[i] as any).x : (pts[i] as any)[0];
            const y0 = (pts[i] as any).y !== undefined ? (pts[i] as any).y : (pts[i] as any)[1];
            const x1 = (pts[nextI] as any).x !== undefined ? (pts[nextI] as any).x : (pts[nextI] as any)[0];
            const y1 = (pts[nextI] as any).y !== undefined ? (pts[nextI] as any).y : (pts[nextI] as any)[1];

            const dx = x1 - x0;
            const dy = y1 - y0;
            const segLen = Math.hypot(dx, dy);
            if (segLen < 1e-4) continue;

            const angle = Math.atan2(dy, dx);
            const m0 = Math.cos(angle) * segLen * 0.5;
            const m1 = Math.sin(angle) * segLen * 0.5;
            const m3 = -Math.sin(angle) * halfW;
            const m4 = Math.cos(angle) * halfW;
            const midX = (x0 + x1) * 0.5;
            const midY = (y0 + y1) * 0.5;

            const w = worldMat;
            const model = new Float32Array([
              w[0] * m0 + w[3] * m1,
              w[1] * m0 + w[4] * m1,
              0,
              w[0] * m3 + w[3] * m4,
              w[1] * m3 + w[4] * m4,
              0,
              w[0] * midX + w[3] * midY + w[6],
              w[1] * midX + w[4] * midY + w[7],
              1
            ]);

            gl.uniformMatrix3fv(this.uModelLoc, false, model);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            this.stats.drawCalls++;
          }
        }
        break;
      }

      case 'text': {
        const text = primitive as TextLabel;
        if (!text.text) break;

        const m = entity.transform.worldMatrix.data;
        const entityScale = Math.hypot(m[0], m[1]) || 1;
        const f = (this.fitScale || 1) * entityScale;

        // Dynamic cross-screen legibility compensation:
        // Ensures labels never shrink below readable threshold (12px) on mobile
        // while perfectly maintaining exact authored size on desktop (f >= 1.0)
        let effectiveFontSize = text.fontSize;
        if (text.responsive !== false && f > 0 && f < 1.0) {
          const minFloor = text.minScreenFontSize ?? Math.max(11, Math.min(12.5, text.fontSize * 0.85));
          const targetScreenSize = Math.max(minFloor, text.fontSize * Math.pow(f, 0.25));
          effectiveFontSize = targetScreenSize / f;
        }

        const scaleBucket = Math.round(f * 100);
        const key = `${text.text}_${text.fontSize}_${text.fontWeight}_${text.fontFamily}_${text.fill?.color}_${text.background}_${text.padding}_${text.cornerRadius}_${scaleBucket}`;
        let cached: CachedTextTexture | null | undefined = this.textCache.get(key);
        if (!cached) {
          cached = this.createTextTexture(text, effectiveFontSize, f);
          if (cached) {
            this.textCache.set(key, cached);
          }
        }
        if (!cached) break;

        const halfW = cached.width * 0.5;
        const halfH = cached.height * 0.5;

        let offsetX = 0;
        if (text.align === 'left') offsetX = halfW;
        else if (text.align === 'right') offsetX = -halfW;

        let offsetY = 0;
        if (text.baseline === 'top') offsetY = halfH;
        else if (text.baseline === 'bottom' || text.baseline === 'alphabetic') offsetY = -halfH;

        const model = new Float32Array(worldMat);
        const base0 = model[0];
        const base1 = model[1];
        const base3 = model[3];
        const base4 = model[4];
        const base6 = model[6];
        const base7 = model[7];

        model[0] = base0 * halfW;
        model[1] = base1 * halfW;
        model[3] = base3 * halfH;
        model[4] = base4 * halfH;
        model[6] = base0 * offsetX + base3 * offsetY + base6;
        model[7] = base1 * offsetX + base4 * offsetY + base7;

        gl.bindVertexArray(this.quadVao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, cached.texture);
        gl.uniform1i(this.uTextureLoc, 0);

        gl.uniformMatrix3fv(this.uModelLoc, false, model);
        gl.uniform1i(this.uShapeTypeLoc, 2); // Textured quad
        gl.uniform2f(this.uDimensionsLoc, cached.width, cached.height);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        this.stats.drawCalls++;
        break;
      }

      case 'particles': {
        const p = primitive as Particles;
        const count = p.count;
        const pos = p.positions;
        const r = p.radius;
        const color = this.hexToRgba(p.fill?.color ?? '#38bdf8');

        gl.bindVertexArray(this.quadVao);
        gl.uniform1i(this.uShapeTypeLoc, 1); // Circle SDF
        gl.uniform2f(this.uDimensionsLoc, r * 2, r * 2);
        gl.uniform4fv(this.uFillColorLoc, color);
        gl.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0);
        gl.uniform1f(this.uStrokeWidthLoc, 0);

        const model = new Float32Array(worldMat);
        const base0 = model[0];
        const base1 = model[1];
        const base3 = model[3];
        const base4 = model[4];
        const base6 = model[6];
        const base7 = model[7];

        for (let i = 0; i < count; i++) {
          const idx = i * 2;
          const px = pos[idx];
          const py = pos[idx + 1];

          model[0] = base0 * r;
          model[1] = base1 * r;
          model[3] = base3 * r;
          model[4] = base4 * r;
          model[6] = base0 * px + base3 * py + base6;
          model[7] = base1 * px + base4 * py + base7;

          gl.uniformMatrix3fv(this.uModelLoc, false, model);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          this.stats.drawCalls++;
        }
        break;
      }

      default: {
        const handler = PrimitiveRegistry.getDrawHandler(primitive.type);
        if (handler && typeof (primitive as any).draw === 'function') {
          // Extension hook
        }
        break;
      }
    }
  }

  private hexToRgba(colorStr: string): Float32Array {
    if (!colorStr || colorStr === 'transparent') {
      return new Float32Array([0, 0, 0, 0]);
    }
    const str = colorStr.trim();
    if (str.startsWith('#')) {
      let c = str.slice(1);
      if (c.length === 3) {
        c = c.split('').map(x => x + x).join('');
      } else if (c.length === 4) {
        c = c.split('').map(x => x + x).join('');
      }
      if (c.length === 6) {
        const num = parseInt(c, 16);
        const r = ((num >> 16) & 255) / 255;
        const g = ((num >> 8) & 255) / 255;
        const b = (num & 255) / 255;
        return new Float32Array([r, g, b, 1.0]);
      } else if (c.length === 8) {
        const num = parseInt(c, 16);
        const r = ((num >> 24) & 255) / 255;
        const g = ((num >> 16) & 255) / 255;
        const b = (num & 255) / 255;
        const a = (num & 255) / 255;
        return new Float32Array([r, g, b, a]);
      }
    } else if (str.startsWith('rgba(') || str.startsWith('rgb(')) {
      const match = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
      if (match) {
        const r = parseFloat(match[1]) / 255;
        const g = parseFloat(match[2]) / 255;
        const b = parseFloat(match[3]) / 255;
        const a = match[4] !== undefined ? parseFloat(match[4]) : 1.0;
        return new Float32Array([r, g, b, a]);
      }
    }
    return new Float32Array([0, 0, 0, 0]);
  }

  public endFrame(): void {
    this.stats.frameTimeMs = performance.now() - this.startTime;
  }

  public dispose(): void {
    const gl = this.gl;
    if (gl) {
      if (this.quadVbo) gl.deleteBuffer(this.quadVbo);
      if (this.quadVao) gl.deleteVertexArray(this.quadVao);
      if (this.polyVbo) gl.deleteBuffer(this.polyVbo);
      if (this.polyVao) gl.deleteVertexArray(this.polyVao);
      if (this.program) gl.deleteProgram(this.program);

      for (const cached of this.textCache.values()) {
        gl.deleteTexture(cached.texture);
      }
      this.textCache.clear();
    }
    this.gl = null;
    this.canvas = null;
  }
}
