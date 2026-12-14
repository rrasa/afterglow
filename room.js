import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export function buildRoom(canvas, updateClock) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.1, 50);
  scene.background = new T.Color("#251933");
  const furniture = new T.Group();
  scene.add(furniture);
  const mat = (color) => new T.MeshStandardMaterial({ color, roughness: 0.8 });
  const lit = (color) => new T.MeshBasicMaterial({ color });
  function mesh(parent, geo, color, x, y, z) {
    const obj = new T.Mesh(geo, typeof color === "string" ? mat(color) : color);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function box(x, y, z, w, h, d, color, r = 0, parent = furniture) {
    return mesh(
      parent,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      color,
      x,
      y,
      z,
    );
  }
  function ball(x, y, z, w, h, d, color, parent = furniture) {
    const obj = mesh(parent, new T.SphereGeometry(1, 16, 12), color, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function tube(x, y, z, a, b, h, color, parent = furniture) {
    return mesh(parent, new T.CylinderGeometry(a, b, h, 24), color, x, y, z);
  }
  function line(points, r, color, parent = furniture) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    return mesh(
      parent,
      new T.TubeGeometry(path, 24, r, 7, false),
      color,
      0,
      0,
      0,
    );
  }
  const wood = "#6b3942",
    trim = "#472a37",
    cream = "#ffdbaf",
    black = "#292238";
  const hemi = new T.HemisphereLight(0xffe0f4, 0xbd80b8, 1.25);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffc6a1, 1.6);
  sun.position.set(4, 6, -2);
  scene.add(sun);
  function light(x, y, z, color, intensity, range) {
    const bulb = new T.PointLight(color, intensity, range, 1.65);
    bulb.position.set(x, y, z);
    scene.add(bulb);
    return bulb;
  }
  const lamp = light(-1.53, 1.96, 0.14, 0xffab58, 5, 4.3);
  light(2.7, 2.4, -0.25, 0xff9253, 3.3, 4);
  light(0, 1.5, 0.54, 0xa797ff, 0.65, 1.8);
  const skyMat = lit("#ffffff");
  const sky = mesh(scene, new T.PlaneGeometry(10, 5), skyMat, 0, 2.75, -1.67);
  const city = new T.TextureLoader().load("/sky.png");
  city.colorSpace = T.SRGBColorSpace;
  skyMat.map = city;
  box(0, 0.4, -1.48, 11, 1.5, 0.2, wood);
  for (const s of [-1, 1]) {
    box(s * 4.98, 2, -1.43, 3.6, 7, 0.3, "#694359");
    box(s * 3.19, 2.7, -1.22, 0.16, 4.5, 0.25, trim);
    box(s * 1.55, 2.8, -1.3, 0.075, 4.1, 0.1, trim);
    for (let i = 0; i < 7; i++) {
      const x = s * (3.02 + 0.115 * i);
      ball(
        x,
        2.86,
        -0.96 + 0.1 * Math.sin(i * 3),
        0.145,
        2.6,
        0.125,
        i % 2 ? "#80415d" : "#9e5267",
      );
    }
  }
  box(0, 1.11, -1.05, 7, 0.14, 0.7, "#b46a52");
  box(0, 3.83, -1.28, 6.5, 0.08, 0.1, trim);
  box(0, 5.6, -1.4, 13, 2.28, 0.3, wood);
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 96;
  const ctx = glowCanvas.getContext("2d"),
    gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.23, "#ffffff55");
  gradient.addColorStop(1, "#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  const soft = new T.CanvasTexture(glowCanvas);
  function glow(x, y, z, r, color) {
    const obj = new T.Sprite(
      new T.SpriteMaterial({
        map: soft,
        color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    obj.scale.set(r, r, 1);
    obj.position.set(x, y, z);
    scene.add(obj);
    return obj;
  }
  function shadow(x, y, z, w, d) {
    const m = new T.MeshBasicMaterial({
      map: soft,
      color: "#1a0d21",
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    });
    mesh(scene, new T.PlaneGeometry(w, d), m, x, y, z).rotation.x =
      -Math.PI / 2;
  }
  const cord = [];
  for (let i = 0; i <= 24; i++) {
    const x = (i - 12) * 0.285,
      y = 4.28 - 0.59 * Math.abs(Math.sin((i * Math.PI) / 12));
    cord.push([x, y, -0.75]);
    if (i % 2 === 1) {
      tube(x, y - 0.05, -0.75, 0.018, 0.018, 0.1, trim);
      ball(x, y - 0.12, -0.75, 0.048, 0.069, 0.048, lit("#fff6bd"));
      glow(x, y - 0.12, -0.69, 0.62, "#ff9d32");
    }
  }
  line(cord, 0.012, black);
  for (let i = 0; i < 12; i++)
    box(
      0,
      0.74,
      -0.93 + i * 0.285,
      10,
      0.15,
      0.282,
      ["#9d5947", "#a55f4b", "#985645"][i % 3],
    );
  const palette = [
    "#45647b",
    "#d38764",
    "#9d4c59",
    "#568779",
    "#d8ad76",
    "#705073",
  ];
  function books(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      const h = 0.43 + 0.16 * Math.sin(i * 4);
      box(x + i * 0.12, y + h / 2, z, 0.116, h, 0.28, palette[i % 6], 0.012);
      box(x + i * 0.12, y + h * 0.8, z + 0.142, 0.094, 0.018, 0.006, cream);
    }
  }
  function plant(x, y, z, s) {
    tube(x, y + 0.17 * s, z, 0.215 * s, 0.16 * s, 0.34 * s, "#dc9069");
    tube(x, y + 0.325 * s, z, 0.225 * s, 0.225 * s, 0.06 * s, "#f0b38a");
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        spread = 0.12 + i * 0.015;
      const leaf = ball(
        x + Math.cos(a) * s * spread,
        y + s * (0.82 - i * 0.023),
        z + Math.sin(a) * s * spread,
        0.098 * s,
        0.32 * s,
        0.065 * s,
        ["#57845c", "#365d50", "#849656"][i % 3],
      );
      leaf.rotation.z = -Math.cos(a) * i * 0.09;
      leaf.rotation.x = Math.sin(a) * i * 0.09;
    }
  }
  plant(-2.63, 1.18, -0.96, 1.05);
  plant(2.47, 1.18, -0.91, 0.93);
  books(1.22, 1.18, -0.98, 6);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = 1.02 + i * 0.86;
      box(3.86 * side, y, -0.65, 1.35, 0.08, 0.67, wood);
      books(3.35 * side - (side < 0 ? 0.75 : 0), y + 0.04, -0.5, 7);
    }
  }
  plant(-3.16, 0.82, 0.72, 1.43);
  for (let i = 0; i < 4; i++) {
    box(
      -2.54,
      0.88 + i * 0.124,
      0.55,
      0.71,
      0.12,
      0.64,
      palette[i],
      0.025,
    ).rotation.y = i * 0.08;
    box(-2.54, 0.88 + i * 0.124, 0.55, 0.66, 0.081, 0.65, cream);
  }
  shadow(-1.95, 0.82, 0.24, 1.6, 1);
  tube(-2.02, 0.87, 0.1, 0.26, 0.32, 0.1, black);
  line(
    [
      [-2.02, 0.9, 0.1],
      [-2.38, 1.8, 0.1],
      [-1.75, 2.45, 0.1],
    ],
    0.038,
    black,
  );
  ball(-2.38, 1.8, 0.1, 0.081, 0.081, 0.081, "#da9556");
  const shade = tube(-1.62, 2.31, 0.1, 0.13, 0.38, 0.39, "#da6840");
  shade.rotation.z = 0.35;
  const bulbMat = lit("#fff3b5");
  ball(-1.55, 2.13, 0.1, 0.29, 0.073, 0.28, bulbMat, scene).rotation.z = 0.35;
  const halo = glow(-1.5, 2.04, 0.18, 1.72, "#ff9d32");
  // Laptop and display
  shadow(0, 0.821, 0.52, 3.45, 2.25);
  box(0, 0.86, 0.54, 1.96, 0.083, 1.2, "#84788d", 0.039);
  box(0, 1.48, -0.044, 1.99, 1.25, 0.099, black, 0.047);
  const screen = document.createElement("canvas");
  screen.width = 768;
  screen.height = 432;
  const display = new T.CanvasTexture(screen);
  display.colorSpace = T.SRGBColorSpace;
  mesh(
    scene,
    new T.PlaneGeometry(1.87, 1.11),
    new T.MeshBasicMaterial({ map: display }),
    0,
    1.48,
    0.009,
  );
  for (let i = 0; i < 13; i++)
    for (let k = 0; k < 5; k++)
      box((i - 6) * 0.135, 0.915, 0.16 + k * 0.112, 0.121, 0.022, 0.091, black);
  box(0, 0.909, 0.905, 0.66, 0.012, 0.325, "#62576c");
  const mug = "#dae5d1";
  shadow(-1.35, 0.82, 0.94, 1, 0.7);
  tube(-1.35, 1.04, 0.91, 0.178, 0.143, 0.42, mug);
  tube(-1.35, 1.252, 0.91, 0.154, 0.154, 0.003, "#492122");
  mesh(
    furniture,
    new T.TorusGeometry(0.12, 0.032, 8, 24),
    mug,
    -1.526,
    1.05,
    0.91,
  );
  const steam = Array.from({ length: 3 }, (_, i) =>
    line(
      [
        [0, 0, 0],
        [0.02, 0.09, 0],
        [-0.025, 0.18, 0],
        [0, 0.25, 0],
      ],
      0.008,
      new T.MeshBasicMaterial({
        color: "#fff3e6",
        transparent: true,
        opacity: 0.4,
      }),
      scene,
    ),
  );
  box(0.0, 0.836, 1.7, 8, 0.03, 0.02, wood);
  const cushion = mat("#a45b72");
  box(2.04, 1.0, 0.31, 1.85, 0.36, 1.25, cushion, 0.16, scene);
  shadow(2, 1.19, 0.31, 2, 1.42);
  const cat = new T.Group();
  scene.add(cat);
  const ginger = "#f6924f";
  ball(0.13, 0.25, 0, 0.54, 0.32, 0.35, ginger, cat);
  const head = new T.Group();
  cat.add(head);
  head.position.set(-0.29, 0.32, 0.19);
  ball(0, 0, 0, 0.33, 0.29, 0.264, ginger, head);
  for (const s of [-1, 1]) {
    const ear = mesh(
      head,
      new T.ConeGeometry(0.145, 0.31, 4),
      ginger,
      s * 0.21,
      0.24,
      0,
    );
    ear.rotation.z = -s * 0.23;
    ball(s * 0.135, -0.21, 0.104, 0.115, 0.075, 0.17, cream, head);
    ball(s * 0.057, -0.065, 0.24, 0.074, 0.055, 0.035, cream, head);
    line(
      [
        [s * 0.075, 0.002, 0.263],
        [s * 0.13, -0.025, 0.244],
        [s * 0.184, 0.001, 0.223],
      ],
      0.012,
      black,
      head,
    );
  }
  ball(0, -0.04, 0.281, 0.028, 0.017, 0.012, "#813c43", head);
  for (let i = -1; i <= 1; i++)
    ball(i * 0.065, 0.189, 0.187, 0.022, 0.071, 0.019, "#b55939", head);
  const tail = line(
    [
      [0.52, 0.22, 0],
      [0.67, 0.25, 0.23],
      [0.45, 0.16, 0.39],
      [0.22, 0.14, 0.39],
    ],
    0.08,
    ginger,
    cat,
  );
  const paws = [-0.23, 0.37].map((x) =>
    ball(x, 0.08, 0, 0.12, 0.1, 0.21, cream, cat),
  );
  let walkTime = -10,
    petTime = -10;
  // Batch the static geometry to keep GPU submissions low on phones.
  const groups = new Map();
  furniture.updateMatrixWorld();
  for (const child of furniture.children) {
    const key = child.material.type + child.material.color.getHexString();
    if (!groups.has(key))
      groups.set(key, { material: child.material, parts: [] });
    const g = child.geometry.index
      ? child.geometry.toNonIndexed()
      : child.geometry;
    groups.get(key).parts.push(g.applyMatrix4(child.matrixWorld));
  }
  scene.remove(furniture);
  for (const { material, parts } of groups.values())
    scene.add(new T.Mesh(mergeGeometries(parts), material));
  const rain = new Float32Array(360 * 6);
  for (let i = 0; i < rain.length; i += 6) {
    rain[i] = Math.random() * 6 - 3;
    rain[i + 1] = Math.random() * 3.18;
    rain[i + 2] = rain[i + 5] = -1.17;
    rain[i + 3] = rain[i] - 0.019;
    rain[i + 4] = rain[i + 1] - 0.105;
  }
  const rainGeo = new T.BufferGeometry();
  rainGeo.setAttribute("position", new T.BufferAttribute(rain, 3));
  const rainLines = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({
      color: 0xe3eaff,
      transparent: true,
      opacity: 0.33,
    }),
  );
  rainLines.position.y = 1.25;
  scene.add(rainLines);
  let pan = 0,
    target = 0,
    drag = null,
    small = false;
  const anchors = [
    [-1.62, 2.65, 0.13],
    [0, 2.33, 0],
    [2.0, 2, 0.4],
  ];
  const pins = [...document.querySelectorAll(".pin")];
  const projected = new T.Vector3();
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    small = camera.aspect < 1;
    camera.fov = small ? 50 : Math.max(36, Math.min(49, 64 / camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.5));
    renderer.setSize(innerWidth, innerHeight, false);
  }
  resize();
  if (small) pan = target = 0.345;
  window.addEventListener("resize", resize);
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, target];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag)
      target = T.MathUtils.clamp(
        drag[1] + ((drag[0] - e.clientX) * 5) / innerWidth,
        -1,
        1,
      );
    else if (!small && e.pointerType === "mouse")
      target = (e.clientX / innerWidth - 0.5) * 0.45;
  };
  canvas.onlostpointercapture = () => (drag = null);
  let last = 0,
    stamp = "",
    mode = 1,
    cap = small ? 30 : 60,
    frames = 0,
    total = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = (now - last) / 1000;
    if (document.hidden || dt < 1 / cap - 0.002) return;
    last = now;
    if (dt < 0.25) {
      frames++;
      total += dt;
    }
    if (frames === 45 && total > 2.1) {
      renderer.setPixelRatio(Math.min(1, devicePixelRatio));
      cap = 24;
    }
    const t = now / 1000;
    pan += (target - pan) * (1 - Math.exp(-7 * dt));
    camera.position.set(
      pan * (small ? 1 : 1.8),
      small ? 2.87 : 2.82,
      small ? 7.25 : 6,
    );
    camera.lookAt(pan * (small ? 2.27 : 0.93), small ? 1.68 : 1.87, 0.1);
    camera.updateMatrixWorld();
    const walkingNow = t - walkTime < 8;
    anchors.forEach((a, i) => {
      const v = projected.set(...a).project(camera);
      pins[i].style.left = (v.x + 1) * 50 + "%";
      pins[i].style.top = (1 - v.y) * 50 + "%";
      pins[i].hidden = Math.abs(v.x) > 0.9 || (walkingNow && i === 2);
    });
    const label = updateClock();
    if (label !== stamp) {
      stamp = label;
      const g = screen.getContext("2d");
      const grad = g.createLinearGradient(0, 0, 0, 432);
      grad.addColorStop(0, "#32275b");
      grad.addColorStop(1, "#de7792");
      g.fillStyle = grad;
      g.fillRect(0, 0, 768, 432);
      for (let i = 0; i < 65; i++) {
        g.fillStyle = "#ffeecb";
        g.fillRect((i * 113) % 768, (i * i * 31) % 327, 2, 2);
      }
      for (let k = 0; k < 3; k++) {
        g.fillStyle = ["#965588", "#663f72", "#382e56"][k];
        for (let x = 0; x < 768; x++)
          g.fillRect(
            x,
            330 +
              k * 37 +
              Math.sin(x * 0.014 + k * 3) * 21 +
              Math.sin(x * 0.037) * 8,
            1,
            175,
          );
      }
      g.fillStyle = "#fff2d8";
      g.textAlign = "center";
      g.font = "112px Georgia";
      g.fillText(label, 384, 250);
      display.needsUpdate = true;
    }
    const phase = (t - walkTime) / 8,
      walking = phase >= 0 && phase < 1;
    const progress = walking ? Math.sin(Math.PI * phase) ** 2 : 0;
    cat.position.set(
      2.05 - 2.4 * progress,
      1.18 -
        0.36 * Math.min(progress * 10, 1) +
        (walking ? 0.045 * Math.sin(t * 16) : 0),
      0.35 + 1.29 * Math.min(progress * 7, 1),
    );
    cat.rotation.y = walking
      ? 0.1 +
        Math.PI *
          Math.min(1, Math.max(0, (phase - 0.46) * 12.5)) *
          Math.min(1, (1 - phase) * 10)
      : 0.1;
    cat.scale.y = (walking ? 1.18 : 0.88) + 0.024 * Math.sin(t * 2);
    paws.forEach(
      (paw, i) =>
        (paw.position.y = walking
          ? 0.06 + 0.05 * Math.sin(t * 16 + i * Math.PI)
          : 0.08),
    );
    head.rotation.z = t - petTime < 2 ? 0.21 * Math.sin(t * 6) : -0.08;
    tail.rotation.x = 0.17 * Math.sin(t * 2);
    steam.forEach((s, i) => {
      const f = (t * 0.64 + i / 3) % 1;
      s.position.set(-1.35 + Math.sin(t * 3 + i) * 0.04, 1.25 + f * 0.39, 0.91);
      s.material.opacity = 0.46 * (1 - f);
    });
    if (rainLines.visible) {
      for (let i = 1; i < rain.length; i += 6) {
        rain[i] = (rain[i] + 3.18 - Math.min(dt, 0.1) * 2.2) % 3.18;
        rain[i + 3] = rain[i] - 0.105;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return {
    lamp(on, color) {
      lamp.color.set(color);
      lamp.intensity = on ? 5 : 0;
      halo.visible = on;
      halo.material.color.set(color);
      bulbMat.color.set(on ? "#fff3b5" : "#705657");
    },
    sky(n) {
      mode = n;
      skyMat.color.set(["#fff5cd", "#ffffff", "#5d69a8"][mode]);
      hemi.intensity = [2, 1.25, 0.58][mode];
      sun.intensity = [2.9, 1.6, 0.27][mode];
      sky.scale.x = n === 0 ? -1 : 1;
      skyMat.side = T.DoubleSide;
    },
    rain(on) {
      rainLines.visible = on;
    },
    fabric(color) {
      cushion.color.set(color);
    },
    walk() {
      walkTime = performance.now() / 1000;
      target = 0.55;
    },
    pet() {
      petTime = performance.now() / 1000;
      target = 0.85;
    },
    view(n) {
      target = n;
    },
  };
}
