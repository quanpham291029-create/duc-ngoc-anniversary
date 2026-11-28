import * as THREE from 'three';

export type CosmosMode =
  | 'stars'
  | 'spiral'
  | 'loveRain'
  | 'universe'
  | 'universeText'
  | 'heart'
  | 'heartText'
  | 'heartPortrait'
  | 'photoSphere'
  | 'finale';

const PARTICLE_COUNT = 28000;
const RING_COUNT = 3200;
const NEBULA_COUNT = 22000;

function createGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,195,230,0.42)'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.32, mid);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function createLoveRainTextTexture(text: string): { tex: THREE.CanvasTexture; aspect: number } {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const font = '600 50px "Mali", "Be Vietnam Pro", sans-serif';
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const w = Math.min(2048, Math.ceil(metrics.width) + 120);
  const h = 110;
  c.width = w;
  c.height = h;

  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  [16, 8, 3].forEach((blur) => {
    ctx.shadowColor = '#00ff00';
    ctx.shadowBlur = blur;
    ctx.fillStyle = 'rgba(0, 255, 0, 0.55)';
    ctx.fillText(text, w / 2, h / 2);
  });

  ctx.shadowColor = '#ff0000';
  ctx.shadowBlur = 2;
  ctx.fillStyle = '#ffff00';
  ctx.fillText(text, w / 2, h / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  return { tex, aspect: w / h };
}

function createRoundedPhotoTexture(img: HTMLImageElement): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const r = 18;
  ctx.fillStyle = '#fffafc';
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, r);
  ctx.fill();

  const pad = 10;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, r - 6);
  ctx.clip();
  ctx.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface RainPlane {
  mesh: THREE.Object3D;
  speed: number;
}

interface SpherePatch {
  mesh: THREE.Mesh;
  startOffset: THREE.Vector3;
  assembleDelay: number;
}

interface FallingRose {
  mesh: THREE.Mesh;
  vy: number;
  vx: number;
  rotSpeed: number;
}

export class CosmosEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private mode: CosmosMode = 'stars';

  private starField: THREE.Points;
  private mainParticles: THREE.Points;
  private mainGeo: THREE.BufferGeometry;
  private positions = new Float32Array(PARTICLE_COUNT * 3);
  private targets = new Float32Array(PARTICLE_COUNT * 3);
  private colors = new Float32Array(PARTICLE_COUNT * 3);
  private targetColors = new Float32Array(PARTICLE_COUNT * 3);

  private ringParticles: THREE.Points;
  private ringMat: THREE.PointsMaterial;

  private nebulaParticles: THREE.Points;
  private nebulaMat: THREE.PointsMaterial;

  private roseGroup: THREE.Group;
  private fallingRoses: FallingRose[] = [];

  private loveRainGroup: THREE.Group;
  private rainItems: RainPlane[] = [];
  private rainStardust: THREE.Points | null = null;
  private rainShaderMats: THREE.ShaderMaterial[] = [];
  private rainCondensing = false;

  private sphereGroup: THREE.Group;
  private spherePatches: SpherePatch[] = [];
  private sphereOrbitRibbon: THREE.Mesh | null = null;
  private sphereAssembleTime = 0;
  private sphereTargetZ = 18;
  private sphereCurrentZ = 18;
  private sphereZoomTarget = 26;
  private sphereAutoPan = false;
  private isDragging = false;
  private prevMouse = { x: 0, y: 0 };
  private sphereRotVel = { x: 0, y: 0.0032 };

  private portraitOverlayPlane: THREE.Mesh | null = null;
  private portraitOverlayMat: THREE.MeshBasicMaterial | null = null;

  private clock = new THREE.Clock();
  private rafId = 0;
  private shootingStars: { line: THREE.Line; vx: number; vy: number; life: number }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 400);
    this.camera.position.set(0, 0, 22);

    const glowTex = createGlowTexture();

    // 1. Background 5,500 multi-colored twinkling stars (gold, rose, cyan, lavender, coral, white)
    const starCount = 5500;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#fde08d'), // gold
      new THREE.Color('#ff7eb3'), // rose pink
      new THREE.Color('#7dd3fc'), // sky cyan
      new THREE.Color('#c084fc'), // lavender
      new THREE.Color('#fb7185'), // coral
    ];
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 145;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 100;
      starPos[i * 3 + 2] = -15 - Math.random() * 90;
      const c = palette[i % palette.length];
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    this.starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.36,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.starField);

    // 2. Main 28,000 morphing particle system
    this.seedMovingStars();
    this.positions.set(this.targets);
    this.colors.set(this.targetColors);
    this.mainGeo = new THREE.BufferGeometry();
    this.mainGeo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.mainGeo.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.mainParticles = new THREE.Points(
      this.mainGeo,
      new THREE.PointsMaterial({
        size: 0.21,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.mainParticles);

    // 3. Golden-rose tilted orbital ring (3,200 particles)
    const ringPos = new Float32Array(RING_COUNT * 3);
    const ringCol = new Float32Array(RING_COUNT * 3);
    for (let i = 0; i < RING_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 6.7 + (Math.random() - 0.5) * 1.4;
      ringPos[i * 3] = Math.cos(a) * r;
      ringPos[i * 3 + 1] = (Math.random() - 0.5) * 0.28;
      ringPos[i * 3 + 2] = Math.sin(a) * r;
      ringCol[i * 3] = 1.0;
      ringCol[i * 3 + 1] = 0.78 + Math.random() * 0.18;
      ringCol[i * 3 + 2] = 0.48 + Math.random() * 0.32;
    }
    const ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
    ringGeo.setAttribute('color', new THREE.BufferAttribute(ringCol, 3));
    this.ringMat = new THREE.PointsMaterial({
      size: 0.16,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.ringParticles = new THREE.Points(ringGeo, this.ringMat);
    this.ringParticles.rotation.x = 0.36;
    this.ringParticles.rotation.z = -0.22;
    this.scene.add(this.ringParticles);

    // 4. Spiral Nebula (22,000 particles for Stage 3)
    const nebPos = new Float32Array(NEBULA_COUNT * 3);
    const nebCol = new Float32Array(NEBULA_COUNT * 3);
    const cCore = new THREE.Color('#fd9595');
    const cMid = new THREE.Color('#ffb8b8');
    const cOuter = new THREE.Color('#9966cc');
    for (let i = 0; i < NEBULA_COUNT; i++) {
      const r = Math.pow(Math.random(), 0.75) * 42;
      const branch = ((i % 4) / 4) * Math.PI * 2;
      const spin = r * 0.22;
      const scatter = (Math.random() - 0.5) * (0.9 + r * 0.12);
      nebPos[i * 3] = Math.cos(branch + spin) * r + scatter;
      nebPos[i * 3 + 1] = (Math.random() - 0.5) * 1.4;
      nebPos[i * 3 + 2] = Math.sin(branch + spin) * r + scatter;

      const ratio = r / 42;
      const col = ratio < 0.35 ? cCore.clone().lerp(cMid, ratio / 0.35) : cMid.clone().lerp(cOuter, (ratio - 0.35) / 0.65);
      nebCol[i * 3] = col.r;
      nebCol[i * 3 + 1] = col.g;
      nebCol[i * 3 + 2] = col.b;
    }
    const nebGeo = new THREE.BufferGeometry();
    nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
    nebGeo.setAttribute('color', new THREE.BufferAttribute(nebCol, 3));
    this.nebulaMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.nebulaParticles = new THREE.Points(nebGeo, this.nebulaMat);
    this.nebulaParticles.position.set(0, -10, -8);
    this.nebulaParticles.rotation.x = 0.18;
    this.scene.add(this.nebulaParticles);

    // 5. Real Falling Rose Petals (textured with /assets/rose-petal.png)
    this.roseGroup = new THREE.Group();
    const roseTex = new THREE.TextureLoader().load('/assets/rose-petal.png');
    roseTex.colorSpace = THREE.SRGBColorSpace;
    for (let i = 0; i < 36; i++) {
      const size = 0.75 + Math.random() * 0.7;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({
          map: roseTex,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      mesh.position.set(
        (Math.random() - 0.5) * 34,
        (Math.random() - 0.5) * 26,
        (Math.random() - 0.5) * 12
      );
      mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      this.roseGroup.add(mesh);
      this.fallingRoses.push({
        mesh,
        vy: 1.4 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.6,
        rotSpeed: (Math.random() - 0.5) * 1.8,
      });
    }
    this.scene.add(this.roseGroup);

    // 6. LoveRain 3D Stream Group
    this.loveRainGroup = new THREE.Group();
    this.loveRainGroup.visible = false;
    this.loveRainGroup.rotation.x = 0.04;
    this.loveRainGroup.rotation.z = -0.04;
    this.scene.add(this.loveRainGroup);

    // 7. 3D Photo Sphere Group
    this.sphereGroup = new THREE.Group();
    this.sphereGroup.visible = false;
    this.scene.add(this.sphereGroup);

    this.bindEvents();
    this.animate();
  }

  private seedMovingStars(): void {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.targets[i * 3] = (Math.random() - 0.5) * 56;
      this.targets[i * 3 + 1] = (Math.random() - 0.5) * 38;
      this.targets[i * 3 + 2] = -6 - Math.random() * 26;
      const pick = Math.random();
      if (pick < 0.35) {
        this.targetColors[i * 3] = 1.0;
        this.targetColors[i * 3 + 1] = 0.85;
        this.targetColors[i * 3 + 2] = 0.45;
      } else if (pick < 0.7) {
        this.targetColors[i * 3] = 0.96;
        this.targetColors[i * 3 + 1] = 0.92;
        this.targetColors[i * 3 + 2] = 1.0;
      } else {
        this.targetColors[i * 3] = 1.0;
        this.targetColors[i * 3 + 1] = 0.48;
        this.targetColors[i * 3 + 2] = 0.78;
      }
    }
  }

  public setMode(mode: CosmosMode): void {
    this.mode = mode;
    this.sphereGroup.visible = mode === 'photoSphere';
    this.loveRainGroup.visible = mode === 'loveRain';
    this.roseGroup.visible =
      mode === 'universe' ||
      mode === 'universeText' ||
      mode === 'heart' ||
      mode === 'heartText' ||
      mode === 'heartPortrait' ||
      mode === 'stars';
    this.scene.fog = mode === 'loveRain' ? new THREE.Fog(0x000000, 90, 185) : null;

    if (this.portraitOverlayPlane) {
      this.portraitOverlayPlane.visible = false;
    }
    if (mode !== 'photoSphere') {
      this.sphereTargetZ = 22;
      this.sphereAutoPan = false;
    }

    if (mode === 'stars' || mode === 'finale') {
      this.seedMovingStars();
      this.mainParticles.visible = mode === 'stars';
      this.nebulaMat.opacity = 0;
    } else if (mode === 'spiral') {
      this.mainParticles.visible = true;
      this.buildSpiralTargets();
    } else if (mode === 'loveRain') {
      this.mainParticles.visible = false;
      this.camera.position.z = 160;
      this.sphereZoomTarget = 26;
      this.rainCondensing = false;
      this.loveRainGroup.scale.set(1, 1, 1);
    } else if (mode === 'universe') {
      this.mainParticles.visible = true;
      this.buildUniverseDomeTargets();
    } else if (mode === 'heart') {
      this.mainParticles.visible = true;
      this.buildHeartTargets();
    } else if (mode === 'photoSphere') {
      this.mainParticles.visible = false;
      this.sphereTargetZ = 18.5;
      this.sphereAssembleTime = 0;
    }
  }

  public initLoveRain(messages: string[], photoUrls: string[]): void {
    while (this.loveRainGroup.children.length > 0) {
      this.loveRainGroup.remove(this.loveRainGroup.children[0]);
    }
    this.rainItems = [];
    this.rainShaderMats = [];

    const texLoader = new THREE.TextureLoader();
    const photoTextures = photoUrls.map((u) => texLoader.load(u));
    const glowSprite = createGlowTexture('rgba(255,95,45,1)', 'rgba(255,40,110,0.45)');
    const textTexCache = messages.map((m) => createLoveRainTextTexture(m));

    const textCount = window.innerWidth < 768 ? 80 : 120;
    for (let i = 0; i < textCount; i++) {
      const { tex, aspect } = textTexCache[i % textTexCache.length];
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: tex },
          uColor: { value: new THREE.Color('#ff4fd1') },
          uFogNear: { value: 70 },
          uFogFar: { value: 128 },
        },
        vertexShader: `
          varying vec2 vUv;
          varying float vDepth;
          void main() {
            vUv = uv;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vDepth = -mvPos.z;
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform vec3 uColor;
          uniform float uFogNear;
          uniform float uFogFar;
          varying vec2 vUv;
          varying float vDepth;
          void main() {
            vec4 t = texture2D(uMap, vUv);
            float fog = 1.0 - smoothstep(uFogNear, uFogFar, vDepth);
            vec3 col = t.r * mix(vec3(1.0), uColor, 0.12) * 1.1 + t.g * uColor * 0.95;
            gl_FragColor = vec4(col * fog, clamp(t.r + t.g * 0.75, 0.0, 1.0) * fog);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      this.rainShaderMats.push(mat);
      const h = 1.55;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * aspect, h), mat);
      mesh.position.set(
        (Math.random() - 0.5) * 58,
        (Math.random() - 0.5) * 56,
        -95 + Math.random() * 110
      );
      mesh.rotation.y = (Math.random() - 0.5) * 0.6;
      this.loveRainGroup.add(mesh);
      this.rainItems.push({ mesh, speed: 3.8 * (0.85 + Math.random() * 0.3) });
    }

    const photoCount = 28;
    for (let i = 0; i < photoCount; i++) {
      const group = new THREE.Group();
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowSprite,
          color: 0xff6bd6,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.scale.set(9.2, 9.2, 1);
      group.add(halo);

      const border = new THREE.Mesh(
        new THREE.PlaneGeometry(5.15, 5.15),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
      );
      border.position.z = -0.02;
      group.add(border);

      const pic = new THREE.Mesh(
        new THREE.PlaneGeometry(4.8, 4.8),
        new THREE.MeshBasicMaterial({ map: photoTextures[i % photoTextures.length], side: THREE.DoubleSide })
      );
      pic.position.z = 0.02;
      group.add(pic);

      group.position.set(
        (Math.random() - 0.5) * 54,
        (Math.random() - 0.5) * 54,
        -90 + Math.random() * 102
      );
      group.rotation.y = (Math.random() - 0.5) * 0.55;
      this.loveRainGroup.add(group);
      this.rainItems.push({ mesh: group, speed: 3.6 });
    }

    const hs = new THREE.Shape();
    hs.moveTo(0, 0.35);
    hs.bezierCurveTo(0.4, 0.85, 1.0, 0.4, 0, -0.55);
    hs.bezierCurveTo(-1.0, 0.4, -0.4, 0.85, 0, 0.35);
    const heartGeo = new THREE.ExtrudeGeometry(hs, {
      depth: 0.25,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.07,
      bevelSegments: 2,
    });
    heartGeo.center();

    const heartCount = window.innerWidth < 768 ? 28 : 42;
    for (let i = 0; i < heartCount; i++) {
      const hg = new THREE.Group();
      const hm = new THREE.Mesh(heartGeo, new THREE.MeshBasicMaterial({ color: 0xff4766, toneMapped: false }));
      const s = 0.55 + Math.random() * 0.7;
      hm.scale.set(s, s, s);
      hg.add(hm);

      const spr = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowSprite,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      spr.scale.set(4.2 * s, 4.2 * s, 1);
      hg.add(spr);

      hg.position.set((Math.random() - 0.5) * 58, (Math.random() - 0.5) * 56, -90 + Math.random() * 105);
      this.loveRainGroup.add(hg);
      this.rainItems.push({ mesh: hg, speed: 3.8 * (0.85 + Math.random() * 0.35) });
    }

    const dustCount = 1800;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 70;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 60;
      dustPos[i * 3 + 2] = -95 + Math.random() * 110;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    this.rainStardust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        size: 0.25,
        map: createGlowTexture(),
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.loveRainGroup.add(this.rainStardust);
  }

  public condenseLoveRain(): void {
    this.rainCondensing = true;
  }

  public morphToUniverseText(text: string): void {
    this.mode = 'universeText';
    this.mainParticles.visible = true;
    this.morphParticlesToCanvasText(text, 108, '#ff1493', '#ff69b4');
  }

  public morphToText(text: string): void {
    this.mode = 'heartText';
    this.mainParticles.visible = true;
    this.morphParticlesToCanvasText(text, text.length > 10 ? 74 : 108, '#ff4fd1', '#ffd0eb');
  }

  private morphParticlesToCanvasText(text: string, baseFontSize: number, colHexA: string, colHexB: string): void {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 420;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);

    let fs = baseFontSize;
    ctx.font = `700 ${fs}px "Mali", "Dancing Script", cursive`;
    while (ctx.measureText(text).width > c.width - 140 && fs > 48) {
      fs -= 6;
      ctx.font = `700 ${fs}px "Mali", "Dancing Script", cursive`;
    }

    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3.5;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(text, c.width / 2, c.height / 2);
    ctx.fillText(text, c.width / 2, c.height / 2);

    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const pts: { x: number; y: number }[] = [];
    for (let y = 0; y < c.height; y += 3) {
      for (let x = 0; x < c.width; x += 3) {
        if (data[(y * c.width + x) * 4] > 110) {
          pts.push({
            x: (x - c.width / 2) * 0.0175,
            y: -(y - c.height / 2) * 0.0175 + 0.8,
          });
        }
      }
    }

    const colA = new THREE.Color(colHexA);
    const colB = new THREE.Color(colHexB);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (pts.length > 0 && i < PARTICLE_COUNT * 0.85) {
        const p = pts[i % pts.length];
        this.targets[i * 3] = p.x + (Math.random() - 0.5) * 0.06;
        this.targets[i * 3 + 1] = p.y + (Math.random() - 0.5) * 0.06;
        this.targets[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
        const mix = colA.clone().lerp(colB, Math.random());
        this.targetColors[i * 3] = mix.r;
        this.targetColors[i * 3 + 1] = mix.g;
        this.targetColors[i * 3 + 2] = mix.b;
      } else {
        const a = Math.random() * Math.PI * 2;
        const r = 9 + Math.random() * 11;
        this.targets[i * 3] = Math.cos(a) * r;
        this.targets[i * 3 + 1] = Math.sin(a) * r * 0.6;
        this.targets[i * 3 + 2] = (Math.random() - 0.5) * 6;
      }
    }
  }

  public async morphToCouplePortrait(imageSrc: string): Promise<void> {
    this.mode = 'heartPortrait';
    this.mainParticles.visible = true;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });

    // Sample pixel mosaic using the EXACT SAME 16 sin^3(t) heart clip mask as portraitOverlayPlane!
    const grid = 86;
    const c = document.createElement('canvas');
    c.width = grid;
    c.height = grid;
    const ctx = c.getContext('2d')!;
    const s = grid / 512;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * Math.PI * 2;
      const hx = (256 + 16 * Math.pow(Math.sin(t), 3) * 14.2) * s;
      const hy = (248 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 14.2) * s;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, 0, 0, grid, grid);
    ctx.restore();
    const data = ctx.getImageData(0, 0, grid, grid).data;

    const pts: { x: number; y: number; r: number; g: number; b: number }[] = [];
    for (let py = 0; py < grid; py++) {
      for (let px = 0; px < grid; px++) {
        const idx = (py * grid + px) * 4;
        if (data[idx + 3] > 128) {
          pts.push({
            x: (px / grid - 0.5) * 10.2,
            y: -(py / grid - 0.5) * 10.2 + 0.4,
            r: data[idx] / 255,
            g: data[idx + 1] / 255,
            b: data[idx + 2] / 255,
          });
        }
      }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (pts.length > 0 && i < PARTICLE_COUNT * 0.82) {
        const p = pts[i % pts.length];
        this.targets[i * 3] = p.x;
        this.targets[i * 3 + 1] = p.y;
        this.targets[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
        this.targetColors[i * 3] = Math.min(1, p.r * 1.1);
        this.targetColors[i * 3 + 1] = Math.min(1, p.g * 1.04);
        this.targetColors[i * 3 + 2] = Math.min(1, p.b * 1.08);
      } else {
        const t = Math.random() * Math.PI * 2;
        const hx = ((16 * Math.pow(Math.sin(t), 3) * 14.2) / 512) * 10.2;
        const hy = (((8 + 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 14.2) / 512) * 10.2 + 0.4;
        this.targets[i * 3] = hx;
        this.targets[i * 3 + 1] = hy;
        this.targets[i * 3 + 2] = 0.25;
        this.targetColors[i * 3] = 1;
        this.targetColors[i * 3 + 1] = 0.52;
        this.targetColors[i * 3 + 2] = 0.84;
      }
    }

    if (this.portraitOverlayPlane) this.scene.remove(this.portraitOverlayPlane);
    const heartCanvas = document.createElement('canvas');
    heartCanvas.width = 512;
    heartCanvas.height = 512;
    const hctx = heartCanvas.getContext('2d')!;
    hctx.save();
    hctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * Math.PI * 2;
      const hx = 256 + 16 * Math.pow(Math.sin(t), 3) * 14.2;
      const hy = 248 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 14.2;
      if (i === 0) hctx.moveTo(hx, hy);
      else hctx.lineTo(hx, hy);
    }
    hctx.closePath();
    hctx.clip();
    hctx.drawImage(img, 0, 0, 512, 512);
    hctx.restore();
    hctx.strokeStyle = 'rgba(255, 160, 215, 0.95)';
    hctx.lineWidth = 6;
    hctx.stroke();

    const tex = new THREE.CanvasTexture(heartCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.portraitOverlayMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    // Exact same scale & center (y = +0.4) as the outer particle heart outline -> ZERO overlap!
    this.portraitOverlayPlane = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 10.2), this.portraitOverlayMat);
    this.portraitOverlayPlane.position.set(0, 0.4, 0.35);
    this.scene.add(this.portraitOverlayPlane);

    // Hold pixelated mosaic for 2.4s, then smoothly resolve into crisp photo while dispersing inner dots!
    window.setTimeout(() => {
      if (this.mode !== 'heartPortrait') return;
      for (let i = 0; i < Math.floor(PARTICLE_COUNT * 0.82); i++) {
        const t = Math.random() * Math.PI * 2;
        const hx = ((16 * Math.pow(Math.sin(t), 3) * 14.2) / 512) * 10.2;
        const hy = (((8 + 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 14.2) / 512) * 10.2 + 0.4;
        this.targets[i * 3] = hx + (Math.random() - 0.5) * 0.16;
        this.targets[i * 3 + 1] = hy + (Math.random() - 0.5) * 0.16;
        this.targets[i * 3 + 2] = 0.2;
        this.targetColors[i * 3] = 1.0;
        this.targetColors[i * 3 + 1] = 0.48;
        this.targetColors[i * 3 + 2] = 0.82;
      }
      if (this.portraitOverlayMat) {
        const fadeIn = () => {
          if (!this.portraitOverlayMat || this.mode !== 'heartPortrait') return;
          if (this.portraitOverlayMat.opacity < 0.98) {
            this.portraitOverlayMat.opacity += 0.03;
            requestAnimationFrame(fadeIn);
          }
        };
        fadeIn();
      }
    }, 2400);
  }

  public initPhotoSphere(photoUrls: string[]): void {
    while (this.sphereGroup.children.length > 0) {
      this.sphereGroup.remove(this.sphereGroup.children[0]);
    }
    this.sphereTilesCleanup();

    // Smooth glowing neon-pink/gold orbital ribbon ring around the curved globe
    const torusGeo = new THREE.TorusGeometry(7.6, 0.055, 16, 128);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0xff80c8,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
    });
    this.sphereOrbitRibbon = new THREE.Mesh(torusGeo, torusMat);
    this.sphereOrbitRibbon.rotation.x = Math.PI / 2 - 0.34;
    this.sphereOrbitRibbon.rotation.y = 0.22;
    this.sphereGroup.add(this.sphereOrbitRibbon);

    const promises = photoUrls.map(
      (url) =>
        new Promise<HTMLImageElement>((res) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => res(img);
          img.onerror = () => res(img);
          img.src = url;
        })
    );

    void Promise.all(promises).then((loadedImgs) => {
      const textures = loadedImgs.map((img) => createRoundedPhotoTexture(img));
      // CURVED SPHERICAL PATCHES on exact sphere surface R = 6.2 (zero jagged intersecting planes!)
      const rows = [
        { thetaStart: 0.28, thetaLen: 0.38, cols: 7 },
        { thetaStart: 0.68, thetaLen: 0.38, cols: 11 },
        { thetaStart: 1.08, thetaLen: 0.42, cols: 14 },
        { thetaStart: 1.52, thetaLen: 0.42, cols: 14 },
        { thetaStart: 1.96, thetaLen: 0.38, cols: 11 },
        { thetaStart: 2.36, thetaLen: 0.38, cols: 7 },
      ];
      const radius = 6.2;
      let idx = 0;

      for (const row of rows) {
        const phiStep = (Math.PI * 2) / row.cols;
        for (let j = 0; j < row.cols; j++) {
          const phiStart = j * phiStep;
          const geo = new THREE.SphereGeometry(
            radius,
            8,
            6,
            phiStart + phiStep * 0.04,
            phiStep * 0.92,
            row.thetaStart,
            row.thetaLen * 0.92
          );
          const mesh = new THREE.Mesh(
            geo,
            new THREE.MeshBasicMaterial({
              map: textures[idx % textures.length],
              transparent: true,
              opacity: 0,
              side: THREE.DoubleSide,
            })
          );
          const angle = idx * 0.45;
          const startOffset = new THREE.Vector3(
            Math.cos(angle) * 24,
            (Math.random() - 0.5) * 18,
            Math.sin(angle) * 24
          );
          mesh.position.copy(startOffset);
          mesh.rotation.y = Math.PI * 1.5;
          this.sphereGroup.add(mesh);
          this.spherePatches.push({
            mesh,
            startOffset,
            assembleDelay: (idx % 16) * 0.03,
          });
          idx++;
        }
      }
    });
  }

  private sphereTilesCleanup(): void {
    this.spherePatches = [];
  }

  public setSphereDistance(z: number, autoPan = false): void {
    this.sphereTargetZ = z;
    this.sphereAutoPan = autoPan;
  }

  public burstUniverse(): void {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.positions[i * 3] *= 1.45;
      this.positions[i * 3 + 1] *= 1.45;
      this.positions[i * 3 + 2] *= 1.45;
    }
  }

  private buildSpiralTargets(): void {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const r = Math.pow(Math.random(), 0.72) * 11;
      const branch = ((i % 3) / 3) * Math.PI * 2;
      const spin = r * 0.68;
      const scatter = (Math.random() - 0.5) * (0.4 + r * 0.14);
      this.targets[i * 3] = Math.cos(branch + spin) * r + scatter;
      this.targets[i * 3 + 1] = Math.sin(branch + spin) * r + scatter;
      this.targets[i * 3 + 2] = (Math.random() - 0.5) * 1.8;

      const mix = r / 11;
      this.targetColors[i * 3] = 1.0;
      this.targetColors[i * 3 + 1] = 0.85 - mix * 0.55;
      this.targetColors[i * 3 + 2] = 0.45 + mix * 0.45;
    }
  }

  private buildUniverseDomeTargets(): void {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = i < PARTICLE_COUNT * 0.28 ? Math.random() * 2.2 : 3.5 + Math.random() * 7.2;
      this.targets[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      this.targets[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.8 + 1.5;
      this.targets[i * 3 + 2] = r * Math.cos(phi);

      const core = r < 2.2 ? 1 : 0;
      this.targetColors[i * 3] = core ? 1.0 : 0.84 + Math.random() * 0.12;
      this.targetColors[i * 3 + 1] = core ? 0.86 : 0.14 + Math.random() * 0.18;
      this.targetColors[i * 3 + 2] = core ? 0.95 : 0.42 + Math.random() * 0.18;
    }
  }

  private buildHeartTargets(): void {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = Math.random() * Math.PI * 2;
      const fill = Math.pow(Math.random(), 0.35);
      const x = 16 * Math.pow(Math.sin(t), 3) * 0.28 * fill;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.28 * fill;
      const z = (Math.random() - 0.5) * 2.2 * (1 - fill * 0.4);

      this.targets[i * 3] = x;
      this.targets[i * 3 + 1] = y + 0.4;
      this.targets[i * 3 + 2] = z;

      const rim = fill > 0.86 ? 1.0 : 0.55;
      this.targetColors[i * 3] = 1.0;
      this.targetColors[i * 3 + 1] = 0.14 + rim * 0.32;
      this.targetColors[i * 3 + 2] = 0.56 + rim * 0.34;
    }
  }

  private spawnShootingStar(): void {
    const sx = (Math.random() - 0.3) * 34;
    const sy = 12 + Math.random() * 10;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(sx, sy, -18),
      new THREE.Vector3(sx - 2.8, sy - 1.6, -18),
    ]);
    const mat = new THREE.LineBasicMaterial({ color: 0xffd5ec, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.shootingStars.push({ line, vx: -0.5, vy: -0.28, life: 1.0 });
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const onDown = (x: number, y: number) => {
      this.isDragging = true;
      this.prevMouse = { x, y };
    };
    const onMove = (x: number, y: number) => {
      if (!this.isDragging || this.mode !== 'photoSphere') return;
      const dx = x - this.prevMouse.x;
      const dy = y - this.prevMouse.y;
      this.sphereGroup.rotation.y += dx * 0.006;
      this.sphereGroup.rotation.x += dy * 0.006;
      this.sphereRotVel = { x: dy * 0.002, y: dx * 0.002 };
      this.prevMouse = { x, y };
    };
    const onUp = () => {
      this.isDragging = false;
    };

    window.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchstart', (e) => onDown(e.touches[0].clientX, e.touches[0].clientY));
    window.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX, e.touches[0].clientY));
    window.addEventListener('touchend', onUp);
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.mode === 'loveRain') {
      this.camera.position.z += (this.sphereZoomTarget - this.camera.position.z) * 0.05;
    } else if (this.mode === 'photoSphere') {
      this.sphereCurrentZ += (this.sphereTargetZ - this.sphereCurrentZ) * 0.06;
      this.camera.position.z = this.sphereCurrentZ;
    } else {
      this.camera.position.z += (22 - this.camera.position.z) * 0.08;
    }

    this.starField.rotation.y += dt * 0.014;

    // Animate 3D real falling rose petals
    if (this.roseGroup.visible) {
      for (const r of this.fallingRoses) {
        r.mesh.position.y -= r.vy * dt;
        r.mesh.position.x += (r.vx + Math.sin(elapsed + r.mesh.position.y) * 0.25) * dt;
        r.mesh.rotation.x += r.rotSpeed * dt;
        r.mesh.rotation.y += r.rotSpeed * 0.8 * dt;
        if (r.mesh.position.y < -14) {
          r.mesh.position.y = 14;
          r.mesh.position.x = (Math.random() - 0.5) * 34;
        }
      }
    }

    if (Math.random() < 0.015) {
      this.spawnShootingStar();
    }
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.line.position.x += s.vx;
      s.line.position.y += s.vy;
      s.life -= 0.03;
      (s.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, s.life);
      if (s.life <= 0) {
        this.scene.remove(s.line);
        this.shootingStars.splice(i, 1);
      }
    }

    if (this.mode === 'loveRain') {
      this.loveRainGroup.rotation.z = -0.04 + Math.sin(elapsed * 0.21) * 0.025;
      this.loveRainGroup.rotation.y = Math.sin(elapsed * 0.13) * 0.04;

      const cycle = 0.5 + 0.5 * Math.sin(elapsed * 0.7);
      const col = new THREE.Color('#5ad8ff').lerp(new THREE.Color('#ff4fd1'), cycle);
      for (const m of this.rainShaderMats) {
        m.uniforms.uColor.value.copy(col);
      }

      for (const item of this.rainItems) {
        item.mesh.position.y -= item.speed * dt;
        if (item.mesh.position.y < -28) item.mesh.position.y = 28;
      }
      if (this.rainStardust) {
        const dAttr = this.rainStardust.geometry.attributes.position as THREE.BufferAttribute;
        const arr = dAttr.array as Float32Array;
        for (let i = 1; i < arr.length; i += 3) {
          arr[i] -= 1.8 * dt;
          if (arr[i] < -30) arr[i] = 30;
        }
        dAttr.needsUpdate = true;
      }
      if (this.rainCondensing) {
        this.loveRainGroup.scale.multiplyScalar(0.94);
        this.loveRainGroup.rotation.z += dt * 2.2;
      }
    }

    const pos = this.mainGeo.attributes.position as THREE.BufferAttribute;
    const col = this.mainGeo.attributes.color as THREE.BufferAttribute;
    const speed =
      this.mode === 'heartText' || this.mode === 'heartPortrait' || this.mode === 'universeText'
        ? 0.085
        : 0.055;
    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      this.positions[i] += (this.targets[i] - this.positions[i]) * speed;
      this.colors[i] += (this.targetColors[i] - this.colors[i]) * 0.06;
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;

    if (this.mode === 'stars') {
      this.mainParticles.rotation.y += dt * 0.035;
      this.mainParticles.rotation.x = Math.sin(elapsed * 0.2) * 0.05;
    } else if (this.mode === 'spiral') {
      this.mainParticles.rotation.z -= dt * 0.34;
      this.mainParticles.rotation.y = Math.sin(elapsed * 0.45) * 0.22;
    } else if (this.mode === 'universe') {
      this.mainParticles.rotation.y += dt * 0.16;
      this.mainParticles.rotation.z = 0;
    } else if (this.mode === 'heart') {
      const beat = 1 + Math.sin(elapsed * 3.1) * 0.045;
      this.mainParticles.scale.set(beat, beat, beat);
      this.mainParticles.rotation.y = Math.sin(elapsed * 0.65) * 0.25;
      this.mainParticles.rotation.z = 0;
    } else {
      this.mainParticles.scale.set(1, 1, 1);
      this.mainParticles.rotation.set(0, 0, 0);
    }

    const showNeb = this.mode === 'universe' || this.mode === 'universeText';
    this.nebulaMat.opacity += ((showNeb ? 0.68 : 0) - this.nebulaMat.opacity) * 0.06;
    this.nebulaParticles.rotation.y += dt * 0.06;

    const showRing =
      this.mode === 'heart' ||
      this.mode === 'heartText' ||
      this.mode === 'heartPortrait' ||
      this.mode === 'universe' ||
      this.mode === 'photoSphere';
    this.ringMat.opacity += ((showRing ? 0.85 : 0) - this.ringMat.opacity) * 0.06;
    this.ringParticles.rotation.y += dt * 0.45;

    if (this.mode === 'photoSphere') {
      this.sphereAssembleTime += dt;
      for (const patch of this.spherePatches) {
        if (this.sphereAssembleTime > patch.assembleDelay) {
          patch.mesh.position.lerp(new THREE.Vector3(0, 0, 0), 0.065);
          patch.mesh.rotation.y += (0 - patch.mesh.rotation.y) * 0.065;
          const mat = patch.mesh.material as THREE.MeshBasicMaterial;
          mat.opacity += (1 - mat.opacity) * 0.075;
        }
      }
      if (this.sphereOrbitRibbon) {
        this.sphereOrbitRibbon.rotation.z += dt * 0.35;
      }
      if (!this.isDragging) {
        const targetVelY = this.sphereAutoPan ? 0.0065 : 0.0032;
        this.sphereGroup.rotation.y += this.sphereRotVel.y;
        this.sphereGroup.rotation.x += this.sphereRotVel.x;
        this.sphereRotVel.x *= 0.95;
        this.sphereRotVel.y += (targetVelY - this.sphereRotVel.y) * 0.04;
      }
    }

    this.renderer.render(this.scene, this.camera);
  };

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    this.renderer.dispose();
  }
}
