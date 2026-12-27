import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PIN_MAX, PINS, pinHeights } from '@/domain/seal';
import { currentTheme, type Theme } from '@/theme/theme';
import { Springs } from './springs';

export const COLORS = {
  ink: '#0c2a22',
  block: '#f4f9ec',
  seal: '#ff6a1c',
  mould: '#2f8f6b',
  ground: '#b4dcae',
};

export type ThemeRole = 'void';

const SCENE_THEME: Record<Theme, {
  void: string;
  hemiGround: string;
  shadow: string;
  shadowOpacity: (base: number) => number;
}> = {
  light: {
    void: COLORS.ink,
    hemiGround: '#7fb58a',
    shadow: COLORS.ink,
    shadowOpacity: (base) => base,
  },
  dark: {
    void: '#04120e',
    hemiGround: '#2c6a57',
    shadow: '#000000',
    shadowOpacity: (base) => 0.42 + (base - 0.2),
  },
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

export const matte = (color: string, roughness = 0.62) => new THREE.MeshStandardMaterial({ color, roughness });

export function box(w: number, h: number, d: number, material: THREE.Material, radius = 0.06) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2.1, h / 2.1, d / 2.1)), material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function light(scene: THREE.Scene, reach: number, sky = '#ffffff', floor?: string) {
  const sun = new THREE.DirectionalLight('#fff4e2', 2.25);
  sun.position.set(-reach * 0.6, reach * 1.5, reach * 1.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 5 });
  const theme = currentTheme();
  const hemi = new THREE.HemisphereLight(sky, floor ?? SCENE_THEME[theme].hemiGround, 0.7);
  if (!floor) themedEntries.set(hemi, { kind: 'hemi', target: hemi });
  scene.add(sun, sun.target, hemi);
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
  c.fillStyle = COLORS.ink;
  for (let i = 0; i < 16; i++) c.fillText(i.toString(16), i * 128 + 64, 68);
  digitAtlas = new THREE.CanvasTexture(canvas);
  digitAtlas.colorSpace = THREE.SRGBColorSpace;
  digitAtlas.anisotropy = 8;
  return digitAtlas;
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
    const side = CELL * 0.93;
    this.pins = new THREE.InstancedMesh(new RoundedBoxGeometry(side, side, PIN_LENGTH, 2, 0.022), matte(color, 0.5), PINS);
    this.pins.castShadow = this.pins.receiveShadow = true;
    this.pins.frustumCulled = false;
    this.group.add(this.pins);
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
      this.pins.setMatrixAt(i, this.matrix.makeTranslation(x, y, z - PIN_LENGTH / 2 + 0.012));
      this.digits?.setMatrixAt(i, this.matrix.makeTranslation(x, y, z + 0.02));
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
    const font = () => { c.font = display ? `700 ${px}px 'Unbounded Variable', sans-serif` : `650 ${px}px 'Atkinson Hyperlegible Next Variable', sans-serif`; };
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
  document.fonts.load("700 40px 'Unbounded Variable'", 'Aa0'),
  document.fonts.load("650 40px 'Atkinson Hyperlegible Next Variable'", 'Aa0'),
]).catch(() => undefined);
