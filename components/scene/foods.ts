// Every model is built from code: no downloads, no licences, and only food that is on the menu.
import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DoubleSide, BufferGeometry, Float32BufferAttribute,
  Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, RepeatWrapping, SphereGeometry, SplineCurve, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const between = (a: number, b: number) => a + rnd() * (b - a);

const matte = (color: string, roughness = 0.75) => new MeshStandardMaterial({ color, roughness });
const glossy = (color: string, roughness = 0.35) => new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.8, clearcoatRoughness: 0.2 });
const metal = (color: string, roughness = 0.25) => new MeshStandardMaterial({ color, metalness: 1, roughness, side: DoubleSide });
const steel = () => metal('#cfd6d4', 0.22);
const copper = () => metal('#c9733a', 0.28);

function at<T extends Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): T {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
}
const mesh = (g: BufferGeometry, m: Material) => new Mesh(g, m);
const group = (...parts: Object3D[]) => new Group().add(...parts);
const lathe = (points: [number, number][], m: Material, segments = 48) => mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), segments), m);

/** Pushes the surface in and out a little, so fried and steamed food does not look machined. */
function bumpy<T extends BufferGeometry>(g: T, amount: number, f: number): T {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const d = amount * (Math.sin(x * f + 1.3) * Math.sin(y * f * 1.1 + 2.1) + Math.sin(z * f * 0.9 + 0.7) * Math.sin(x * f * 1.7) * 0.6);
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  g.computeVertexNormals();
  return g;
}

/** Griddle marks: a base colour with soft darker spots. */
function browned(base: string, spots: [string, number, number][]): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.fillStyle = base;
  x.fillRect(0, 0, 256, 256);
  for (const [colour, count, size] of spots) for (let i = 0; i < count; i++) {
    const [px, py, r] = [rnd() * 256, rnd() * 256, size * between(0.4, 1.3)];
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, `${colour.slice(0, 7)}00`);
    x.fillStyle = g;
    x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
const griddled = (base = '#e3a548') => new MeshStandardMaterial({ map: browned(base, [['#a75b1588', 26, 34], ['#7a3a0c99', 34, 9], ['#f6d08a88', 16, 26]]), roughness: 0.6, side: DoubleSide });
const fried = (base = '#c27a2c') => new MeshStandardMaterial({ map: browned(base, [['#7d410f99', 40, 22], ['#e8b05e88', 26, 16]]), roughness: 0.7 });

type Place = (o: Object3D, i: number) => void;
/** Many copies in one draw call. */
function many(g: BufferGeometry, m: Material, count: number, colours: string[], place: Place): InstancedMesh {
  const mesh = new InstancedMesh(g, m, count);
  const o = new Object3D();
  for (let i = 0; i < count; i++) {
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
    place(o, i);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, new Color(colours[Math.floor(rnd() * colours.length)]));
  }
  return mesh;
}
/** A random point on a low mound of radius r whose top is h above y. */
const onMound = (o: Object3D, r: number, y: number, h: number) => {
  const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
  o.position.set(Math.cos(a) * d, y + h * (1 - (d / r) ** 2), Math.sin(a) * d);
  o.rotation.set(between(-0.5, 0.5), rnd() * Math.PI * 2, between(-0.5, 0.5));
};

const mound = (r: number, y: number, h: number, m: Material) => { const s = mesh(new SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); s.scale.set(r, h, r); s.position.y = y; return s; };
const grains = (r: number, y: number, h: number, count: number, colours: string[]) => many(new CapsuleGeometry(0.014, 0.075, 2, 6), matte('#ffffff', 0.5), count, colours, (o) => { onMound(o, r, y, h); o.rotation.z += Math.PI / 2; });
const herbs = (r: number, y: number, h: number, count = 9) => many(new CircleGeometry(0.045, 7), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.6 }), count, ['#2f8f3a', '#3ea648', '#1f7230'], (o) => { onMound(o, r * 0.85, y + 0.025, h); o.rotation.x -= Math.PI / 2; o.scale.y = 1.5; });
const chunks = (g: BufferGeometry, m: Material, r: number, y: number, h: number, count: number, colours: string[]) => many(g, m, count, colours, (o, i) => {
  // spaced around a ring, one in the middle, so pieces do not sink into each other
  const a = (i / Math.max(1, count - 1)) * Math.PI * 2, d = i === count - 1 ? 0 : r * between(0.5, 0.75);
  o.position.set(Math.cos(a) * d, y + h * (1 - (d / r) ** 2) + 0.02, Math.sin(a) * d);
  o.rotation.set(between(-0.5, 0.5), rnd() * 6, between(-0.5, 0.5));
});

const bowl = (m: Material = steel()) => lathe([[0, 0], [0.26, 0], [0.3, 0.03], [0.46, 0.17], [0.56, 0.36], [0.6, 0.43], [0.585, 0.445], [0.55, 0.4], [0.44, 0.19], [0.2, 0.06]], m);
const handi = () => lathe(new SplineCurve(([[0, 0], [0.24, 0.01], [0.42, 0.1], [0.55, 0.28], [0.56, 0.42], [0.47, 0.58], [0.45, 0.63], [0.56, 0.7], [0.55, 0.725], [0.43, 0.67], [0.42, 0.6], [0.3, 0.5]] as const).map(([x, y]) => new Vector2(x, y))).getPoints(44).map((p) => [Math.max(0, p.x), p.y]), copper());
const plate = (r = 0.72) => lathe([[0, 0], [r * 0.8, 0], [r * 0.88, 0.03], [r, 0.08], [r * 0.985, 0.095], [r * 0.86, 0.05], [0, 0.02]], steel(), 64);
const ears = () => [1, -1].map((s) => at(mesh(new TorusGeometry(0.1, 0.022, 8, 20), metal('#8d9a96', 0.35)), s * 0.63, 0.38, 0, Math.PI / 2));

function leaf(w = 0.95, d = 0.6): Mesh {
  // a cut of banana leaf: pale ribs across, a lighter spine
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.fillStyle = '#3f9a45'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 6) { x.fillStyle = i % 12 ? '#348a3b' : '#52ad55'; x.fillRect(i, 0, 3, 256); }
  x.fillStyle = '#a9d98a'; x.fillRect(0, 122, 256, 10);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  const g = new CylinderGeometry(1, 1, 0.02, 64);
  const p = g.attributes.position;
  const uv: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const [px, pz] = [p.getX(i), p.getZ(i)];
    p.setXYZ(i, px * w, p.getY(i) + 0.09 * px * px + 0.04 * pz * pz, pz * d);
    uv.push(px / 2 + 0.5, pz / 2 + 0.5);
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return mesh(g, new MeshStandardMaterial({ map, roughness: 0.45, side: DoubleSide }));
}
const chutney = (colour: string, x: number, z: number, s = 0.36) => { const b = group(bowl(), at(mound(0.53, 0.33, 0.05, glossy(colour)), 0, 0.33, 0)); b.position.set(x, 0.03, z); b.scale.setScalar(s); return b; };

/** A crepe rolled up on itself. */
function rolled(length: number, from: number, to: number, turns: number, m: Material): Mesh {
  const [U, V] = [90, 14];
  const pos: number[] = [], uv: number[] = [], index: number[] = [];
  for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) {
    const s = u / U, t = v / V - 0.5, a = s * turns * Math.PI * 2;
    const r = (from + (to - from) * s) * (1 + 0.16 * t) + 0.008 * Math.sin(v * 2.1 + a * 2);
    pos.push(t * length + 0.05 * Math.sin(a * 1.5) * Math.sign(t) * (Math.abs(t) > 0.49 ? 1 : 0), Math.sin(a) * r, Math.cos(a) * r);
    uv.push(s * turns, t * 2);
    if (u < U && v < V) { const i = v * (U + 1) + u; index.push(i, i + 1, i + U + 1, i + 1, i + U + 2, i + U + 1); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return mesh(g, m);
}

const curry = (fill: string, piece: Object3D | null, pot: Object3D = group(bowl(copper()), ...ears())) => group(pot, mound(0.55, 0.36, 0.06, glossy(fill, 0.25)), ...(piece ? [piece] : []), herbs(0.45, 0.42, 0.05));
const cubes = (colours: string[], count = 6) => chunks(new RoundedBoxGeometry(0.17, 0.14, 0.17, 3, 0.03), matte('#ffffff', 0.6), 0.45, 0.4, 0.06, count, colours);
const lumps = (colours: string[], count = 6, size = 0.12) => chunks(bumpy(new SphereGeometry(size, 20, 14), 0.02, 22), matte('#ffffff', 0.5), 0.45, 0.4, 0.06, count, colours);
const riceBowl = (pot: Object3D, y: number, colours: string[], count = 420) => group(pot, mound(0.42, y, 0.185, matte('#c99a4a')), grains(0.42, y, 0.21, count, colours), herbs(0.36, y, 0.22, 7));

const build: Record<string, () => Object3D> = {
  dosa: () => group(leaf(), at(rolled(1.5, 0.1, 0.23, 2.4, griddled()), 0, 0.3, -0.06, 0, 0.12), chutney('#f3efe0', -0.42, 0.36), chutney('#c8571d', 0.02, 0.4), chutney('#3f8f3a', 0.45, 0.33, 0.3)),
  idli: () => group(leaf(0.85, 0.62), ...[[-0.3, 0.1, -0.12], [0.24, 0.1, -0.16], [-0.04, 0.26, 0.02]].map(([x, y, z]) => { const i = mesh(bumpy(new SphereGeometry(0.3, 32, 20), 0.006, 30), matte('#f6f2e6', 0.85)); i.scale.y = 0.42; return at(i, x, y + 0.04, z, 0, 0, x * 0.2); }), chutney('#c8571d', 0.42, 0.3, 0.42), chutney('#f3efe0', -0.45, 0.32, 0.32)),
  vada: () => group(leaf(0.85, 0.62), ...[[-0.3, 0.14, -0.08], [0.27, 0.14, -0.14], [0, 0.32, 0.02]].map(([x, y, z]) => at(mesh(bumpy(new TorusGeometry(0.19, 0.11, 20, 40), 0.014, 26), fried()), x, y, z, Math.PI / 2 + x * 0.4, 0, x)), chutney('#f3efe0', 0.4, 0.34, 0.36)),
  biryani: () => group(riceBowl(handi(), 0.6, ['#f8edd2', '#f8edd2', '#f2a81d', '#e2741a'], 560), chunks(bumpy(new SphereGeometry(0.11, 18, 12), 0.02, 20), matte('#ffffff', 0.55), 0.34, 0.68, 0.12, 4, ['#9a4a1c', '#7f3813'])),
  rice: () => riceBowl(bowl(), 0.36, ['#f6dc7a', '#f3cf55', '#fbeeb8']),
  thali: () => group(plate(0.9), at(riceBowl(new Group(), 0, ['#fffaf0', '#fdf6e4'], 260), 0, 0.02, 0.1), chutney('#d98324', -0.52, -0.3, 0.42), chutney('#8c2f12', -0.08, -0.56, 0.42), chutney('#4c8a34', 0.42, -0.42, 0.42), chutney('#f5f0e1', 0.62, 0.1, 0.38), at(mesh(bumpy(new CylinderGeometry(0.33, 0.33, 0.025, 40), 0.008, 20), griddled('#ecc98a')), -0.45, 0.09, 0.34, 0.08, 0, 0.06)),
  noodles: () => {
    const strands = Array.from({ length: 26 }, () => {
      const [r, y, a, wob] = [between(0.12, 0.42), between(0.38, 0.52), rnd() * 6, between(0.03, 0.09)];
      const curve = new CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const t = a + (i / 9) * Math.PI * 2; return new Vector3(Math.cos(t) * (r + wob * Math.sin(i * 2)), y + 0.12 * (1 - r / 0.42) + wob * 0.4 * Math.cos(i * 3), Math.sin(t) * (r + wob * Math.cos(i * 2))); }), true);
      return mesh(new TubeGeometry(curve, 48, 0.02, 6, true), glossy(rnd() > 0.5 ? '#e9b04c' : '#dc9a38'));
    });
    return group(bowl(matteBowl()), mound(0.5, 0.33, 0.1, matte('#c98a30')), ...strands, chunks(new BoxGeometry(0.16, 0.02, 0.035), matte('#ffffff'), 0.4, 0.5, 0.08, 9, ['#d8391f', '#3f9a45', '#f08a24']));
  },
  roll: () => { const g = group(rolled(1.35, 0.1, 0.22, 2.2, griddled('#e9bd77')), at(mesh(new CylinderGeometry(0.25, 0.23, 0.72, 40, 1, true), new MeshStandardMaterial({ color: '#f7f7f2', roughness: 0.8, side: DoubleSide })), -0.34, 0, 0, 0, 0, Math.PI / 2), at(mesh(new CylinderGeometry(0.253, 0.243, 0.1, 40, 1, true), new MeshStandardMaterial({ color: '#c4261d', roughness: 0.8, side: DoubleSide })), -0.1, 0, 0, 0, 0, Math.PI / 2), many(new RoundedBoxGeometry(0.1, 0.1, 0.1, 2, 0.02), matte('#ffffff'), 9, ['#a44d1c', '#c4261d', '#3f9a45', '#e7d3b0'], (o, i) => { const a = i * 0.8; o.position.set(between(0.6, 0.7), Math.sin(a) * 0.1, Math.cos(a) * 0.1); o.rotation.set(rnd() * 3, rnd() * 3, 0); })); return group(at(g, 0, 0.32, 0, 0, -0.3, 0.3)); },
  paratha: () => group(plate(), ...[0, 1, 2].map((i) => at(mesh(bumpy(new CylinderGeometry(0.5, 0.5, 0.045, 48), 0.012, 14), griddled('#e6bd72')), i * 0.03, 0.08 + i * 0.055, -i * 0.02, 0.02 * i, i, 0)), at(mesh(new RoundedBoxGeometry(0.17, 0.07, 0.13, 3, 0.02), glossy('#fbe38b')), 0.08, 0.25, 0, 0, 0.5)),
  pav: () => { const bun = (y: number, h: number, m: Material) => { const b = mesh(new RoundedBoxGeometry(0.82, h, 0.78, 6, Math.min(h / 2 - 0.001, 0.14)), m); b.position.y = y; return b; }; return group(leaf(0.85, 0.66), bun(0.17, 0.2, matte('#edc88c')), bun(0.29, 0.05, matte('#3f8f3a')), at(mesh(bumpy(new SphereGeometry(0.33, 32, 20), 0.014, 22), fried('#d8962f')), 0, 0.36, 0.05), at(bun(0.56, 0.3, new MeshPhysicalMaterial({ map: browned('#c9782b', [['#8f4a12aa', 14, 60], ['#e7a95566', 10, 40]]), roughness: 0.4, clearcoat: 0.5 })), 0, 0.56, -0.03, -0.1), at(chilli('#3c9a3f'), 0.55, 0.12, 0.32, 0, 0.5, 0)); },
  puri: () => group(plate(), ...[[-0.3, -0.18], [0.22, -0.26], [0, 0.2], [0.42, 0.14], [-0.4, 0.24]].map(([x, z]) => group(at(mesh(bumpy(new SphereGeometry(0.2, 28, 20, 0, Math.PI * 2, 0.62), 0.006, 34), new MeshStandardMaterial({ map: browned('#dfa24a', [['#a8651f88', 18, 24]]), roughness: 0.6, side: DoubleSide })), x, 0.24, z), at(mesh(new CircleGeometry(0.14, 24), glossy('#5c8f2a', 0.1)), x, 0.35, z, -Math.PI / 2), at(mesh(new SphereGeometry(0.045, 12, 10), matte('#e9d9a6')), x + 0.03, 0.37, z), at(mesh(new SphereGeometry(0.035, 12, 10), matte('#a8481c')), x - 0.05, 0.365, z + 0.03)))),
  jamun: () => group(bowl(), mound(0.54, 0.33, 0.03, glossy('#b5651d', 0.08)), ...[[-0.2, 0.12], [0.2, 0.14], [0, -0.2]].map(([x, z]) => at(mesh(new SphereGeometry(0.19, 32, 24), glossy('#5a2310', 0.18)), x, 0.45, z)), many(new CapsuleGeometry(0.012, 0.05, 2, 5), matte('#ffffff'), 12, ['#a8c96a', '#7fae45'], (o) => onMound(o, 0.3, 0.6, 0.04))),
  rasmalai: () => group(bowl(), mound(0.54, 0.35, 0.03, glossy('#fbe9b0', 0.2)), ...[[-0.2, 0.13], [0.21, 0.12], [0, -0.21]].map(([x, z]) => { const d = mesh(bumpy(new SphereGeometry(0.19, 28, 18), 0.005, 30), matte('#fff3c9', 0.6)); d.scale.y = 0.5; return at(d, x, 0.42, z); }), many(new CapsuleGeometry(0.012, 0.045, 2, 5), matte('#ffffff'), 22, ['#7fae45', '#d8861f', '#a8c96a'], (o) => onMound(o, 0.4, 0.42, 0.09))),
  brownie: () => group(plate(), at(mesh(bumpy(new RoundedBoxGeometry(0.62, 0.3, 0.52, 5, 0.03), 0.008, 24), matte('#3b1d10', 0.6)), 0, 0.22, 0, 0, 0.4), many(new RoundedBoxGeometry(0.08, 0.05, 0.06, 2, 0.015), matte('#ffffff'), 11, ['#c99a5c', '#5b2f1a', '#d8b27c'], (o) => { onMound(o, 0.24, 0.38, 0.01); })),
  chikki: () => group(...[0, 1].map((k) => at(group(mesh(new RoundedBoxGeometry(0.78, 0.13, 0.52, 4, 0.03), new MeshPhysicalMaterial({ color: '#b8691a', roughness: 0.15, clearcoat: 1 })), many(new SphereGeometry(0.05, 12, 10), glossy('#ffffff'), 46, ['#edcf9b', '#dcae6c', '#c98f4a'], (o) => { o.position.set(between(-0.34, 0.34), 0.06, between(-0.22, 0.22)); o.scale.set(1.3, 0.7, 0.9); o.rotation.y = rnd() * 6; })), k * 0.16 - 0.05, 0.1 + k * 0.17, k * -0.1, 0, k * 0.7 - 0.2, k * 0.05))),
  salad: () => group(bowl(matteBowl()), mound(0.5, 0.34, 0.08, matte('#2f7f35')), many(new CircleGeometry(0.15, 9), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.55 }), 34, ['#4fae4c', '#2f8f3a', '#86c65a', '#6fb84e'], (o) => { onMound(o, 0.45, 0.42, 0.12); o.rotation.x = between(-1.9, -0.7); }), cubes(['#fbf3df', '#f7e7c2'], 5), many(new SphereGeometry(0.07, 16, 12), glossy('#ffffff'), 5, ['#d8301f'], (o) => onMound(o, 0.38, 0.5, 0.1))),
  grill: () => group(build.salad(), chunks(bumpy(new CapsuleGeometry(0.09, 0.22, 6, 14), 0.012, 24), fried('#b5642a'), 0.4, 0.5, 0.1, 5, ['#ffffff', '#e8c9a8'])),
  fish: () => { const b = mesh(bumpy(new SphereGeometry(0.5, 40, 24), 0.012, 20), fried('#c4501c')); b.scale.set(1.1, 0.24, 0.44); const tail = mesh(new CylinderGeometry(0.03, 0.24, 0.3, 3), fried('#b04415')); tail.scale.z = 0.25; return group(plate(0.8), at(b, -0.06, 0.17, 0), at(tail, 0.58, 0.16, 0, Math.PI / 2, 0, Math.PI / 2), ...[-0.3, -0.05, 0.2].map((x) => at(mesh(new BoxGeometry(0.03, 0.02, 0.24), matte('#5a1e08')), x, 0.285 - Math.abs(x + 0.06) * 0.06, 0, 0, 0.4)), at(mesh(new CylinderGeometry(0.13, 0.13, 0.03, 28), glossy('#f4d63a')), 0.2, 0.13, 0.42, 0.5)); },
  prawn: () => curry('#c84a16', chunks(new TorusGeometry(0.1, 0.045, 12, 20, 4.2), glossy('#ffffff'), 0.45, 0.43, 0.06, 6, ['#f08a4a', '#f5a066']), group(bowl(copper()), ...ears())),
  dal: () => curry('#5b2415', at(mesh(new TorusGeometry(0.16, 0.02, 8, 40, 5), glossy('#fbf1de')), 0, 0.42, 0, Math.PI / 2)),
  paneer: () => curry('#d9591a', cubes(['#fdf1d8', '#fbe8c4'])),
  manchurian: () => curry('#4a1c0e', lumps(['#7a3413', '#8f4218'], 7)),
  curry: () => curry('#b8380f', lumps(['#a8531f', '#8f3d14'], 5, 0.13)),
};
const matteBowl = () => new MeshStandardMaterial({ color: '#f2f5f0', roughness: 0.4, side: DoubleSide });

/** A tube that gets thinner: chillies, the lamp's spout. */
export function taper(points: [number, number, number][], radius: (t: number) => number, m: Material, segments = 40): Mesh {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const g = new TubeGeometry(curve, segments, 1, 18);
  const p = g.attributes.position;
  for (let i = 0; i <= segments; i++) {
    const c = curve.getPointAt(i / segments), r = radius(i / segments);
    for (let j = 0; j <= 18; j++) {
      const k = i * 19 + j;
      p.setXYZ(k, c.x + (p.getX(k) - c.x) * r, c.y + (p.getY(k) - c.y) * r, c.z + (p.getZ(k) - c.z) * r);
    }
  }
  g.computeVertexNormals();
  return mesh(g, m);
}

export function chilli(colour = '#cf2217'): Object3D {
  return group(
    taper([[-0.42, 0.02, 0], [-0.18, 0.08, 0], [0.12, 0.03, 0], [0.42, -0.14, 0]], (t) => 0.095 * Math.sqrt(1 - t * t) + 0.004, glossy(colour, 0.2)),
    taper([[-0.6, 0.12, 0], [-0.52, 0.04, 0], [-0.4, 0.02, 0]], (t) => 0.018 + 0.08 * t ** 3, matte('#3f8f3a')),
  );
}

export function food(kind: string): Object3D {
  seed = 7 + kind.length * 101 + kind.charCodeAt(0);
  const g = (kind === 'chilli' ? chilli : (build[kind] ?? build.curry))();
  return group(at(g, 0, -0.3, 0));
}

/** The brass lamp. Its spout opens at LAMP_MOUTH. */
export const LAMP_MOUTH = new Vector3(1.86, 1.42, 0);
export function lamp(): Object3D {
  const brass = new MeshStandardMaterial({ color: '#e2a63c', metalness: 1, roughness: 0.2 });
  const old = new MeshStandardMaterial({ color: '#a8691d', metalness: 1, roughness: 0.38 });
  const body = lathe([[0, 0], [0.46, 0], [0.5, 0.04], [0.44, 0.1], [0.24, 0.17], [0.17, 0.26], [0.24, 0.35], [0.56, 0.45], [0.8, 0.6], [0.88, 0.76], [0.8, 0.92], [0.55, 1.04], [0.38, 1.08], [0.36, 1.13], [0.42, 1.16], [0.4, 1.2], [0.24, 1.33], [0.12, 1.39], [0.06, 1.46], [0.11, 1.53], [0.06, 1.6], [0, 1.62]], brass, 72);
  body.scale.x = 1.28;
  const ring = (r: number, y: number, tube: number) => { const t = at(mesh(new TorusGeometry(r, tube, 10, 80), old), 0, y, 0, Math.PI / 2); t.scale.x = 1.28; return t; };
  const beads = many(new SphereGeometry(0.035, 12, 10), brass, 52, ['#ffffff'], (o, i) => { const a = (i / 52) * Math.PI * 2; o.position.set(Math.cos(a) * 0.885 * 1.28, 0.76, Math.sin(a) * 0.885); });
  const petals = many(new SphereGeometry(0.1, 14, 10), old, 22, ['#ffffff'], (o, i) => { const a = (i / 22) * Math.PI * 2; o.position.set(Math.cos(a) * 0.7 * 1.28, 0.985, Math.sin(a) * 0.7); o.scale.set(0.55, 0.3, 1.1); o.rotation.set(0, -a + Math.PI / 2, 0); });
  const lip = at(mesh(new TorusGeometry(0.158, 0.022, 10, 32), old), 1.875, 1.41, 0);
  lip.lookAt(2.035, 1.67, 0);
  return group(
    body, ring(0.87, 0.7, 0.018), ring(0.87, 0.82, 0.018), ring(0.4, 1.14, 0.02), ring(0.46, 0.06, 0.02), beads, petals,
    taper([[0.55, 0.74, 0], [1.1, 0.7, 0], [1.48, 0.86, 0], [1.72, 1.16, 0], [1.88, 1.42, 0]], (t) => 0.23 - 0.13 * Math.min(1, t * 1.2) + 0.06 * Math.max(0, t - 0.86) / 0.14, brass, 60),
    lip,
    taper([[-0.86, 0.96, 0], [-1.25, 1.3, 0], [-1.68, 1.22, 0], [-1.74, 0.78, 0], [-1.36, 0.5, 0], [-0.9, 0.6, 0]], (t) => 0.065 + 0.03 * Math.abs(t - 0.5), brass, 70),
    at(mesh(new SphereGeometry(0.1, 18, 14), old), -1.62, 1.4, 0),
  );
}
