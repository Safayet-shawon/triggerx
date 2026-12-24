import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { screenCopy } from './opening-copy';

const smooth = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b);
const mix = THREE.MathUtils.lerp;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (options) => new THREE.MeshBasicMaterial(options);

function canvasMap(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Both faces are emitted by the LED matrix. Fade between them on the GPU,
// leaving the cabinet, support and adjacent buildings unlit.
function display(mark) {
  const logo = canvasMap(1800, 800, (ctx) => {
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, 1800, 800);
    ctx.fillStyle = '#ef1234';
    ctx.beginPath();
    for (const [x, y] of mark) ctx.lineTo(900 + (x - 50) * 7.42, 400 + (y - 50) * 7);
    ctx.closePath();
    ctx.fill();
  });
  const message = canvasMap(1800, 800, (ctx) => {
    ctx.fillStyle = '#040507';
    ctx.fillRect(0, 0, 1800, 800);
    ctx.textAlign = 'center';
    function line(text, size, y, ink) {
      ctx.font = '900 ' + size + 'px Archivo,Arial,sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText(text, 900, y, 1640);
    }
    line(screenCopy.title, 258, 336, '#faf9f4');
    line(screenCopy.line, 95, 522, '#e5e5e2');
    line(screenCopy.detail, 76, 666, '#bec4cc');
  });
  return new THREE.ShaderMaterial({
    uniforms: { logo: { value: logo }, message: { value: message }, progress: { value: 0 } },
    vertexShader: `varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D logo,message;uniform float progress;
      void main(){
        float wipe=smoothstep(st.x*.35,st.x*.35+.65,progress);
        vec3 color=mix(texture2D(logo,st).rgb,texture2D(message,st).rgb,wipe);
        vec2 pixels=st*vec2(648.,288.);
        float dots=1.-smoothstep(.32,.56,length(fract(pixels)-.5));
        color*=mix(.54+.63*dots,1.,smoothstep(.33,.9,fwidth(pixels.y)));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  });
}

// Pairs of lamps leave a shutter-length trace along each turning lane.
// A wider, dimmer pass projects the same moving lights onto the wet surface.
function exposures(scene, random) {
  const positions = [],
    uv = [],
    data = [],
    indices = [];
  function stream(points, tail) {
    const path = new THREE.CatmullRomCurve3(points.map(([x, z]) => V(x, 0, z)));
    const length = path.getLength();
    const offset = random() * 100,
      speed = 64 + random() * 38;
    for (const lamp of [-0.73, 0.73]) {
      for (const pass of [0, 1, 2]) {
        const base = positions.length / 3;
        const radius = [0.14, 0.7, 2.1][pass];
        for (let j = 0; j <= 128; j++) {
          const u = j / 128,
            p = path.getPointAt(u),
            t = path.getTangentAt(u);
          for (const side of [-1, 1]) {
            const d = lamp + side * radius;
            positions.push(p.x - t.z * d, pass === 2 ? 0.055 : 0.72, p.z + t.x * d);
            uv.push(u * length + offset, side);
            data.push(speed, tail ? 1 : 0, pass);
          }
          const k = base + j * 2;
          if (j < 128) indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
    }
  }
  for (const d of [2.8, 6.4, 10]) {
    stream(
      [
        [-320, -d],
        [320, -d],
      ],
      true,
    );
    stream(
      [
        [320, d],
        [-320, d],
      ],
      false,
    );
  }
  for (const d of [3.2, 7.2, 10.7]) {
    stream(
      [
        [-d, 310],
        [-d, 34],
        [-d - 0.5, 19],
        [-17, d + 1],
        [-40, d],
        [-320, d],
      ],
      true,
    );
    stream(
      [
        [320, d],
        [40, d],
        [19, d],
        [d, 17],
        [d, 35],
        [d, 310],
      ],
      false,
    );
  }
  const geometry = new THREE.BufferGeometry();
  for (const [name, values, n] of [
    ['position', positions, 3],
    ['uv', uv, 2],
    ['motion', data, 3],
  ])
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, n));
  geometry.setIndex(indices);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 } },
    vertexShader: `attribute vec3 motion;varying vec3 info;varying vec2 st;varying float depth;
    void main(){info=motion;st=uv;vec4 p=modelViewMatrix*vec4(position,1.);depth=-p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform float time;varying vec3 info;varying vec2 st;varying float depth;
      void main(){
        float d=mod(time*info.x-st.x,112.);
        float head=mod(d,56.);
        float streak=(1.-smoothstep(0.,d>56.?39.:53.,head))*(.62+.38*exp(-head));
        vec3 col=info.y>.5?vec3(1.,.075,.018):vec3(.77,.89,1.);
        float energy=info.z<.5?1.6:info.z<1.5?.56:.28;
        float alpha=energy*streak*(1.-smoothstep(0.,1.,abs(st.y)))*exp(-depth*.006);
        gl_FragColor=vec4(col,alpha);
      }`,
  });
  mat.forceSinglePass = true;
  scene.add(new THREE.Mesh(geometry, mat));
  return (time) => {
    mat.uniforms.time.value = time;
  };
}

export async function createJunction() {
  const loader = new THREE.TextureLoader();
  const [sky, wall, shop] = await Promise.all(
    ['skyline', 'towers', 'shops'].map(async (name) => {
      const image = await loader.loadAsync('/tex/night-' + name + '.webp');
      image.colorSpace = THREE.SRGBColorSpace;
      image.anisotropy = 4;
      return image;
    }),
  );
  await document.fonts.load('900 32px Archivo');
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#071026');
  scene.fog = new THREE.FogExp2('#091632', 0.0063);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.18, 1300);
  const canvas = renderer.domElement;
  canvas.id = 'junction';
  canvas.setAttribute('aria-label', 'Time-lapse traffic under the Trigger X billboard in Dhaka');
  let seed = 752;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function mesh(geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }
  const batches = new Map();
  function batch(mat, geo, x, y, z, ry = 0) {
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(geo.rotateY(ry).translate(x, y, z));
  }
  const box = (mat, x, y, z, w, h, d, ry = 0) => batch(mat, new THREE.BoxGeometry(w, h, d), x, y, z, ry);
  const steel = basic({ color: 0x151a24 }),
    dark = basic({ color: 0x060912 }),
    concrete = basic({ color: 0x383b43 });
  const lamp = basic({ color: 0xffefc7 }),
    stop = basic({ color: 0xff3013 }),
    go = basic({ color: 0x36ffc9 });
  const paint = basic({ color: 0xa4aaae });
  sky.wrapS = THREE.MirroredRepeatWrapping;
  sky.repeat.x = 4;
  // A closed dome keeps the top of the sky in frame on tall phone displays.
  const dome = new THREE.SphereGeometry(560, 96, 48);
  const { uv } = dome.attributes;
  const tint = [];
  for (let i = 0; i < uv.count; i++) {
    const v = 0.45 + (uv.getY(i) - 0.5) * 2.55;
    uv.setY(i, v);
    const light = 1 - 0.86 * smooth(0.8, 1.22, v);
    tint.push(light, light, light);
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  const skyline = mesh(
    dome,
    basic({ map: sky, vertexColors: true, side: THREE.BackSide, fog: false }),
    0,
    0,
    0,
  );
  const facade = basic({ map: wall }),
    store = basic({ map: shop, color: 0xacaebc });
  facade.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float lit=smoothstep(.12,.66,max(outgoingLight.r,outgoingLight.b));
      outgoingLight*=mix(vec3(.24,.29,.42),vec3(1.,.91,.8),lit);
      #include <opaque_fragment>
    `,
    );
  };
  // Four independent elevations in one atlas. Keep cap faces matte.
  function tower(x, z, w, h, d) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    for (let face = 0; face < 6; face++) {
      const column = Math.floor(random() * 4);
      for (let i = face * 4; i < face * 4 + 4; i++)
        uv.setXY(i, (column + 0.013 + 0.974 * uv.getX(i)) / 4, 0.012 + uv.getY(i) * 0.97);
    }
    batch(facade, g, x, h / 2, z);
    box(steel, x, h + 0.15, z, w + 0.35, 0.38, d + 0.35);
    for (const side of [-1, 1]) {
      box(concrete, x, h + 0.6, z + (side * d) / 2, w, 0.62, 0.2);
      box(concrete, x + (side * w) / 2, h + 0.6, z, 0.2, 0.62, d);
    }
    for (let i = 0; i < 4; i++) {
      box(concrete, x - 6 + 2.4 * i, h + 0.82, z + 6, 2, 1, 2);
      box(dark, x - 6 + 2.4 * i, h + 1.34, z + 6, 1.7, 0.1, 1.7);
    }
    box(dark, x, h + 1.65, z, w * 0.42, 3, d * 0.52);
    box(steel, x + w * 0.3, h + 2, z, 2.4, 4, 2.4);
    if (random() > 0.55) {
      box(steel, x, h + 6, z, 0.2, 11, 0.2);
      box(stop, x, h + 11.6, z, 0.27, 0.27, 0.27);
    }
  }
  function frontage(x, z, w, angle) {
    const plane = new THREE.PlaneGeometry(w, 7);
    const uv = plane.attributes.uv;
    const u = random() * 0.56;
    for (let i = 0; i < 4; i++) uv.setX(i, u + uv.getX(i) * 0.43);
    batch(store, plane, x, 3.6, z, angle);
    box(steel, x, 7.2, z, w, 0.45, 2, angle);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const p = 31 + i * 25;
      tower(side * 32, p, 23, 12 + random() * 22, 24);
      frontage(side * 20, p, 24, (-side * Math.PI) / 2);
      for (const bank of [-1, 1]) {
        tower(side * p, bank * 33, 24, 12 + random() * 23, 23);
        frontage(side * p, bank * 21, 24, bank < 0 ? 0 : Math.PI);
      }
      tower(side * 63, p, 28, 28 + random() * 42, 24);
    }
  }
  for (let i = -9; i <= 9; i++) {
    tower(i * 29, -78, 27, 14 + random() * 26, 28);
    tower(i * 32, -133, 29, 20 + random() * 45, 28);
  }

  const asphalt = canvasMap(1024, 1024, (q) => {
    const image = q.createImageData(1024, 1024);
    for (let i = 0; i < image.data.length; i += 4) {
      const n = 12 + random() * 22;
      image.data.set([n, n + 3, n + 10, 255], i);
    }
    q.putImageData(image, 0, 0);
    for (let i = 0; i < 2000; i++) {
      q.fillStyle = 'rgba(0,0,0,.14)';
      q.fillRect(random() * 1024, random() * 1024, 1 + random() * 4, random() * 150);
    }
  });
  asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping;
  asphalt.repeat.set(17, 17);
  mesh(new THREE.PlaneGeometry(750, 750), basic({ map: asphalt }), 0, 0, 0).rotation.x = -Math.PI / 2;
  const glow = canvasMap(128, 128, (q) => {
    const g = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.18, 'rgba(255,255,255,.38)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    q.fillStyle = g;
    q.fillRect(0, 0, 128, 128);
  });
  const pool = basic({
    transparent: true,
    map: glow,
    color: 0xffbf70,
    depthWrite: false,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
  });
  const flare = basic({
    map: glow,
    color: 0xffde95,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.54,
    side: THREE.DoubleSide,
  });
  for (const side of [-1, 1]) {
    box(concrete, side * 16, 0.14, 162, 5, 0.29, 297);
    box(steel, side * 16, 0.35, 162, 4.7, 0.16, 297);
    box(paint, side * 12.7, 0.03, 160, 0.15, 0.02, 284);
    box(paint, 0, 0.03, side * 12.9, 562, 0.02, 0.14);
    for (let i = 0; i < 35; i++) {
      for (const lane of [4.7, 8.5]) {
        box(paint, side * lane, 0.025, 26 + i * 8, 0.13, 0.02, 3);
        box(paint, 23 + i * 8, 0.025, side * lane, 3, 0.02, 0.13);
        box(paint, -23 - i * 8, 0.025, side * lane, 3, 0.02, 0.13);
      }
    }
    for (let i = 0; i < 10; i++) {
      const z = 15 + i * 27;
      box(steel, side * 14, 5, z, 0.22, 10, 0.22);
      box(steel, side * 12.6, 10, z, 3, 0.21, 0.29);
      box(lamp, side * 11.3, 9.89, z, 1.4, 0.22, 0.46);
      batch(flare, new THREE.PlaneGeometry(5, 5), side * 11.3, 9.85, z + 0.25);
      batch(pool, new THREE.PlaneGeometry(18, 27).rotateX(-Math.PI / 2), side * 10, 0.042, z);
      for (const bank of [-1, 1]) {
        const x = side * (24 + i * 29);
        box(steel, x, 5, bank * 14, 0.22, 10, 0.22);
        box(lamp, x, 10, bank * 14, 1.6, 0.2, 0.56);
        batch(flare, new THREE.PlaneGeometry(5, 5), x, 10, bank * 14 + 0.31);
        batch(pool, new THREE.PlaneGeometry(21, 20).rotateX(-Math.PI / 2), x, 0.045, bank * 10);
      }
    }
    // Cantilevered signal heads at the two corners.
    box(steel, side * 13, 3.65, 13, 0.24, 7.3, 0.24);
    box(steel, side * 9, 7.3, 13, 8, 0.2, 0.2);
    for (const pos of [6, 10]) {
      box(dark, side * pos, 6.4, 13, 0.68, 1.95, 0.43);
      for (let j = 0; j < 3; j++) {
        const lit = j === (side === 1 ? 2 : 0);
        batch(
          lit ? (side === 1 ? go : stop) : steel,
          new THREE.CircleGeometry(0.216, 20),
          side * pos,
          7 - j * 0.59,
          13.23,
        );
      }
    }
  }
  for (let i = -11; i <= 11; i++) {
    box(paint, i * 1.1, 0.032, 16, 0.48, 0.02, 3.5);
    for (const side of [-1, 1]) box(paint, side * 16, 0.032, i * 1.1, 3.5, 0.02, 0.48);
  }
  box(steel, 0, 0.22, 155, 1.6, 0.44, 264);
  for (let i = 0; i < 104; i++) box(i % 2 ? steel : paint, 0, 0.49, 24 + i * 2.5, 1.7, 0.13, 2.5);
  box(steel, 0, 0.32, -32, 38, 0.65, 35);
  // Planted refuge, alternating kerb stones and a commercial podium
  // behind the screen. Speckled canopy edges catch the shop lighting.
  for (let i = -18; i <= 18; i++) {
    box(i % 2 ? steel : paint, i, 0.46, -14.45, 1, 0.46, 0.3);
  }
  box(dark, 0, 4, -52, 40, 8, 15);
  frontage(-10, -44, 20, 0);
  frontage(10, -44, 20, 0);
  const canopy = canvasMap(512, 512, (q) => {
    q.lineCap = 'round';
    for (let i = 0; i < 45; i++) {
      const a = random() * Math.PI * 2,
        r = Math.sqrt(random()) * 162;
      const x = 256 + r * Math.cos(a),
        y = 253 + r * Math.sin(a);
      q.lineWidth = 6;
      q.strokeStyle = '#11171a';
      q.beginPath();
      q.moveTo(256, 456);
      q.quadraticCurveTo(265, 340, x, y);
      q.stroke();
      for (let k = 0; k < 390; k++) {
        const theta = random() * Math.PI * 2,
          d = Math.sqrt(random()) * 78;
        q.fillStyle = ['#070f10', '#0e1717', '#18241c', '#171e14', '#354129'][Math.floor(random() * 5)];
        q.fillRect(x + Math.cos(theta) * d, y + Math.sin(theta) * d, 5 + random() * 10, 5 + random() * 6);
      }
    }
  });
  const leaves = basic({ map: canopy, alphaTest: 0.4, side: THREE.DoubleSide });
  function tree(x, z, h) {
    box(dark, x, h * 0.3, z, 0.22, h * 0.6, 0.22);
    for (let k = 0; k < 2; k++)
      batch(leaves, new THREE.PlaneGeometry(h * 0.87, h * 0.83), x, h * 0.69, z, (k * Math.PI) / 2);
  }
  for (let i = -4; i <= 4; i++) tree(i * 4.2, -17.8, 5 + random() * 3);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const p = 20 + i * 14;
      tree(side * 16.8, p, 6 + random() * 5);
      tree(side * p, -16.7, 6 + random() * 4);
      tree(side * p, 16.8, 6 + random() * 4);
    }
  }
  for (let i = 0; i < 42; i++) tree(0, 27 + i * 3, 1.6 + random() * 0.5);
  // No light fixtures on the display. All light comes from its pixels.
  box(dark, 0, 18, -20.6, 36.44, 16.42, 1.08);
  for (const x of [-12, 12]) {
    box(concrete, x, 1, -21, 4, 2, 4);
    box(steel, x, 6, -21, 1.4, 11, 1.65);
    for (let i = 0; i < 9; i++) box(dark, x, 2 + i, -21, 1.6, 0.12, 1.8);
  }
  box(steel, 0, 9.55, -21, 34, 0.65, 1);
  // Same outline as public/intro/src/logo.js.
  const panel = display([
    [1.6, 0],
    [31.6, 0],
    [50.2, 28.6],
    [69, 0],
    [97.7, 0],
    [66, 50],
    [99.9, 100],
    [69.2, 100],
    [49.8, 69.1],
    [30.5, 100],
    [0.1, 100],
    [34, 50],
  ]);
  mesh(new THREE.PlaneGeometry(36, 16), panel, 0, 18, -20);
  for (const [mat, geos] of batches) {
    mesh(mergeGeometries(geos), mat, 0, 0, 0);
    geos.forEach((g) => g.dispose());
  }
  const traffic = exposures(scene, random);
  let resolutionLimit = 1800;
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    // Avoid centring the panorama's mirror seam in a narrow crop.
    skyline.rotation.y = camera.aspect < 1 ? Math.PI / 4 : 0;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.5, resolutionLimit / Math.max(innerWidth, innerHeight)),
    );
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  addEventListener('resize', resize);
  function render(t) {
    // Match the intro card's red X in screen space before moving the lens.
    const aspect = camera.aspect;
    const fit = aspect >= 1.2 ? Math.max(innerWidth / 1920, innerHeight / 1080) : innerWidth / 1300;
    const unit = 14 / (1080 * 1.28 * fit);
    const start = (innerHeight * unit) / (2 * Math.tan((Math.PI * 48) / 360));
    const pull = smooth(0, 3.7, t);
    const lift = smooth(4.55, 8.1, t);
    const rush = smooth(7.9, 11.8, t);
    const turn = smooth(9.4, 11.9, t);
    const mobile = 1 - smooth(0.55, 1.25, aspect);
    const distance = mix(start, 44 + mobile * 11, pull) + lift * (68 + mobile * 6);
    const offset = mix(-1920 * 0.29 * fit * unit, -3.5, pull) + lift * 8;
    camera.position.set(
      offset * (1 - rush) + turn * 39,
      18 + pull * 1.7 + lift * 37 - rush * 44,
      -20 + distance - rush * (distance - 20),
    );
    camera.fov = 48 + mobile * 42 * pull + lift * 7 + rush * 9;
    camera.lookAt(mix(offset, 0, pull) + turn * 90, 18 - lift * 6 - turn * 3, -20 + turn * 21);
    camera.rotateZ(Math.sin(lift * Math.PI) * 0.038 - Math.sin(turn * Math.PI) * 0.12);
    camera.updateProjectionMatrix();
    skyline.position.copy(camera.position);
    panel.uniforms.progress.value = smooth(2.75, 3.7, t);
    traffic(t);
    renderer.render(scene, camera);
  }
  function dispose() {
    removeEventListener('resize', resize);
    scene.traverse((m) => {
      if (m.isMesh) {
        m.geometry.dispose();
        m.material.map?.dispose();
        m.material.dispose();
      }
    });
    panel.uniforms.logo.value.dispose();
    panel.uniforms.message.value.dispose();
    renderer.dispose();
    canvas.remove();
  }
  function lowerResolution() {
    if (resolutionLimit <= 750) return;
    resolutionLimit = 750;
    resize();
  }
  return { canvas, render, dispose, lowerResolution };
}
