/**
 * logo3d.js: the product mark as a 3D block whose glyphs are pressed out of it, one calm 4 s move that lands
 * and holds.
 *
 *   const logo = createLogo3D(canvas, { three, addons: { SVGLoader, RoomEnvironment, RectAreaLightUniformsLib }, svgText, mark: "t8n" });
 *   if (!logo) showSvgFallback();          // no WebGL: the host keeps the flat SVG
 *   logo.renderAt(1.25);                    // any frame, alone: a pure function of t
 *
 * renderAt(t) reads nothing but t (and the pointer tilt the host set after the move, which the video path never
 * sets): no clock, no randomness, no state carried between frames, so frames can be drawn in any order.
 * three.js is injected (the namespace plus the addons), so the host decides where it comes from. The module
 * never fetches anything.
 */

export const DURATION = 4;

/**
 * Per-mark wiring: which SVG ids are the box and the raised glyphs, in press-out order, and the 2.0 s hit.
 * `glyphFill: true` raises each glyph in its own SVG fill (white glyphs keep the paper white, so pt8n's n stays
 * amber); `layerStep` lifts each later glyph a hair (scene units per glyph) so overlapping glyphs never share a plane.
 * Marks without them (t8n, bolt) draw every glyph paper white at one height, exactly as before.
 */
export const MARKS = {
  pt8n: { box: "pt8n-box", glyphs: ["pt8n-p", "pt8n-t", "pt8n-8", "pt8n-n"], hit: "amber", glyphFill: true, layerStep: 0.006 },
  t8n: { box: "t8n-box", glyphs: ["t8n-t", "t8n-8", "t8n-n"], hit: "amber" },
  bolt: {
    box: "bolt-box",
    glyphs: ["bolt-ring", "bolt-bolt"],
    hit: "bolt",
    // The cool glint travels down the bolt: SVG points from the top edge's middle, past the waist, to the tip.
    hitPath: [[195.6, 76.6], [203.5, 162], [151.4, 268.3]],
  },
};

// ---- timing (seconds) and pose (degrees) ---------------------------------------------------------------------
export const TIMING = {
  arrive: [0.0, 1.0], // edge-on to the three-quarter view, power3.out
  dolly: [0.0, 1.6], // the camera closes in: the block grows 0.86 -> 1 of its final size, power2.out
  press: { start: 0.7, stagger: 0.14, duration: 0.5 }, // recessed -> flush -> raised, back.out(1.6)
  sweep: [1.7, 2.4], // one soft specular band crosses the face, left to right, strongest at the hit
  hit: 2.0, // amber rim glint (pt8n, t8n) or a cool glint down the bolt (bolt)
  square: [1.7, 2.6], // three-quarter view -> rest pose, power2.inOut; still from 2.6
};
const POSE = {
  from: { rotY: -100, rotX: 12 }, // edge-on plus a little: frame 0 never shows the back
  threeQuarter: { rotY: -24, rotX: 10 },
  rest: { rotY: -8, rotX: 4 },
  tiltMax: 6, // pointer tilt, web only (a host may pass o.tilt = { x, y } in degrees; S13: 22 and 13 on the landing)
};

// ---- geometry (scene units; the box is 2 units wide) ----------------------------------------------------------
const BOX_W = 2;
const SLAB_DEPTH = 0.4; // 20 % of the width
const SLAB_BEVEL = 0.06; // 3 % of the width, 6 segments: a round rim that carries a continuous highlight
const POCKET = 0.05; // the glyphs start debossed 2.5 % of the width into the face
const RELIEF = 0.09; // and end raised 4.5 % of the width above it
const GLYPH_BEVEL = 0.012; // each glyph's own small bevel: a lit top edge, a shaded bottom edge
const GLYPH_LEN = POCKET + RELIEF + 0.12; // long enough that its back never shows
const FLOOR_GAP = 0.08;
const FACE_ROUGH_MOVING = 0.3;
const FACE_ROUGH_REST = 0.58;

// ---- framing --------------------------------------------------------------------------------------------------
const FOV = 30;
const CAM_ELEV = 14; // degrees above the block: enough floor to read the contact shadow
const BLOCK_FRAC = 0.38; // block height / frame height at rest
const OPTICAL_LIFT = 0.04; // block centre sits 4 % of the frame height above the middle

// ---- eases (GSAP-equivalent, written out so the module needs nothing but three) -------------------------------
const clamp01 = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
const power3Out = (u) => 1 - Math.pow(1 - u, 3);
const power2Out = (u) => 1 - (1 - u) * (1 - u);
const power2InOut = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
const backOut = (u, c = 1.6) => 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
const sineInOut = (u) => -(Math.cos(Math.PI * u) - 1) / 2;
const lerp = (a, b, u) => a + (b - a) * u;
const span = (t, [a, b]) => clamp01((t - a) / (b - a));
const DEG = Math.PI / 180;

/** Exact, frame-rate independent critically damped step (used only for the web pointer tilt). */
function dampStep(state, target, omega, dt) {
  const x = state.x - target;
  const temp = (state.v + omega * x) * dt;
  const k = Math.exp(-omega * dt);
  state.v = (state.v - omega * temp) * k;
  state.x = target + (x + temp) * k;
}

/** Box fill: a solid colour, or the stops of a linear gradient when it is `url(#id)`. */
function readBoxFill(svgText, boxId) {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const svg = doc.documentElement;
  const vb = (svg.getAttribute("viewBox") || "0 0 100 100").trim().split(/[\s,]+/).map(Number);
  const box = doc.getElementById(boxId);
  const fill = (box && box.getAttribute("fill")) || "#000000";
  const m = /url\(#([^)]+)\)/.exec(fill);
  let gradient = null;
  if (m) {
    const g = doc.getElementById(m[1]);
    const num = (n, d) => (g.getAttribute(n) == null ? d : parseFloat(g.getAttribute(n)));
    gradient = {
      x1: num("x1", 0), y1: num("y1", 0), x2: num("x2", 1), y2: num("y2", 0),
      stops: [...g.querySelectorAll("stop")].map((s) => [parseFloat(s.getAttribute("offset")), s.getAttribute("stop-color")]),
    };
  }
  return { viewBox: vb, fill: m ? null : fill, gradient };
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} o
 * @param {object} o.three        the three.js namespace (import * as THREE from "three")
 * @param {object} o.addons       { SVGLoader, RoomEnvironment, RectAreaLightUniformsLib } from three/addons
 *                                (RectAreaLightUniformsLib is optional: without it the sweep is a point light)
 * @param {string} o.svgText      the mark's SVG markup (src/marks/<mark>.svg)
 * @param {"pt8n"|"t8n"|"bolt"} [o.mark] which mark's wiring to use (default "t8n")
 * @param {number} [o.width] [o.height] CSS px (default: the canvas client size)
 * @param {number} [o.pixelRatio] default min(devicePixelRatio, 2)
 * @param {string|null} [o.background] clear colour (e.g. "#F6F3EC"); null keeps the canvas transparent
 * @param {number} [o.blockFrac] block height / frame height at rest (default 0.38; a larger value needs a smaller canvas)
 * @param {{x: number, y: number}} [o.tilt] pointer tilt range in degrees (default 6 and 6), applied from the first
 *                                frame (blended with the arrival), with a glint light that follows it
 * @param {boolean} [o.rim] a cool back light on the block's rim, to part it from a dark ground of its own colour
 */
export function createLogo3D(canvas, o) {
  const THREE = o.three;
  const { SVGLoader, RoomEnvironment, RectAreaLightUniformsLib } = o.addons || {};
  const markName = o.mark || "t8n";
  const MARK = MARKS[markName];
  if (!THREE || !SVGLoader || !RoomEnvironment || !MARK || !o.svgText) throw new Error("createLogo3D: missing three, addons, svgText or unknown mark");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, alpha: o.background == null, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  } catch (e) {
    return null; // no WebGL: the host shows the SVG
  }
  if (!renderer || !renderer.getContext()) return null;

  let width = o.width || canvas.clientWidth || 800;
  let height = o.height || canvas.clientHeight || 450;
  renderer.setPixelRatio(o.pixelRatio || Math.min((typeof devicePixelRatio === "number" && devicePixelRatio) || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps mid-tones (the brand colours) where they are
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // soft PCF with a radius; only the glyphs' shadows on the face use it
  if (o.background != null) renderer.setClearColor(new THREE.Color(o.background), 1);
  else renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  const envTex = envRT.texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55; // glyphs; the slab materials carry their own envMap and intensity
  room.dispose();
  pmrem.dispose();

  // ---- camera: above the block; the "facing" pose tips the block back to meet it exactly ------------------------
  const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.1, 60);
  const FACE_TILT = CAM_ELEV * DEG;
  const blockFrac = o.blockFrac || BLOCK_FRAC;
  const tiltX = (o.tilt && o.tilt.x) || POSE.tiltMax;
  const tiltY = (o.tilt && o.tilt.y) || POSE.tiltMax;
  let restDist = 10;
  function frameCamera() {
    camera.aspect = width / height;
    const tanH = Math.tan((FOV * DEG) / 2);
    const dH = 2 / (blockFrac * 2 * tanH); // block height = blockFrac of the frame height
    const dW = 2 / (Math.max(0.6, blockFrac) * 2 * tanH * camera.aspect); // and never wider than that of the frame width
    restDist = Math.max(dH, dW);
    // Optical centre: shift the image (not the camera's aim, so no extra perspective) so the block sits higher.
    camera.setViewOffset(width, height, 0, OPTICAL_LIFT * height, width, height);
  }
  function placeCamera(dist) {
    camera.position.set(0, Math.sin(FACE_TILT) * dist, Math.cos(FACE_TILT) * dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  frameCamera();

  // ---- lights ------------------------------------------------------------------------------------------------------
  // One key, high and in front from the left: it grazes the face, so the glyphs cast short soft shadows on it and
  // the pockets are dark at the bottom. Its shadow map only covers the block (the floor shadow is a contact blob).
  const key = new THREE.DirectionalLight(0xfff8ef, 2.0);
  key.position.set(-2.2, 6.5, 4.2);
  key.target.position.set(0, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.012;
  const sc = key.shadow.camera;
  sc.left = -1.7; sc.right = 1.7; sc.top = 1.7; sc.bottom = -1.7; sc.near = 4; sc.far = 13;
  sc.updateProjectionMatrix();
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffffff, 0.3);
  fill.position.set(3, 1.5, 5);
  scene.add(fill);
  // S13: a cool rim from behind and above, so a purple block keeps its edge on a purple ground
  if (o.rim) {
    const rim = new THREE.DirectionalLight(0xf3e6ff, 2.4);
    rim.position.set(-1.5, 3.5, -4.5);
    scene.add(rim);
    const rim2 = new THREE.DirectionalLight(0xffd9a8, 1.2);
    rim2.position.set(3.5, -1, -3.5);
    scene.add(rim2);
  }

  // The sweep: a tall, narrow soft box passing in front of the block (a moving rect light, or a point light).
  let sweep;
  const useRect = !!RectAreaLightUniformsLib;
  if (useRect) {
    RectAreaLightUniformsLib.init();
    sweep = new THREE.RectAreaLight(0xfff6ea, 0, 0.25, 6);
  } else {
    sweep = new THREE.PointLight(0xfff6ea, 0, 0, 2);
  }
  scene.add(sweep);

  // ---- the contact shadow: a baked radial blob, multiplied onto the paper -------------------------------------------
  const BLOB_N = 256;
  const blobData = new Uint8Array(BLOB_N * BLOB_N * 4);
  const ink = [0x2a, 0x14, 0x28];
  for (let y = 0; y < BLOB_N; y++) for (let x = 0; x < BLOB_N; x++) {
    const dx = (x + 0.5) / BLOB_N * 2 - 1, dy = (y + 0.5) / BLOB_N * 2 - 1;
    const r = Math.sqrt(dx * dx + dy * dy);
    const a = r >= 1 ? 0 : Math.pow(1 - r * r, 2.2); // soft core, falls to exactly 0 at the edge
    const i = (y * BLOB_N + x) * 4;
    blobData[i] = ink[0]; blobData[i + 1] = ink[1]; blobData[i + 2] = ink[2]; blobData[i + 3] = Math.round(a * 255);
  }
  const blobTex = new THREE.DataTexture(blobData, BLOB_N, BLOB_N, THREE.RGBAFormat);
  blobTex.colorSpace = THREE.SRGBColorSpace;
  blobTex.magFilter = THREE.LinearFilter;
  blobTex.minFilter = THREE.LinearMipmapLinearFilter;
  blobTex.generateMipmaps = true;
  blobTex.needsUpdate = true;
  // Multiply: dst * (ink * a + (1 - a)). premultipliedAlpha makes the shader output ink * a (after the sRGB
  // conversion), and the custom factors do the rest, so the paper only ever gets darker, towards ink.
  const blobMat = new THREE.MeshBasicMaterial({
    map: blobTex, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false, premultipliedAlpha: true,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat);
  blob.rotation.order = "YXZ";
  blob.renderOrder = -20;
  const floorY = -BOX_W / 2 - FLOOR_GAP;
  scene.add(blob);

  // ---- the mark ------------------------------------------------------------------------------------------------------
  const fillInfo = readBoxFill(o.svgText, MARK.box);
  const [vbX, vbY, vbW, vbH] = fillInfo.viewBox;
  const S = BOX_W / vbW;
  const BOX_H = vbH * S;
  const toLocal = (x, y) => new THREE.Vector2((x - vbX - vbW / 2) * S, (vbH / 2 - (y - vbY)) * S);

  const data = new SVGLoader().parse(o.svgText);
  const pathById = {};
  for (const p of data.paths) {
    const id = p.userData && p.userData.node && p.userData.node.id;
    if (id) pathById[id] = p;
  }

  /** SVG path -> three Shapes in local units (centred, y up), points dedup'd so triangulation stays clean. */
  function shapesFor(id) {
    const p = pathById[id];
    if (!p) throw new Error("createLogo3D: no #" + id + " in the SVG");
    const out = [];
    const clean = (pts) => {
      const r = [];
      for (const v of pts) {
        const q = toLocal(v.x, v.y);
        if (!r.length || r[r.length - 1].distanceToSquared(q) > 1e-10) r.push(q);
      }
      if (r.length > 1 && r[0].distanceToSquared(r[r.length - 1]) < 1e-10) r.pop();
      return r;
    };
    for (const sh of p.toShapes()) {
      const ex = sh.extractPoints(32);
      const shape = new THREE.Shape(clean(ex.shape));
      for (const h of ex.holes) shape.holes.push(new THREE.Path(clean(h)));
      out.push(shape);
    }
    return out;
  }

  // Caps take UVs from their position on the box (u, v in 0..1); side walls and bevels sample the middle tone.
  const uvGen = {
    generateTopUV(geometry, v, a, b, c) {
      const f = (i) => new THREE.Vector2(v[i * 3] / BOX_W + 0.5, v[i * 3 + 1] / BOX_H + 0.5);
      return [f(a), f(b), f(c)];
    },
    generateSideWallUV() {
      const m = new THREE.Vector2(0.5, 0.5);
      return [m, m.clone(), m.clone(), m.clone()];
    },
  };

  const disposables = [envRT, blobTex, blobMat, blob.geometry];
  const group = new THREE.Group();
  scene.add(group);

  // Box colour: the mark's own fill, or its gradient baked into a texture (it is the logo, not an effect).
  let boxTex = null;
  if (fillInfo.gradient) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 512;
    const ctx = cv.getContext("2d");
    const g = fillInfo.gradient;
    const lg = ctx.createLinearGradient(g.x1 * 512, g.y1 * 512, g.x2 * 512, g.y2 * 512);
    for (const [off, col] of g.stops) lg.addColorStop(off, col);
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, 512, 512);
    boxTex = new THREE.CanvasTexture(cv);
    boxTex.colorSpace = THREE.SRGBColorSpace;
    boxTex.anisotropy = 4;
    disposables.push(boxTex);
  }
  const tint = (mat, k) => { if (boxTex) { mat.map = boxTex; mat.color.setScalar(k); } else mat.color.set(fillInfo.fill).multiplyScalar(k); return mat; };

  // The face reads as brand colour (little sheen); the rim carries the brightness (a glossier bevel and sides).
  // Both skip the slab's own pixels where the glyph pockets are (stencil written by the pocket masks below).
  const stencilRead = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp };
  const faceMat = tint(new THREE.MeshPhysicalMaterial({ roughness: 0.58, metalness: 0, clearcoat: 0, specularIntensity: 0.3, envMap: envTex, envMapIntensity: 0.3, ...stencilRead }), 1);
  const rimMat = tint(new THREE.MeshPhysicalMaterial({ roughness: 0.32, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.22, specularIntensity: 0.9, envMap: envTex, envMapIntensity: 1.0, ...stencilRead }), 1);
  disposables.push(faceMat, rimMat);

  // Slab: the box outline extruded; bevelOffset = -bevelSize keeps the outer silhouette exactly the SVG's.
  const slabGeo = new THREE.ExtrudeGeometry(shapesFor(MARK.box), {
    depth: SLAB_DEPTH - 2 * SLAB_BEVEL, bevelEnabled: true, bevelThickness: SLAB_BEVEL, bevelSize: SLAB_BEVEL,
    bevelOffset: -SLAB_BEVEL, bevelSegments: 6, curveSegments: 32, UVGenerator: uvGen,
  });
  slabGeo.translate(0, 0, -SLAB_DEPTH / 2 + SLAB_BEVEL);
  const zFace = SLAB_DEPTH / 2;
  const slab = new THREE.Mesh(slabGeo, [faceMat, rimMat]); // group 0 = caps (the face), group 1 = sides and bevel
  slab.castShadow = true;
  slab.receiveShadow = true;
  group.add(slab);
  disposables.push(slabGeo);

  // Pockets: for each glyph, (a) a mask on the face plane that writes stencil 1 (so the face is not drawn there),
  // and (b) a sleeve, the glyph outline extruded POCKET deep and drawn from the inside (BackSide): its walls are the
  // pocket walls. The glyph itself slides inside the sleeve, from the pocket floor up through the face.
  const maskMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  const sleeveMat = tint(new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, side: THREE.BackSide, envMap: envTex, envMapIntensity: 0.25 }), 0.72);
  const glyphMat = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.62, metalness: 0 });
  disposables.push(maskMat, sleeveMat, glyphMat);

  const glyphs = MARK.glyphs.map((id) => {
    const shapes = shapesFor(id);
    const maskGeo = new THREE.ShapeGeometry(shapes, 32);
    maskGeo.translate(0, 0, zFace + 0.0004);
    const mask = new THREE.Mesh(maskGeo, maskMat);
    mask.renderOrder = -10;
    group.add(mask);

    const sleeveGeo = new THREE.ExtrudeGeometry(shapes, { depth: POCKET + 0.004, bevelEnabled: false, curveSegments: 32, UVGenerator: uvGen });
    sleeveGeo.translate(0, 0, zFace - POCKET - 0.004);
    const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
    sleeve.receiveShadow = true;
    group.add(sleeve);

    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: GLYPH_LEN - 2 * GLYPH_BEVEL, bevelEnabled: true, bevelThickness: GLYPH_BEVEL, bevelSize: GLYPH_BEVEL,
      bevelOffset: -GLYPH_BEVEL, bevelSegments: 3, curveSegments: 32,
    });
    geo.translate(0, 0, -(GLYPH_LEN - GLYPH_BEVEL)); // front cap at z = 0
    // Each glyph has its own copy of the material, so its shade can follow its depth (darker down in the pocket).
    const mat = glyphMat.clone();
    // The glyph's base colour: paper white, or (glyphFill marks) its own SVG fill when that is not white.
    const f = MARK.glyphFill && pathById[id].userData.style && pathById[id].userData.style.fill;
    mat.userData.base = new THREE.Color(f && !/^#?f{3}(f{3})?$/i.test(f) && f !== "white" ? f : 0xfffdf8);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    disposables.push(maskGeo, sleeveGeo, geo, mat);
    return m;
  });

  // The 2.0 s hit.
  let hitLight;
  let hitPath = null;
  if (MARK.hit === "amber") {
    // A warm rim glint from the upper right, just in front of the face: it catches the rounded top-right rim and
    // the glyphs' right edges, then is gone.
    hitLight = new THREE.PointLight(0xf2a03d, 0, 0, 2);
    hitLight.position.set(1.45, 1.45, zFace + 0.35);
  } else {
    hitLight = new THREE.PointLight(0xeef4ff, 0, 0, 2);
    hitPath = MARK.hitPath.map(([x, y]) => toLocal(x, y));
  }
  group.add(hitLight);

  // ---- pointer tilt (web only; renderAt blends it in from the first frame, S13) --------------------------------
  const tilt = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, tx: 0, ty: 0 };
  // the glint: a warm light in front of the face that follows the tilt, so the highlight moves with the pointer
  const glint = new THREE.PointLight(0xfff1dc, 0, 0, 2);
  scene.add(glint);

  // ---- the pure frame function -----------------------------------------------------------------------------------
  function pose(t) {
    const ua = power3Out(span(t, TIMING.arrive));
    const us = power2InOut(span(t, TIMING.square));
    let rotY = lerp(POSE.from.rotY, POSE.threeQuarter.rotY, ua);
    let rotX = lerp(POSE.from.rotX, POSE.threeQuarter.rotX, ua);
    rotY = lerp(rotY, POSE.rest.rotY, us);
    rotX = lerp(rotX, POSE.rest.rotX, us);
    const scale = lerp(0.86, 1, power2Out(span(t, TIMING.dolly)));
    return { rotY, rotX, scale, arrive: ua };
  }

  function renderAt(tIn) {
    const t = Math.max(0, Math.min(DURATION, Number(tIn) || 0));
    const p = pose(t);
    let rotY = p.rotY;
    let rotX = p.rotX;
    // the tilt follows the pointer from the first frame, blended in as the block turns to face the camera
    const w = 0.35 + 0.65 * p.arrive;
    rotY += tilt.x.x * tiltX * w;
    rotX += tilt.y.x * tiltY * w;
    const tm = Math.min(1, Math.hypot(tilt.x.x, tilt.y.x));
    glint.position.set(tilt.x.x * 2.2, 0.4 + tilt.y.x * 1.8, 2.6);
    glint.intensity = o.tilt ? 2 + 7 * tm : 0;
    glint.visible = glint.intensity > 0;
    // rotX > 0 tips the top back (the face looks up); FACE_TILT turns the face to the camera exactly.
    group.rotation.set(-(rotX * DEG + FACE_TILT), rotY * DEG, 0, "XYZ"); // yaw about its own upright, then tip back
    placeCamera(restDist / p.scale); // the dolly: the camera moves in, the block does not change size

    // Contact shadow: follows the block's turn, grows and darkens as it lands; offset away from the key light.
    blob.rotation.set(-Math.PI / 2, rotY * DEG, 0, "YXZ");
    const land = 0.35 + 0.65 * p.arrive;
    blob.scale.set(BOX_W * 1.25 * (0.8 + 0.2 * land), SLAB_DEPTH * 3.2 * (0.8 + 0.2 * land), 1);
    blob.position.set(0.15, floorY, 0.05); // a little to the right, away from the key light
    blobMat.opacity = 0.3 * land;

    // Glyphs: from the pocket floor up through the face to their raised height, with a small late overshoot.
    glyphs.forEach((m, i) => {
      const u = clamp01((t - (TIMING.press.start + i * TIMING.press.stagger)) / TIMING.press.duration);
      const k = u <= 0 ? 0 : backOut(u, 1.6);
      const z = -POCKET + 0.001 + (POCKET + RELIEF) * k + (MARK.layerStep ? i * MARK.layerStep * k : 0); // relative to the face
      m.position.z = zFace + z;
      // Occlusion in the pocket: the glyph top is shaded while it is below the face, its full colour once out.
      m.material.color.copy(m.material.userData.base).multiplyScalar(lerp(0.62, 1, clamp01((z + POCKET) / (POCKET + 0.02))));
    });

    // Face finish: a tighter satin while the block moves (so the sweep reads as a band), settling to a softer satin
    // by the rest pose, where a tighter finish would mirror the environment as a visible edge across the face.
    faceMat.roughness = lerp(FACE_ROUGH_MOVING, FACE_ROUGH_REST, power2InOut(span(t, [2.3, 2.6])));

    // Sweep: crosses left to right in front of the face, strongest at the hit, gone at 2.4 s.
    const us = span(t, TIMING.sweep);
    const bell = (c, s) => Math.exp(-0.5 * Math.pow((t - c) / s, 2));
    const env = us <= 0 || us >= 1 ? 0 : bell(TIMING.hit, 0.14) * Math.sin(Math.PI * us);
    // Path chosen so the strip crosses the mirror direction of the face (camera reflected about the face normal)
    // around 2.0 s: the band then travels across the face, left to right.
    sweep.position.set(lerp(-5.4, 0.6, sineInOut(us)), 2.0, 3.2);
    sweep.lookAt(0, 0, 0);
    sweep.intensity = (useRect ? 40 : 9) * env;
    sweep.visible = env > 0.001;

    // The hit: one bell, peak at 2.00 s, gone by 2.3 s.
    const dh = (t - TIMING.hit) / 0.1;
    const hb = Math.abs(dh) > 3 ? 0 : Math.exp(-0.5 * dh * dh);
    if (MARK.hit === "amber") {
      hitLight.intensity = 9 * hb;
    } else {
      const ut = clamp01((t - (TIMING.hit - 0.18)) / 0.36);
      const seg = ut * (hitPath.length - 1);
      const i0 = Math.min(hitPath.length - 2, Math.floor(seg));
      const f = seg - i0;
      hitLight.position.set(lerp(hitPath[i0].x, hitPath[i0 + 1].x, f), lerp(hitPath[i0].y, hitPath[i0 + 1].y, f), zFace + RELIEF + 0.1);
      hitLight.intensity = 0.4 * hb;
    }
    hitLight.visible = hb > 0;

    renderer.render(scene, camera);
  }

  return {
    duration: DURATION,
    mark: markName,
    renderAt,
    /** Where an SVG point of the face (viewBox units) lands on the canvas after the last renderAt, in CSS px. */
    projectSvgPoint(x, y) {
      group.updateMatrixWorld(true);
      const q = toLocal(x, y);
      const v = new THREE.Vector3(q.x, q.y, zFace).applyMatrix4(group.matrixWorld).project(camera);
      return { x: (v.x * 0.5 + 0.5) * width, y: (0.5 - v.y * 0.5) * height };
    },
    /** Pointer target in -1..1 (x right, y up). Web only; the video path never calls it. */
    setPointer(nx, ny) {
      tilt.tx = Math.max(-1, Math.min(1, nx || 0));
      tilt.ty = Math.max(-1, Math.min(1, ny || 0));
    },
    /** Advance the critically damped tilt by dt seconds; returns true while it is still moving. */
    stepPointer(dt) {
      const w = o.damping || 9; // S13: the landing passes a softer 6
      dampStep(tilt.x, tilt.tx, w, dt);
      dampStep(tilt.y, tilt.ty, w, dt);
      return Math.abs(tilt.x.x - tilt.tx) + Math.abs(tilt.y.x - tilt.ty) + Math.abs(tilt.x.v) + Math.abs(tilt.y.v) > 1e-4;
    },
    resize(w, h) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      frameCamera();
    },
    dispose() {
      for (const d of disposables) if (d && d.dispose) d.dispose();
      scene.environment = null;
      renderer.dispose();
    },
  };
}
