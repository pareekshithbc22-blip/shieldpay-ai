import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const FIELD = 2.25; // radius of the protective field
const CYCLE = 3.4; // seconds for one payment request
const HIT = 0.42; // part of the cycle at which a request reaches the field

function shieldShape(scale) {
  const shape = new THREE.Shape();
  const p = (x, y) => [x * scale, y * scale];
  shape.moveTo(...p(0, 14));
  shape.lineTo(...p(-12, 9.5));
  shape.lineTo(...p(-12, 1));
  shape.bezierCurveTo(...p(-12, -6.5), ...p(-7, -11.8), ...p(0, -14));
  shape.bezierCurveTo(...p(7, -11.8), ...p(12, -6.5), ...p(12, 1));
  shape.lineTo(...p(12, 9.5));
  shape.closePath();
  return shape;
}

function drawing(width, height, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export const FONT = '"DM Sans Variable", "Anek Devanagari Variable", "Anek Kannada Variable", "Anek Tamil Variable", "Anek Telugu Variable", "Anek Bangla Variable", "Anek Gujarati Variable", "Anek Malayalam Variable", "Anek Odia Variable", "Anek Gurmukhi Variable", sans-serif';

function coinFace() {
  return drawing(256, 256, (c) => {
    const shine = c.createLinearGradient(30, 20, 226, 236);
    shine.addColorStop(0, "#ffe9a3");
    shine.addColorStop(0.5, "#f3b93c");
    shine.addColorStop(1, "#d9921a");
    c.fillStyle = shine;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#a96a08";
    c.lineWidth = 7;
    c.beginPath();
    c.arc(128, 128, 102, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#7d4b02";
    c.font = `700 138px ${FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("₹", 128, 137);
  });
}

function fit(c, text, width, size, weight) {
  let px = size;
  do {
    c.font = `${weight} ${px}px ${FONT}`;
    px -= 2;
  } while (c.measureText(text).width > width && px > 18);
}

/** The front of a payment request, before and after it is judged. */
function cardFace({ payee, amount, held, verdict }, judged) {
  return drawing(640, 352, (c, w, h) => {
    const color = held ? "#c8283f" : "#0a7446";
    c.fillStyle = judged ? color : "#ffffff";
    c.fillRect(0, 0, w, h);
    c.fillStyle = judged ? "#ffffff" : "#4b645b";
    fit(c, payee, w - 90, 42, 600);
    c.fillText(payee, 46, 92);
    c.fillStyle = judged ? "#ffffff" : "#07261e";
    fit(c, amount, w - 90, 104, 700);
    c.fillText(amount, 42, 212);
    c.fillStyle = judged ? "#ffffff" : held ? "#fde6e8" : "#dcf6e7";
    c.beginPath();
    c.roundRect(42, 252, judged ? 300 : 210, 62, 14);
    c.fill();
    c.fillStyle = color;
    if (judged) {
      fit(c, verdict, 260, 38, 700);
      c.fillText(verdict, 62, 296);
    } else c.fillRect(66, 276, 162, 13);
  });
}

const FIELD_VERTEX = `varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-p.xyz); vP = normalize(position); gl_Position = projectionMatrix*p; }`;
const FIELD_FRAGMENT = `uniform vec3 base; uniform vec3 alarm; uniform vec3 hit; uniform float age; uniform float scam; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){
  float rim = pow(1.0 - abs(dot(vN, vV)), 2.6);
  float far = acos(clamp(dot(vP, normalize(hit)), -1.0, 1.0));
  float wave = exp(-pow((far - age*2.1)*5.5, 2.0)) * exp(-age*1.7);
  float glow = exp(-far*3.2) * exp(-age*2.4);
  vec3 c = mix(base, alarm, clamp((wave+glow)*scam*1.6, 0.0, 1.0));
  gl_FragColor = vec4(c, clamp(rim*0.55 + wave*0.55 + glow*0.5, 0.0, 0.85));
}`;

/**
 * A shield, coins circling inside its field, and payment requests flying in.
 * Scams bounce off the field. A genuine bill passes through.
 */
export function createShieldScene(canvas, { requests, colors, compact = false, still = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const light = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = light.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.85;
  const sun = new THREE.DirectionalLight("#ffffff", 2.2);
  sun.position.set(-4, 6, 7);
  scene.add(sun);

  const world = new THREE.Group();
  scene.add(world);

  const shield = new THREE.Group();
  const bevel = { bevelEnabled: true, bevelSegments: 8, curveSegments: 40 };
  const outer = new THREE.ExtrudeGeometry(shieldShape(0.098), { ...bevel, depth: 0.3, bevelSize: 0.09, bevelThickness: 0.1 });
  outer.translate(0, 0, -0.15);
  shield.add(new THREE.Mesh(outer, new THREE.MeshPhysicalMaterial({ color: colors.brand, metalness: 0.45, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 })));
  const inner = new THREE.ExtrudeGeometry(shieldShape(0.076), { ...bevel, depth: 0.1, bevelSize: 0.04, bevelThickness: 0.05 });
  inner.translate(0, 0, 0.22);
  shield.add(new THREE.Mesh(inner, new THREE.MeshPhysicalMaterial({ color: colors.bar, metalness: 0.25, roughness: 0.2, clearcoat: 1 })));
  const tick = new THREE.MeshPhysicalMaterial({ color: "#f3ffe0", roughness: 0.25, clearcoat: 1 });
  for (const [ax, ay, bx, by] of [[-0.5, -0.02, -0.14, -0.4], [-0.14, -0.4, 0.55, 0.34]]) {
    const length = Math.hypot(bx - ax, by - ay);
    const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, length, 8, 20), tick);
    bar.position.set((ax + bx) / 2, (ay + by) / 2, 0.42);
    bar.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
    shield.add(bar);
  }
  world.add(shield);

  const face = coinFace();
  const gold = new THREE.MeshStandardMaterial({ color: "#e0a02a", metalness: 0.85, roughness: 0.3 });
  const front = new THREE.MeshStandardMaterial({ map: face, metalness: 0.35, roughness: 0.34 });
  const coinShape = new THREE.CylinderGeometry(0.33, 0.33, 0.075, 56, 1, true);
  coinShape.rotateX(Math.PI / 2);
  // Two separate faces, so the ₹ reads the right way round on both sides.
  const coinSide = new THREE.CircleGeometry(0.33, 56);
  const coins = Array.from({ length: 6 }, () => {
    const coin = new THREE.Group();
    const heads = new THREE.Mesh(coinSide, front);
    const tails = new THREE.Mesh(coinSide, front);
    heads.position.z = 0.0375;
    tails.position.z = -0.0375;
    tails.rotation.y = Math.PI;
    coin.add(new THREE.Mesh(coinShape, gold), heads, tails);
    world.add(coin);
    return coin;
  });

  const field = new THREE.Mesh(new THREE.SphereGeometry(FIELD, 72, 48), new THREE.ShaderMaterial({
    vertexShader: FIELD_VERTEX, fragmentShader: FIELD_FRAGMENT, transparent: true, depthWrite: false,
    uniforms: { base: { value: new THREE.Color(colors.bar) }, alarm: { value: new THREE.Color("#e0405a") }, hit: { value: new THREE.Vector3(1, 0, 0) }, age: { value: 9 }, scam: { value: 0 } },
  }));
  world.add(field);

  const paper = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5, transparent: true });
  const body = new RoundedBoxGeometry(2.36, 1.3, 0.07, 4, 0.035);
  const plate = new THREE.PlaneGeometry(2.29, 1.26);
  const angles = [[0.8, 0.55, 0.75], [-0.85, 0.55, 0.72], [0.78, -0.62, 0.72]];
  const cards = compact ? [] : requests.map((request, index) => {
    const before = cardFace(request, false);
    const after = cardFace(request, true);
    const print = new THREE.MeshBasicMaterial({ map: before, transparent: true, toneMapped: false });
    const group = new THREE.Group();
    const sheet = new THREE.Mesh(plate, print);
    sheet.position.z = 0.037;
    const back = paper.clone();
    group.add(new THREE.Mesh(body, back), sheet);
    group.visible = false;
    world.add(group);
    return { group, print, back, before, after, held: request.held, way: new THREE.Vector3(...angles[index % angles.length]).normalize() };
  });

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let scroll = 0;
  const ease = (v) => 1 - (1 - v) ** 3;

  function place(time) {
    pointer.sx += (pointer.x - pointer.sx) * 0.06;
    pointer.sy += (pointer.y - pointer.sy) * 0.06;
    world.rotation.y = pointer.sx * 0.28;
    world.rotation.x = pointer.sy * 0.16;
    shield.rotation.y = Math.sin(time * 0.7) * 0.38 + scroll * 2.4;
    shield.position.y = Math.sin(time * 1.1) * 0.06;
    coins.forEach((coin, i) => {
      const angle = time * 0.42 + (i / coins.length) * Math.PI * 2;
      coin.position.set(Math.cos(angle) * 1.66, Math.sin(angle * 2 + i) * 0.3 - 0.1, Math.sin(angle) * 1.4);
      coin.rotation.set(0.12, time * 1.1 + i * 1.3, 0.1);
    });
    if (!cards.length) return;
    const at = Math.floor(time / CYCLE) % cards.length;
    const t = (time % CYCLE) / CYCLE;
    cards.forEach((card, i) => { card.group.visible = i === at; });
    const { group, print, back, before, after, held, way } = cards[at];
    const judged = t >= HIT;
    print.map = judged ? after : before;
    back.color.set(judged ? (held ? "#c8283f" : "#0a7446") : "#ffffff");
    const u = field.material.uniforms;
    u.hit.value.copy(way);
    u.age.value = judged ? ((t - HIT) * CYCLE) / 1.1 : 9;
    u.scam.value = held ? 1 : 0;
    const edge = FIELD + 0.3;
    let fade = 1;
    if (!judged) {
      const v = t / HIT;
      group.position.copy(way).multiplyScalar(edge + (1 - ease(v)) * 3);
      group.position.z -= (1 - ease(v)) * 7; // from the distance towards the viewer
      group.rotation.set((1 - v) * 0.5, (1 - v) * way.x * -1.1, (1 - v) * way.x * 0.35);
      group.scale.setScalar(0.72 + v * 0.28);
      fade = Math.min(1, v * 4);
    } else {
      const v = (t - HIT) / (1 - HIT);
      if (held) {
        // Bounce back a little, stay long enough to be read, then drop away.
        const away = Math.max(0, (v - 0.55) / 0.45);
        group.position.copy(way).multiplyScalar(edge + Math.sin(Math.min(1, v * 3) * Math.PI) * 0.35 + away * 1.1);
        group.position.y -= away * away * 2.6;
        group.rotation.set(away * 1.3, way.x * away * 1.2, Math.sin(Math.min(1, v * 3) * Math.PI) * -0.16 * way.x + away * way.x * -0.9);
        group.scale.setScalar(1);
        fade = 1 - away;
      } else {
        const inside = Math.max(0, (v - 0.45) / 0.55);
        group.position.copy(way).multiplyScalar(edge * (1 - ease(inside) * 0.8));
        group.rotation.set(0, ease(inside) * way.x * 1.2, 0);
        group.scale.setScalar(1 - inside * 0.85);
        fade = 1 - Math.max(0, (inside - 0.7) / 0.3);
      }
    }
    group.position.z += 1.1;
    print.opacity = fade;
    back.opacity = fade;
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole scene in view whatever the shape of the box.
    const need = compact ? 5 : 6.9;
    const high = need / Math.min(1, camera.aspect * (compact ? 1 : 0.86));
    camera.position.z = Math.min(high, need * 1.7) / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.updateProjectionMatrix();
    if (still) draw(CYCLE * 0.62);
  }
  function draw(time) {
    place(time);
    renderer.render(scene, camera);
  }

  let frame = 0;
  let running = false;
  let clock = 0;
  let last = 0;
  function loop(now) {
    frame = requestAnimationFrame(loop);
    clock += Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    draw(clock);
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  resize();

  return {
    point(x, y) { pointer.x = x; pointer.y = y; },
    scroll(value) { scroll = value; },
    run(on) {
      if (still || on === running) return;
      running = on;
      if (on) { last = performance.now(); frame = requestAnimationFrame(loop); } else cancelAnimationFrame(frame);
    },
    drawAt: draw,
    dispose() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      scene.traverse((item) => {
        item.geometry?.dispose();
        for (const material of [item.material].flat().filter(Boolean)) {
          material.map?.dispose();
          material.dispose();
        }
      });
      cards.forEach(({ before, after }) => { before.dispose(); after.dispose(); });
      scene.environment.dispose();
      room.dispose();
      light.dispose();
      renderer.dispose();
    },
  };
}
