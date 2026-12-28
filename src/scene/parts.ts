import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PIN_MAX, PINS, pinHeights } from '@/domain/seal';
import { currentTheme, type Theme } from '@/theme/theme';
import { Springs } from './springs';

/** Copper turns green with age: the seal is fresh copper, the mould is its patina. */
export const COLORS = {
  ink: '#141b1a',
  block: '#aeb5b4',
  plate: '#e6e9e7',
  seal: '#dd8d63',
  mould: '#5f9482',
};

export type ThemeRole = 'void';

const SCENE_THEME: Record<Theme, {
  void: string;
  hemiGround: string;
  shadow: string;
  shadowOpacity: (base: number) => number;
}> = {
  light: { void: '#262d2c', hemiGround: '#9aa3a0', shadow: '#0d1614', shadowOpacity: (base) => base + 0.12 },
  dark: { void: '#333b39', hemiGround: '#3a4542', shadow: '#000000', shadowOpacity: (base) => base + 0.35 },
};

type ThemeEntry =
  | { kind: 'material'; target: THREE.MeshStandardMaterial; role: ThemeRole }
  | { kind: 'shadow'; target: THREE.ShadowMaterial; baseOpacity: number }
  | { kind: 'hemi'; target: THREE.HemisphereLight };

const themedEntries = new Map<THREE.Material | THREE.Object3D, ThemeEntry>();

function paintEntry(entry: ThemeEntry, theme: Theme) {
  const palette = SCENE_THEME[theme];
  if (entry.kind === 'material') {
    entry.target.color.set(palette[entry.role]);
  } else if (entry.kind === 'shadow') {
    entry.target.color.set(palette.shadow);
    entry.target.opacity = palette.shadowOpacity(entry.baseOpacity);
  } else {
    entry.target.groundColor.set(palette.hemiGround);
  }
}

export function themed<T extends THREE.MeshStandardMaterial>(material: T, role: ThemeRole): T {
  const entry: ThemeEntry = { kind: 'material', target: material, role };
  themedEntries.set(material, entry);
  paintEntry(entry, currentTheme());
  return material;
}

export function untheme(target: THREE.Material | THREE.Object3D) {
  themedEntries.delete(target);
}

export function applySceneTheme(theme: Theme) {
  for (const entry of themedEntries.values()) paintEntry(entry, theme);
}

/** Pin pitch, and how far one digit moves a pin. */
export const CELL = 0.25;
export const STEP = 0.045;
export const PLATE = CELL * 8;
export const REACH = PIN_MAX * STEP;
const PIN_LENGTH = REACH + 0.2;

let grain: THREE.Texture | null = null;
/** Fine blasted finish: breaks up reflections the way real metal does. */
function getGrain() {
  if (grain) return grain;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  const image = c.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 176 + Math.random() * 79;
    image.data.set([v, v, v, 255], i * 4);
  }
  c.putImageData(image, 0, 0);
  // A few long faint strokes, as left by the tool.
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgb(255 255 255 / ${Math.random() * 0.12})`;
    c.fillRect(0, Math.random() * size, size, 1);
  }
  grain = new THREE.CanvasTexture(canvas);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(2, 2);
  grain.anisotropy = 8;
  return grain;
}

export const metal = (color: string, roughness = 0.46, metalness = 0.82) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, roughnessMap: getGrain(), bumpMap: getGrain(), bumpScale: 0.12 });

export const steel = () => metal(COLORS.block, 0.4, 1);
export const copper = () => metal(COLORS.seal, 0.3, 1);
export const patina = () => metal('#4a7c6c', 0.5, 0.85);
/** Dark anodised trim. Follows the theme so it never sinks into a dark page. */
export const graphite = () => themed(metal('#262d2c', 0.48, 0.7), 'void');
export const enamel = () => new THREE.MeshStandardMaterial({ color: COLORS.plate, roughness: 0.55, metalness: 0.05 });

/**
 * No machined face is perfectly flat. Leaning the normals a little towards the
 * edges lets reflections slide across it, which is what reads as metal.
 */
function crown(geometry: THREE.BufferGeometry, w: number, h: number, d: number, amount: number) {
  const { position, normal } = geometry.attributes as Record<string, THREE.BufferAttribute>;
  const n = new THREE.Vector3();
  for (let i = 0; i < position!.count; i++) {
    n.set(
      normal!.getX(i) + (position!.getX(i) / w) * 2 * amount,
      normal!.getY(i) + (position!.getY(i) / h) * 2 * amount,
      normal!.getZ(i) + (position!.getZ(i) / d) * 2 * amount,
    ).normalize();
    normal!.setXYZ(i, n.x, n.y, n.z);
  }
  return geometry;
}

export const rounded = (w: number, h: number, d: number, radius: number, segments = 3, amount = 0.14) =>
  crown(new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, w / 2.1, h / 2.1, d / 2.1)), w, h, d, amount);

export function solid(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export const box = (w: number, h: number, d: number, material: THREE.Material, radius = 0.02) => solid(rounded(w, h, d, radius), material);

export function merge(list: THREE.BufferGeometry[]) {
  const flat = list.map((g) => (g.index ? g.toNonIndexed() : g));
  return mergeGeometries(flat)!;
}

/** One shape made of boxes: [width, height, depth, x, y, z]. */
export const boxes = (list: [number, number, number, number, number, number][], radius = 0.01) =>
  merge(list.map(([w, h, d, x, y, z]) => rounded(w, h, d, radius, 2).translate(x, y, z)));

/** A ring of four bars that frames a square opening and faces +z. */
export const bezel = (inner: number, width: number, height: number) => {
  const outer = inner + width * 2, mid = (inner + width) / 2;
  return boxes([
    [outer, width, height, 0, mid, height / 2], [outer, width, height, 0, -mid, height / 2],
    [width, inner, height, mid, 0, height / 2], [width, inner, height, -mid, 0, height / 2],
  ], 0.012);
};

/** Socket screws at the given points of a face that looks along +z. */
export function screws(points: [number, number][], radius: number, head: THREE.Material, socket: THREE.Material) {
  const group = new THREE.Group();
  const turn = (g: THREE.BufferGeometry, x: number, y: number, z: number) => g.rotateX(Math.PI / 2).translate(x, y, z);
  group.add(
    solid(merge(points.map(([x, y]) => turn(new THREE.CylinderGeometry(radius * 0.92, radius, radius * 0.5, 28), x, y, radius * 0.25))), head),
    solid(merge(points.map(([x, y], i) => turn(new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, 0.004, 6).rotateY(i * 0.7), x, y, radius * 0.5 + 0.002))), socket),
  );
  return group;
}

export const corners = (x: number, y: number): [number, number][] => [[-x, -y], [x, -y], [-x, y], [x, y]];

/**
 * A machined block: three sections clamped over a dark core, so the grooves
 * between them are real gaps. `axis` is the direction the sections follow.
 */
export function casing(w: number, h: number, d: number, axis: 'x' | 'z', body: THREE.Material, core: THREE.Material, cap = 0.2) {
  const long = axis === 'x' ? w : d;
  const groove = Math.min(0.035, long * 0.03), inset = Math.min(0.07, Math.min(w, h, d) * 0.06);
  const end = long * cap, middle = long - 2 * (end + groove);
  const part = (length: number, at: number) => (axis === 'x' ? rounded(length, h, d, 0.028).translate(at, 0, 0) : rounded(w, h, length, 0.028).translate(0, 0, at));
  const group = new THREE.Group();
  group.add(
    solid(merge([part(end, (end - long) / 2), part(middle, 0), part(end, (long - end) / 2)]), body),
    solid(axis === 'x' ? new THREE.BoxGeometry(w - 0.1, h - inset, d - inset) : new THREE.BoxGeometry(w - inset, h - inset, d - 0.1), core),
  );
  return group;
}

export function light(scene: THREE.Scene, reach: number, sky = '#ffffff', floor?: string) {
  const sun = new THREE.DirectionalLight('#fff3e2', 2.1);
  sun.position.set(-reach * 0.6, reach * 1.5, reach * 1.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 5 });
  // Straight from above and very blurred: darkens the line where things touch the table.
  const top = new THREE.DirectionalLight('#eef4ff', 0.7);
  top.position.set(0, reach * 1.6, 0.01);
  top.castShadow = true;
  top.shadow.mapSize.set(256, 256);
  top.shadow.bias = -0.002;
  top.shadow.normalBias = 0.05;
  top.shadow.radius = 3;
  Object.assign(top.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 4 });
  const theme = currentTheme();
  const hemi = new THREE.HemisphereLight(sky, floor ?? SCENE_THEME[theme].hemiGround, 0.35);
  if (!floor) themedEntries.set(hemi, { kind: 'hemi', target: hemi });
  scene.add(sun, sun.target, top, top.target, hemi);
  return sun;
}

export function floor(scene: THREE.Scene, y: number, opacity = 0.2) {
  const material = new THREE.ShadowMaterial({ color: COLORS.ink, opacity });
  const entry: ThemeEntry = { kind: 'shadow', target: material, baseOpacity: opacity };
  themedEntries.set(material, entry);
  paintEntry(entry, currentTheme());
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

let digitAtlas: THREE.Texture | null = null;
function getDigitAtlas() {
  if (digitAtlas) return digitAtlas;
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const c = canvas.getContext('2d')!;
  c.font = "700 92px 'Atkinson Hyperlegible Next Variable', sans-serif";
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  // A light lower edge under the dark figure reads as engraving.
  for (const [color, drop] of [['rgb(255 226 204 / 0.75)', 3], ['#1c0e07', 0]] as const) {
    c.fillStyle = color;
    for (let i = 0; i < 16; i++) c.fillText(i.toString(16), i * 128 + 64 + drop * 0.5, 68 + drop);
  }
  digitAtlas = new THREE.CanvasTexture(canvas);
  digitAtlas.colorSpace = THREE.SRGBColorSpace;
  digitAtlas.anisotropy = 8;
  return digitAtlas;
}

/** Pins lose light towards the plate, where their neighbours cover them. */
export function pinMetal(color: string, roughness = 0.3, metalness = 0.97) {
  const material = metal(color, roughness, metalness);
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vRise;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n// The end of a pin faces the light, however low it sits.\nvRise = (instanceMatrix * vec4(position, 1.0)).z + step(0.6, normal.z) * 0.3;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vRise;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.3, 1.0, smoothstep(-0.02, 0.34, vRise));');
  };
  return material;
}

/**
 * Sixty-four pins that slide through a face. The group looks along +z and its
 * origin sits on the face. With `mirror`, columns run the other way, which is what
 * a mould facing the plate needs.
 */
export class PinPlate {
  readonly group = new THREE.Group();
  readonly heights = new Springs(PINS, 210, 20);
  readonly pins: THREE.InstancedMesh;
  private readonly digits?: THREE.InstancedMesh;
  private readonly digitValues?: THREE.InstancedBufferAttribute;
  private readonly matrix = new THREE.Matrix4();
  private readonly tint = new THREE.Color();

  constructor(color: string, private readonly options: { mirror?: boolean; digits?: boolean } = {}) {
    const side = CELL * 0.92;
    this.pins = new THREE.InstancedMesh(rounded(side, side, PIN_LENGTH, 0.014, 2, 0.24), pinMetal(color), PINS);
    this.pins.castShadow = this.pins.receiveShadow = true;
    this.pins.frustumCulled = false;
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(PLATE + 0.02, PLATE + 0.02), new THREE.MeshStandardMaterial({ color: '#0c1110', roughness: 0.9 }));
    bed.position.z = 0.004;
    this.group.add(bed, this.pins);
    if (options.digits) {
      const plane = new THREE.PlaneGeometry(CELL * 0.8, CELL * 0.8);
      this.digitValues = new THREE.InstancedBufferAttribute(new Float32Array(PINS), 1);
      plane.setAttribute('digit', this.digitValues);
      const material = new THREE.MeshBasicMaterial({ map: getDigitAtlas(), transparent: true, depthWrite: false });
      material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float digit;')
          .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x + digit) / 16.0, uv.y);');
      };
      this.digits = new THREE.InstancedMesh(plane, material, PINS);
      this.digits.frustumCulled = false;
      this.group.add(this.digits);
    }
    this.place();
  }

  /** `digits` are heights from 0 to 15. The wave starts at the top left corner. */
  set(digits: number[], instant = false, wave = 0.012) {
    digits.forEach((digit, i) => {
      this.heights.set(i, digit * STEP, instant, ((i % 8) + Math.floor(i / 8)) * wave);
      this.digitValues?.setX(i, digit);
    });
    if (this.digitValues) this.digitValues.needsUpdate = true;
    if (instant) this.place();
  }

  setSeal(seal: string, instant = false, wave?: number) {
    this.set(pinHeights(seal), instant, wave);
  }

  paint(pick: (i: number) => string) {
    for (let i = 0; i < PINS; i++) this.pins.setColorAt(i, this.tint.set(pick(i)));
    if (this.pins.instanceColor) this.pins.instanceColor.needsUpdate = true;
  }

  step(dt: number) {
    const moving = this.heights.step(dt);
    if (moving) this.place();
    return moving;
  }

  private place() {
    for (let i = 0; i < PINS; i++) {
      const column = i % 8, row = Math.floor(i / 8);
      const x = (column - 3.5) * CELL * (this.options.mirror ? -1 : 1);
      const y = (3.5 - row) * CELL;
      const z = this.heights.value[i]!;
      this.pins.setMatrixAt(i, this.matrix.makeTranslation(x, y, z - PIN_LENGTH / 2 + 0.03));
      this.digits?.setMatrixAt(i, this.matrix.makeTranslation(x, y, z + 0.034));
    }
    this.pins.instanceMatrix.needsUpdate = true;
    if (this.digits) this.digits.instanceMatrix.needsUpdate = true;
  }
}

/** Flat text on a face, redrawn only when it changes. */
export class Label {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly canvas = document.createElement('canvas');
  private readonly texture: THREE.CanvasTexture;
  private text = '';

  constructor(w: number, h: number, private readonly style: { size: number; color?: string; align?: 'left' | 'center'; density?: number; display?: boolean }) {
    const density = style.density ?? 220;
    this.canvas.width = Math.round(w * density);
    this.canvas.height = Math.round(h * density);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, depthWrite: false }));
  }

  set(text: string) {
    if (text === this.text) return;
    this.text = text;
    const { width, height } = this.canvas;
    const c = this.canvas.getContext('2d')!;
    const { size, color = COLORS.ink, align = 'left', density = 220, display = false } = this.style;
    let px = size * density;
    const font = () => { c.font = display ? `650 ${px}px 'Archivo Variable', sans-serif` : `650 ${px}px 'Atkinson Hyperlegible Next Variable', sans-serif`; };
    const wrap = () => text.split('\n').flatMap((paragraph) => {
      const lines = [''];
      for (const word of paragraph.split(' ')) {
        const next = `${lines.at(-1)} ${word}`.trim();
        if (c.measureText(next).width > width && lines.at(-1)) lines.push(word);
        else lines[lines.length - 1] = next;
      }
      return lines;
    });
    font();
    let lines = wrap();
    while (px > 12 && (lines.length * px * 1.18 > height || lines.some((l) => c.measureText(l).width > width))) {
      px *= 0.92;
      font();
      lines = wrap();
    }
    c.clearRect(0, 0, width, height);
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    const top = (height - (lines.length - 1) * px * 1.18) / 2;
    lines.forEach((line, i) => c.fillText(line, align === 'center' ? width / 2 : 0, top + i * px * 1.18));
    this.texture.needsUpdate = true;
  }
}

export const fontsReady = () => Promise.all([
  document.fonts.load("650 40px 'Archivo Variable'", 'Aa0'),
  document.fonts.load("650 40px 'Atkinson Hyperlegible Next Variable'", 'Aa0'),
]).catch(() => undefined);
