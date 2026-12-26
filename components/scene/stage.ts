// The live background: a brass lamp whose smoke carries food from the menu.
// The page decides where it stands: the scene follows the element marked [data-stage], so layout stays in CSS.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color, DirectionalLight, DoubleSide, Group, InstancedMesh, MathUtils, MeshStandardMaterial, NeutralToneMapping,
  Object3D, PerspectiveCamera, PMREMGenerator, PointLight, Points, Scene, ShaderMaterial, Sphere, Box3, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { food, lamp, LAMP_MOUTH } from './foods';

export type StageEvent = { type: 'busy' | 'idle' | 'burst' | 'focus'; food?: string };
type Item = { kind: string; body: Object3D; phase: number; height: number; size: number; born: number; focus: number };

const { damp, smoothstep } = MathUtils;
const FOV = 28, DISTANCE = 14;
const HERO = { width: 5.4, height: 5 }; // the scene's own size, in its own units

const smokeVertex = `
attribute vec4 seed; uniform float time; uniform float px; uniform float fat; uniform vec3 mouth; uniform float top; varying float a; varying float age;
void main() {
  float t = fract(seed.x + time * (0.045 + seed.y * 0.03));
  float curl = t * 6.5 - time * 0.35;
  float wide = t * (0.35 + 0.55 * t) * fat;
  vec3 p = mix(mouth, vec3(0.0, top, 0.0), vec3(smoothstep(0.0, 0.9, t), t, t));
  p.x += sin(curl) * wide * 1.3 + (seed.z - 0.5) * wide * 1.5;
  p.z += cos(curl) * wide + (seed.w - 0.5) * wide * 1.5;
  p.y += (seed.w - 0.5) * 0.35 * t;
  age = t; a = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.45, 1.0, t));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = px * (0.16 + t * 1.25 * fat) / -mv.z;
}`;
const smokeFragment = `
uniform float strength; varying float a; varying float age;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float soft = exp(-d * d * 3.2) - 0.04;
  if (soft < 0.0) discard;
  vec3 c = mix(vec3(1.0, 0.68, 0.22), vec3(0.62, 0.9, 0.76), smoothstep(0.0, 0.45, age));
  gl_FragColor = vec4(c, soft * a * strength * (0.085 - 0.055 * age));
}`;

export function createStage(canvas: HTMLCanvasElement, on: { live: () => void; failed: () => void }) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  let ratio = Math.min(devicePixelRatio, small ? 1.75 : 1.5);
  renderer.toneMapping = NeutralToneMapping;
  renderer.setClearColor(0, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.55;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const key = new DirectionalLight('#ffe2b8', 2);
  key.position.set(-3, 5, 5);
  const rim = new DirectionalLight('#7dffc0', 1.1);
  rim.position.set(4, 3, -5);
  scene.add(key, rim);

  const root = new Group();
  scene.add(root);
  const body = lamp();
  const glow = new PointLight('#ffb347', 5, 5, 1.6);
  glow.position.copy(LAMP_MOUTH).add(new Vector3(0.1, 0.35, 0.5));
  root.add(body, glow);

  // ---- smoke: one draw call, moved entirely by the graphics chip
  const count = small ? 130 : 240;
  const smokeShape = new BufferGeometry();
  smokeShape.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  smokeShape.setAttribute('seed', new BufferAttribute(Float32Array.from({ length: count * 4 }, Math.random), 4));
  const uniforms = { time: { value: 20 }, px: { value: 1 }, fat: { value: 1 }, mouth: { value: LAMP_MOUTH }, top: { value: 5 }, strength: { value: 1 } };
  const smoke = new Points(smokeShape, new ShaderMaterial({ vertexShader: smokeVertex, fragmentShader: smokeFragment, uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  smoke.frustumCulled = false;
  root.add(smoke);

  // ---- food
  const items: Item[] = [];
  const make = (kind: string, i: number, n: number, born: number): Item => {
    const model = food(kind);
    const r = new Box3().setFromObject(model).getBoundingSphere(new Sphere()).radius;
    const holder = new Group().add(model);
    root.add(holder);
    return { kind, body: holder, phase: (i / n) * Math.PI * 2, height: ((i * 5) % n) / Math.max(1, n - 1), size: (kind === 'chilli' ? 0.46 : 0.74) / r, born, focus: 0 };
  };
  const cast = small ? ['dosa', 'biryani', 'idli', 'jamun', 'chilli'] : ['dosa', 'biryani', 'idli', 'paneer', 'chilli', 'pav', 'jamun', 'vada'];
  cast.forEach((k, i) => items.push(make(k, i, cast.length, 0.5 + i * 0.16)));

  // ---- marigold petals for a placed order
  const petal = new CircleGeometry(0.1, 9);
  petal.scale(0.72, 1.2, 1);
  const petals = new InstancedMesh(petal, new MeshStandardMaterial({ side: DoubleSide, roughness: 0.6 }), small ? 60 : 130);
  petals.visible = false;
  petals.frustumCulled = false;
  const flying = Array.from({ length: petals.count }, () => ({ p: new Vector3(), v: new Vector3(), spin: Math.random() * 6 }));
  flying.forEach((_, i) => petals.setColorAt(i, new Color(['#ffb21a', '#ff8a12', '#ffd257', '#e8500f'][i % 4])));
  root.add(petals);
  const dummy = new Object3D();
  let burstAt = -99;

  // ---- state that eases towards a target
  const now = { x: 0, y: -1, s: 1, rx: 2.2, low: 2.35, span: 2.2, speed: 0.1, lampX: 0, dim: 1, food: 1 };
  let goal = { ...now };
  let busy = false, focused: string | undefined, focusUntil = 0, clock = 0, orbit = 0, pointerX = 0, pointerY = 0, placed = false, resting = false, pixel = 1;

  function measure() {
    const [w, h] = [innerWidth, innerHeight];
    const unit = (2 * DISTANCE * Math.tan(MathUtils.degToRad(FOV / 2))) / h; // world units in one CSS pixel
    const el = document.querySelector<HTMLElement>('[data-stage]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    resting = el.dataset.stage === 'rest';
    if (resting) {
      // The lamp sits small in its spot by the message bar; smoke and food use the whole conversation column.
      const all = el.closest('.chat')!.getBoundingClientRect();
      const s = (r.width / 3.75) * unit, per = unit / s; // "per" turns CSS pixels into scene units
      goal = {
        s, x: (all.left + all.width / 2 - w / 2) * unit, y: (h / 2 - r.bottom) * unit, rx: Math.max(3, (all.width / 2 - 34) * per), low: 90 * per, span: Math.max(3, (r.bottom - all.top - 170) * per),
        speed: 0.07, lampX: (r.left + r.width / 2 - all.left - all.width / 2) * per, dim: 0.8, food: (all.width < 600 ? 30 : 46) * per / 0.74,
      };
    } else {
      const s = Math.min(r.width / HERO.width, r.height / HERO.height) * unit;
      goal = { s, x: (r.left + r.width / 2 - w / 2) * unit, y: (h / 2 - r.bottom) * unit + 0.15 * s, rx: 2.05, low: 2.35, span: 1.75, speed: 0.1, lampX: 0, dim: 1, food: 1 };
    }
    if (!placed) { Object.assign(now, goal); placed = true; }
  }
  function resize() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    pixel = (innerHeight * ratio) / (2 * Math.tan(MathUtils.degToRad(FOV / 2)));
    measure();
  }

  function step(dt: number) {
    clock += dt;
    for (const k of Object.keys(now) as (keyof typeof now)[]) now[k] = damp(now[k], k === 'speed' && busy ? 0.75 : goal[k], k === 'speed' ? 2 : 3.2, dt);
    orbit += now.speed * dt;
    uniforms.time.value += dt * (busy ? 3.2 : 1);
    uniforms.top.value = now.low + now.span + 0.8;
    uniforms.fat.value = MathUtils.lerp(1, now.food, 0.75);
    uniforms.px.value = pixel * now.s;
    uniforms.strength.value = damp(uniforms.strength.value, busy ? 1.5 : now.dim, 3, dt);
    glow.intensity = (busy ? 9 : 5) + Math.sin(clock * 7) * 0.5;

    root.position.set(now.x, now.y, 0);
    root.scale.setScalar(now.s);
    body.position.set(now.lampX, busy ? Math.sin(clock * 9) * 0.03 : 0, 0);
    body.rotation.set(0, Math.sin(clock * 0.4) * 0.1 - 0.12, busy ? Math.sin(clock * 11) * 0.02 : 0);
    smoke.position.x = glow.position.x = now.lampX;
    glow.position.x += LAMP_MOUTH.x + 0.1;
    camera.position.set(damp(camera.position.x, pointerX * 0.7, 2.5, dt), damp(camera.position.y, 0.5 - pointerY * 0.4, 2.5, dt), DISTANCE);
    camera.lookAt(0, 0, 0);

    if (focused && clock > focusUntil) focused = undefined;
    for (const it of items) {
      const grown = smoothstep(clock, it.born, it.born + 1.4);
      const a = it.phase + orbit;
      it.focus = damp(it.focus, it.kind === focused ? 1 : 0, 3.5, dt);
      const f = it.focus;
      const [ox, oy, oz] = [Math.cos(a) * now.rx, now.low + it.height * now.span + Math.sin(clock * 0.7 + it.phase * 3) * 0.09 * now.food, Math.sin(a) * 1.05 * now.food];
      // born at the lamp's mouth, then carried to its place
      const at = (from: number, to: number, front: number) => MathUtils.lerp(MathUtils.lerp(from, to, grown), front, f);
      it.body.position.set(at(LAMP_MOUTH.x + now.lampX, ox, resting ? ox : 0), at(LAMP_MOUTH.y, oy, resting ? oy : 2.9), at(0, oz, 2));
      it.body.scale.setScalar(it.size * now.food * Math.max(0.001, grown) * (1 + f * 0.75) * (0.86 + 0.14 * Math.sin(a)));
      it.body.rotation.set(0.42 + Math.sin(clock * 0.5 + it.phase) * 0.12, Math.sin(clock * 0.28 + it.phase) * 0.55 + f * Math.sin(clock) * 0.4, Math.sin(clock * 0.43 + it.phase * 2) * 0.1);
    }

    const since = clock - burstAt;
    petals.visible = since < 5;
    if (petals.visible) {
      flying.forEach((q, i) => {
        q.v.y -= 2.6 * now.food * dt;
        q.v.multiplyScalar(1 - 0.9 * dt);
        q.p.addScaledVector(q.v, dt);
        dummy.position.copy(q.p);
        dummy.rotation.set(clock * 2 + q.spin, q.spin * 2, clock * 1.3 + q.spin);
        dummy.scale.setScalar(now.food * (1 - smoothstep(since, 3.6, 5)));
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      });
      petals.instanceMatrix.needsUpdate = true;
    }
  }

  // ---- loop: quarter speed work when nobody looks, less detail when the phone struggles
  let raf = 0, last = 0, frames = 0, slow = 0, tick = 0, still = false, stopped = false;
  function frame(t: number) {
    raf = requestAnimationFrame(frame);
    const gap = t - last;
    if (resting && !busy && !petals.visible && gap < 30) return; // 30 frames a second is plenty behind a conversation
    last = t;
    if (gap > 500) return; // first frame, or back from another tab
    if (tick++ % 8 === 0) measure();
    step(Math.min(gap, 60) / 1000);
    renderer.render(scene, camera);
    if (tick === 2) on.live();
    if (++frames > 25) slow = slow * 0.95 + gap * 0.05;
    if (frames === 90 && slow > 38 && ratio > 1) { ratio = 1; frames = 0; slow = 0; resize(); }
    else if (frames >= 90 && slow > 60) { still = true; clock = Math.max(clock, 6); draw(); stop(); } // too slow to be pleasant: keep one good picture
  }
  const draw = () => { measure(); Object.assign(now, goal); step(0.001); renderer.render(scene, camera); };
  const run = () => { if (!raf && !still && !stopped && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const onResize = () => { resize(); if (!raf) draw(); };
  const onVisible = () => (document.hidden ? stop() : run());
  const onMove = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; pointerX = (e.clientX / innerWidth) * 2 - 1; pointerY = (e.clientY / innerHeight) * 2 - 1; };
  const onLost = (e: Event) => { e.preventDefault(); stop(); on.failed(); };
  // A still picture must follow the layout when the page changes under it.
  const watch = new MutationObserver(() => { if (!raf) requestAnimationFrame(draw); });
  watch.observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', onResize);
  addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onVisible);
  canvas.addEventListener('webglcontextlost', onLost);
  resize();
  run();

  return {
    send(e: StageEvent) {
      if (e.type === 'busy' || e.type === 'idle') busy = e.type === 'busy';
      else if (e.type === 'burst') {
        burstAt = clock;
        for (const q of flying) {
          const a = Math.random() * Math.PI * 2, out = 0.6 + Math.random() * 2.6;
          const far = now.food;
          q.p.copy(LAMP_MOUTH).x += now.lampX;
          q.v.set((Math.cos(a) * out + (resting ? 2 : 0)) * far, (4 + Math.random() * 4.5) * far, Math.sin(a) * out * 0.6 * far);
        }
      } else if (e.food) {
        if (!items.some((i) => i.kind === e.food)) {
          // not on stage yet: it takes the place of the last one
          const old = items.pop()!;
          root.remove(old.body);
          free(old.body);
          items.push({ ...make(e.food, 0, 1, clock - 0.9), phase: old.phase, height: old.height });
        }
        focused = e.food;
        focusUntil = clock + 3.2;
      }
    },
    setStill(value: boolean) { stopped = value; if (value) { stop(); clock = Math.max(clock, 6); draw(); } else run(); },
    dispose() {
      stop();
      watch.disconnect();
      removeEventListener('resize', onResize);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisible);
      canvas.removeEventListener('webglcontextlost', onLost);
      free(scene);
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

function free(o: Object3D) {
  o.traverse((x) => {
    const m = x as Object3D & { geometry?: BufferGeometry; material?: MeshStandardMaterial };
    m.geometry?.dispose();
    m.material?.map?.dispose();
    m.material?.dispose();
  });
}
