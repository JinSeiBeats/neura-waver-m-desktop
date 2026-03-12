/**
 * Test setup for @mw/ui-3d package
 * Configures vitest globals and mocks Three.js/R3F dependencies
 */

import { vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';

// Suppress React warning spam to reduce memory usage during tests
const originalWarn = console.warn;
const originalError = console.error;
console.warn = (...args) => {
  const msg = args[0];
  // Suppress R3F/Three.js casing warnings in tests
  if (typeof msg === 'string' && (
    msg.includes('using incorrect casing') ||
    msg.includes('unrecognized in this browser') ||
    msg.includes('does not recognize the')
  )) {
    return;
  }
  originalWarn.apply(console, args);
};
console.error = (...args) => {
  const msg = args[0];
  // Suppress known React warning patterns
  if (typeof msg === 'string' && (
    msg.includes('using incorrect casing') ||
    msg.includes('unrecognized in this browser') ||
    msg.includes('does not recognize the')
  )) {
    return;
  }
  originalError.apply(console, args);
};

// Mock ResizeObserver for happy-dom
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((cb) => setTimeout(cb, 16));
global.cancelAnimationFrame = vi.fn((id) => clearTimeout(id));

// Mock Three.js Vector3 class
class MockVector3 {
  x: number;
  y: number;
  z: number;

  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  set(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }

  clone() {
    return new MockVector3(this.x, this.y, this.z);
  }

  copy(v: MockVector3) {
    this.x = v.x;
    this.y = v.y;
    this.z = v.z;
    return this;
  }

  add(v: MockVector3) {
    this.x += v.x;
    this.y += v.y;
    this.z += v.z;
    return this;
  }

  sub(v: MockVector3) {
    this.x -= v.x;
    this.y -= v.y;
    this.z -= v.z;
    return this;
  }

  multiplyScalar(s: number) {
    this.x *= s;
    this.y *= s;
    this.z *= s;
    return this;
  }

  normalize() {
    const len = Math.sqrt(this.x ** 2 + this.y ** 2 + this.z ** 2);
    if (len > 0) {
      this.x /= len;
      this.y /= len;
      this.z /= len;
    }
    return this;
  }

  length() {
    return Math.sqrt(this.x ** 2 + this.y ** 2 + this.z ** 2);
  }

  distanceTo(v: MockVector3) {
    return Math.sqrt(
      (this.x - v.x) ** 2 + (this.y - v.y) ** 2 + (this.z - v.z) ** 2
    );
  }

  lerp(v: MockVector3, alpha: number) {
    this.x += (v.x - this.x) * alpha;
    this.y += (v.y - this.y) * alpha;
    this.z += (v.z - this.z) * alpha;
    return this;
  }

  setScalar(s: number) {
    this.x = s;
    this.y = s;
    this.z = s;
    return this;
  }

  toArray() {
    return [this.x, this.y, this.z];
  }
}

// Mock Three.js Color class
class MockColor {
  r: number;
  g: number;
  b: number;

  constructor(color?: string | number) {
    this.r = 1;
    this.g = 1;
    this.b = 1;
    if (color !== undefined) {
      this.set(color);
    }
  }

  set(color: string | number) {
    if (typeof color === 'string' && color.startsWith('#')) {
      const hex = color.slice(1);
      this.r = parseInt(hex.slice(0, 2), 16) / 255;
      this.g = parseInt(hex.slice(2, 4), 16) / 255;
      this.b = parseInt(hex.slice(4, 6), 16) / 255;
    }
    return this;
  }

  clone() {
    const c = new MockColor();
    c.r = this.r;
    c.g = this.g;
    c.b = this.b;
    return c;
  }

  getHexString() {
    const r = Math.round(this.r * 255).toString(16).padStart(2, '0');
    const g = Math.round(this.g * 255).toString(16).padStart(2, '0');
    const b = Math.round(this.b * 255).toString(16).padStart(2, '0');
    return `${r}${g}${b}`;
  }
}

// Mock Three.js module
vi.mock('three', () => ({
  Vector3: MockVector3,
  Color: MockColor,
  BufferGeometry: vi.fn(),
  LineBasicMaterial: vi.fn(),
  Line: vi.fn(),
  Group: vi.fn(),
  Mesh: vi.fn(),
  MeshStandardMaterial: vi.fn(),
  SphereGeometry: vi.fn(),
  BoxGeometry: vi.fn(),
  CylinderGeometry: vi.fn(),
  ConeGeometry: vi.fn(),
  PlaneGeometry: vi.fn(),
  TubeGeometry: vi.fn(),
  CatmullRomCurve3: vi.fn(),
  AmbientLight: vi.fn(),
  PointLight: vi.fn(),
  SpotLight: vi.fn(),
  DirectionalLight: vi.fn(),
  Matrix4: vi.fn().mockImplementation(() => ({
    setPosition: vi.fn(),
  })),
  Quaternion: vi.fn(),
  Euler: vi.fn(),
  Clock: vi.fn().mockImplementation(() => ({
    getElapsedTime: vi.fn(() => 0),
    getDelta: vi.fn(() => 0.016),
  })),
  PerspectiveCamera: vi.fn(),
  WebGLRenderer: vi.fn(),
  Scene: vi.fn(),
  Raycaster: vi.fn(),
  AdditiveBlending: 1,
  DoubleSide: 2,
  FrontSide: 0,
  BackSide: 1,
}));

// Mock @react-three/fiber
vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => children,
  useFrame: vi.fn(),
  useThree: vi.fn(() => ({
    camera: {
      position: new MockVector3(10, 10, 10),
      lookAt: vi.fn(),
      updateProjectionMatrix: vi.fn(),
    },
    gl: {
      setSize: vi.fn(),
      render: vi.fn(),
    },
    scene: {},
    size: { width: 800, height: 600 },
    viewport: { width: 800, height: 600 },
  })),
  extend: vi.fn(),
  createPortal: vi.fn(),
}));

// Mock @react-three/drei with vi.fn() for proper mock detection
vi.mock('@react-three/drei', () => {
  const mockComponent = vi.fn(() => null);
  const mockWrapper = vi.fn(({ children }: { children?: React.ReactNode }) => children ?? null);
  const mockTextComponent = vi.fn(({ children }: { children?: string }) => children ?? null);

  return {
    __esModule: true,
    default: {},
    OrbitControls: mockComponent,
    PerspectiveCamera: mockComponent,
    Text: mockTextComponent,
    Billboard: mockWrapper,
    Html: mockWrapper,
    Environment: mockComponent,
    Grid: mockComponent,
    Stars: mockComponent,
    Sphere: mockComponent,
    Box: mockComponent,
    Cylinder: mockComponent,
    Cone: mockComponent,
    Line: mockComponent,
    QuadraticBezierLine: mockComponent,
    CubicBezierLine: mockComponent,
    Center: mockWrapper,
    useHelper: vi.fn(),
    useCursor: vi.fn(),
    useGLTF: vi.fn(),
    useTexture: vi.fn(),
    Float: mockWrapper,
    Edges: mockComponent,
    Outlines: mockComponent,
    MeshDistortMaterial: mockComponent,
    GradientTexture: mockComponent,
    RoundedBox: mockComponent,
    Plane: mockComponent,
    Trail: mockComponent,
    Sparkles: mockComponent,
    MeshTransmissionMaterial: mockComponent,
    useProgress: vi.fn(() => ({ progress: 100, loaded: 1, total: 1 })),
  };
});

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();
});

// Cleanup after each test
afterEach(() => {
  vi.restoreAllMocks();
  // Force garbage collection if available (helps with memory in large test suites)
  if (typeof global.gc === 'function') {
    global.gc();
  }
});

// Export mock classes for use in tests
export { MockVector3, MockColor };
