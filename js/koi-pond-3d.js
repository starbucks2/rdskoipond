/* RDS Koi and Bonsai Center — Interactive 3D Koi Pond (Three.js + GLTFLoader) */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const VARIETY_CONFIGS = {
    kohaku: { base: '#F7F4EC', spots: ['#D9381E', '#C72B14'], blackSpots: false, metallic: false, tancho: false },
    sanke: { base: '#F6F3EB', spots: ['#D83B1F', '#C52E16'], blackSpots: true, metallic: false, tancho: false },
    showa: { base: '#1B1F23', spots: ['#D7381E', '#F5F1E8'], blackSpots: false, isShowa: true, metallic: false, tancho: false },
    tancho: { base: '#FAF8F2', spots: ['#D92E1C'], blackSpots: false, metallic: false, tancho: true },
    ogon: { base: '#E8B84B', spots: ['#F3CE6D'], blackSpots: false, metallic: true, tancho: false }
};

function isWebGLAvailable() {
    try {
        const canvas = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
    } catch {
        return false;
    }
}

function createKoiTexture(varietyKey, seed = 1, compact = false) {
    const cfg = VARIETY_CONFIGS[varietyKey] || VARIETY_CONFIGS.kohaku;
    const width = compact ? 256 : 512;
    const height = compact ? 128 : 256;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Deterministic pseudo-random generator per fish
    let s = seed * 9301 + 49297;
    const rand = () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };

    // Base coat
    ctx.fillStyle = cfg.base;
    ctx.fillRect(0, 0, width, height);

    // Subtle belly shading (v near 0 and 1 are ventral edges, v near 0.5 is dorsal ridge)
    const bellyGrad = ctx.createLinearGradient(0, 0, 0, height);
    bellyGrad.addColorStop(0, 'rgba(235, 228, 212, 0.35)');
    bellyGrad.addColorStop(0.25, 'rgba(255, 255, 255, 0)');
    bellyGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0)');
    bellyGrad.addColorStop(1, 'rgba(235, 228, 212, 0.35)');
    ctx.fillStyle = bellyGrad;
    ctx.fillRect(0, 0, width, height);

    const drawBlob = (cx, cy, rx, ry, color, lobes = 5) => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const wobble = 1 + 0.18 * Math.sin(a * lobes + seed) + 0.1 * Math.cos(a * (lobes - 2));
            const x = cx + Math.cos(a) * rx * wobble;
            const y = cy + Math.sin(a) * ry * wobble;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    };

    if (cfg.tancho) {
        // Single crisp round crimson mark on crown (u ~ 0.13, dorsal center y ~ height/2)
        drawBlob(width * 0.13, height * 0.5, width * 0.045, height * 0.11, cfg.spots[0], 3);
    } else if (cfg.isShowa) {
        // Showa: black base wrapped with large white & crimson-red dorsal/lateral bands
        const bandCount = 4;
        for (let i = 0; i < bandCount; i++) {
            const cx = width * (0.14 + i * 0.2 + (rand() - 0.5) * 0.05);
            const cy = height * (0.5 + (rand() - 0.5) * 0.28);
            drawBlob(cx, cy, width * (0.08 + rand() * 0.05), height * (0.24 + rand() * 0.14), '#F5F1E8', 4);
        }
        for (let i = 0; i < 3; i++) {
            const cx = width * (0.18 + i * 0.24 + (rand() - 0.5) * 0.05);
            const cy = height * (0.5 + (rand() - 0.5) * 0.2);
            drawBlob(cx, cy, width * (0.07 + rand() * 0.05), height * (0.2 + rand() * 0.12), '#D7381E', 5);
        }
    } else if (!cfg.metallic) {
        // Kohaku & Sanke dorsal hi (red) patches
        const patchCount = 3 + Math.floor(rand() * 2);
        for (let i = 0; i < patchCount; i++) {
            const cx = width * (0.14 + (i / patchCount) * 0.65 + (rand() - 0.5) * 0.06);
            const cy = height * (0.5 + (rand() - 0.5) * 0.18);
            const rx = width * (0.075 + rand() * 0.055);
            const ry = height * (0.17 + rand() * 0.11);
            drawBlob(cx, cy, rx, ry, cfg.spots[i % cfg.spots.length], 4 + i);
        }

        // Sanke sumi (black) stepping accents along body (away from head)
        if (cfg.blackSpots) {
            for (let i = 0; i < 4; i++) {
                const cx = width * (0.3 + i * 0.15 + (rand() - 0.5) * 0.06);
                const cy = height * (0.5 + (rand() - 0.5) * 0.3);
                drawBlob(cx, cy, width * (0.025 + rand() * 0.022), height * (0.07 + rand() * 0.05), '#171A1D', 3);
            }
        }
    } else {
        // Yamabuki Ogon metallic highlight along dorsal ridge
        const goldGrad = ctx.createLinearGradient(0, height * 0.25, 0, height * 0.75);
        goldGrad.addColorStop(0, '#D49E2A');
        goldGrad.addColorStop(0.5, '#FFE084');
        goldGrad.addColorStop(1, '#D49E2A');
        ctx.fillStyle = goldGrad;
        ctx.fillRect(0, 0, width, height);
    }

    // Fine Nishikigoi diamond scale lattice
    ctx.strokeStyle = cfg.isShowa ? 'rgba(255,255,255,0.06)' : 'rgba(16,42,34,0.065)';
    ctx.lineWidth = 1;
    const stepX = 14;
    const stepY = 12;
    for (let x = width * 0.18; x < width * 0.94; x += stepX) {
        const offset = (Math.floor(x / stepX) % 2) * (stepY * 0.5);
        for (let y = 12; y < height - 12; y += stepY) {
            ctx.beginPath();
            ctx.arc(x, y + offset, 6.5, -Math.PI * 0.42, Math.PI * 0.42);
            ctx.stroke();
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

function buildProceduralKoi(varietyKey, seed, scale = 1, highDetail = true) {
    const group = new THREE.Group();
    const lenSegs = highDetail ? 26 : 18;
    const radSegs = highDetail ? 16 : 12;

    // 1. Fusiform sculpted koi body (nose at z = +0.55, tail peduncle at z = -0.55)
    const length = 1.15;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= lenSegs; i++) {
        const u = i / lenSegs; // 0 = nose, 1 = tail base
        const z = (0.5 - u) * length;

        // Realistic Koi silhouette profile
        let radiusX;
        let radiusY;
        if (u < 0.24) {
            const t = u / 0.24;
            radiusX = Math.sin(t * Math.PI * 0.5) * 0.145;
            radiusY = Math.sin(t * Math.PI * 0.5) * 0.165;
        } else {
            const t = (u - 0.24) / 0.76;
            const taper = Math.pow(1 - t, 1.35);
            radiusX = 0.02 + 0.125 * taper;
            radiusY = 0.032 + 0.133 * taper;
        }

        // Slight mouth flattening
        if (u < 0.05) {
            radiusX *= 0.85;
            radiusY *= 0.78;
        }

        for (let j = 0; j <= radSegs; j++) {
            const v = j / radSegs; // 0..1 around circumference, 0.5 = top dorsal
            const angle = (v - 0.5) * Math.PI * 2;
            const x = Math.sin(angle) * radiusX;
            const y = Math.cos(angle) * radiusY + (u < 0.35 ? 0.01 * Math.sin(u * Math.PI) : 0);
            positions.push(x, y, z);
            uvs.push(u, v);
        }
    }

    const ringVerts = radSegs + 1;
    for (let i = 0; i < lenSegs; i++) {
        for (let j = 0; j < radSegs; j++) {
            const a = i * ringVerts + j;
            const b = (i + 1) * ringVerts + j;
            const c = (i + 1) * ringVerts + (j + 1);
            const d = i * ringVerts + (j + 1);
            indices.push(a, d, b);
            indices.push(b, d, c);
        }
    }

    const bodyGeo = new THREE.BufferGeometry();
    bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    bodyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    bodyGeo.setIndex(indices);
    bodyGeo.computeVertexNormals();

    const baseBodyPos = new Float32Array(positions);
    const texture = createKoiTexture(varietyKey, seed, !highDetail);
    const cfg = VARIETY_CONFIGS[varietyKey] || VARIETY_CONFIGS.kohaku;

    const bodyMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: cfg.metallic ? 0.26 : 0.34,
        metalness: cfg.metallic ? 0.38 : 0.08
    });

    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // 2. Flowing translucent forked caudal tail fin
    const tailShape = new THREE.PlaneGeometry(0.36, 0.38, 6, 8);
    tailShape.rotateY(Math.PI * 0.5);
    const tPos = tailShape.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
        const zLocal = tPos.getZ(i); // -0.18 .. +0.18
        const yLocal = tPos.getY(i);
        const normBack = (0.18 - zLocal) / 0.36; // 0 at base, 1 at trailing edge
        // Fan out vertically and create graceful V-fork notch in middle
        const fan = 0.28 + normBack * 0.85;
        const forkPull = Math.exp(-Math.pow(yLocal / 0.09, 2)) * normBack * 0.11;
        tPos.setY(i, yLocal * fan);
        tPos.setZ(i, -0.55 - normBack * 0.34 + forkPull);
    }
    tailShape.computeVertexNormals();
    const baseTailPos = new Float32Array(tPos.array);

    const finColor = cfg.isShowa ? '#e4dfd4' : (cfg.metallic ? '#f5cf6e' : '#faf6ee');
    const finMat = new THREE.MeshStandardMaterial({
        color: finColor,
        transparent: true,
        opacity: 0.72,
        roughness: 0.4,
        side: THREE.DoubleSide
    });

    const tailMesh = new THREE.Mesh(tailShape, finMat);
    group.add(tailMesh);

    // 3. Dorsal fin along upper spine
    const dorsalGeo = new THREE.PlaneGeometry(0.42, 0.14, 8, 2);
    dorsalGeo.rotateY(Math.PI * 0.5);
    const dPos = dorsalGeo.attributes.position;
    for (let i = 0; i < dPos.count; i++) {
        const z = dPos.getZ(i);
        const y = dPos.getY(i);
        const t = (0.21 - z) / 0.42;
        const arch = Math.sin(t * Math.PI) * 0.08 + (y > 0 ? 0.05 : -0.02);
        dPos.setY(i, 0.115 + arch);
        dPos.setZ(i, 0.12 - t * 0.42);
    }
    dorsalGeo.computeVertexNormals();
    const baseDorsalPos = new Float32Array(dPos.array);
    const dorsalMesh = new THREE.Mesh(dorsalGeo, finMat);
    group.add(dorsalMesh);

    // 4. Pectoral Fins (fan-shaped on left/right shoulders)
    const makePectoralFin = (side) => {
        const geo = new THREE.CircleGeometry(0.14, 10, -Math.PI * 0.35, Math.PI * 0.75);
        geo.rotateX(-Math.PI * 0.5);
        geo.scale(1.25, 1, 0.8);
        const mesh = new THREE.Mesh(geo, finMat);
        mesh.position.set(side * 0.11, -0.04, 0.18);
        if (side < 0) mesh.scale.x *= -1;
        mesh.rotation.y = side * -0.35;
        mesh.rotation.z = side * -0.18;
        return mesh;
    };

    const leftPec = makePectoralFin(-1);
    const rightPec = makePectoralFin(1);
    if (cfg.isShowa) {
        // Showa motoguro accent near fin base
        const motoguroMat = new THREE.MeshStandardMaterial({
            color: '#202428',
            transparent: true,
            opacity: 0.78,
            roughness: 0.45,
            side: THREE.DoubleSide
        });
        leftPec.material = motoguroMat;
        rightPec.material = motoguroMat;
    }
    group.add(leftPec, rightPec);

    // 5. Eyes
    const eyeGeo = new THREE.SphereGeometry(0.019, 10, 10);
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#111315', roughness: 0.1, metalness: 0.2 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.072, 0.036, 0.43);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.072, 0.036, 0.43);
    group.add(leftEye, rightEye);

    group.scale.setScalar(scale);

    return {
        group,
        bodyGeo,
        baseBodyPos,
        tailGeo: tailShape,
        baseTailPos,
        dorsalGeo,
        baseDorsalPos,
        leftPec,
        rightPec,
        texture,
        materials: [bodyMat, finMat, eyeMat]
    };
}

function createLotusPadAndFlower(hasFlower = true, seed = 1) {
    const group = new THREE.Group();

    // Notched lily pad
    const padRadius = 0.42 + (seed % 3) * 0.11;
    const padGeo = new THREE.CircleGeometry(padRadius, 24, 0.22, Math.PI * 1.88);
    padGeo.rotateX(-Math.PI * 0.5);
    const padMat = new THREE.MeshStandardMaterial({
        color: seed % 2 === 0 ? '#27593b' : '#2f6845',
        roughness: 0.65,
        metalness: 0.05,
        side: THREE.DoubleSide
    });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.receiveShadow = true;
    group.add(pad);

    // Subtle rim/vein ring
    const rimGeo = new THREE.RingGeometry(padRadius * 0.25, padRadius * 0.27, 16);
    rimGeo.rotateX(-Math.PI * 0.5);
    const rimMat = new THREE.MeshBasicMaterial({ color: '#3b7c54', transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = 0.002;
    group.add(rim);

    if (hasFlower) {
        const flowerGroup = new THREE.Group();
        const petalGeo = new THREE.ConeGeometry(0.048, 0.14, 6);
        petalGeo.scale(1, 1, 0.45);
        const outerMat = new THREE.MeshStandardMaterial({
            color: seed % 2 === 0 ? '#f9efe2' : '#f4d9d5',
            roughness: 0.45
        });
        for (let ring = 0; ring < 2; ring++) {
            const count = ring === 0 ? 8 : 6;
            const tilt = ring === 0 ? 0.95 : 0.52;
            const r = ring === 0 ? 0.07 : 0.04;
            for (let i = 0; i < count; i++) {
                const a = (i / count) * Math.PI * 2 + ring * 0.3;
                const petal = new THREE.Mesh(petalGeo, outerMat);
                petal.position.set(Math.cos(a) * r, 0.035, Math.sin(a) * r);
                petal.rotation.order = 'YXZ';
                petal.rotation.y = -a + Math.PI * 0.5;
                petal.rotation.x = tilt;
                flowerGroup.add(petal);
            }
        }
        const stamen = new THREE.Mesh(
            new THREE.SphereGeometry(0.032, 10, 8),
            new THREE.MeshStandardMaterial({ color: '#e6b84c', roughness: 0.4 })
        );
        stamen.position.y = 0.045;
        flowerGroup.add(stamen);
        flowerGroup.position.set(padRadius * 0.25, 0.01, -padRadius * 0.15);
        group.add(flowerGroup);
    }

    return group;
}

function createPondWaterMaterial() {
    return new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
            uTime: { value: 0 },
            uDeepColor: { value: new THREE.Color('#0c2720') },
            uSurfaceColor: { value: new THREE.Color('#225244') },
            uHighlightColor: { value: new THREE.Color('#e5c98a') },
            uNightMix: { value: 0 },
            uRipples: {
                value: [
                    new THREE.Vector4(0, 0, -100, 0),
                    new THREE.Vector4(0, 0, -100, 0),
                    new THREE.Vector4(0, 0, -100, 0),
                    new THREE.Vector4(0, 0, -100, 0),
                    new THREE.Vector4(0, 0, -100, 0),
                    new THREE.Vector4(0, 0, -100, 0)
                ]
            }
        },
        vertexShader: /* glsl */ `
            uniform float uTime;
            uniform vec4 uRipples[6];
            varying vec2 vWorldXZ;
            varying float vWaveHeight;
            varying float vRippleEnergy;

            void main() {
                vec4 worldPos = modelMatrix * vec4(position, 1.0);
                float w1 = sin(worldPos.x * 1.4 + uTime * 1.1) * cos(worldPos.z * 1.2 + uTime * 0.9) * 0.018;
                float w2 = sin((worldPos.x + worldPos.z) * 2.5 - uTime * 1.6) * 0.008;

                float rTotal = 0.0;
                float rEnergy = 0.0;
                for (int i = 0; i < 6; i++) {
                    vec4 rip = uRipples[i];
                    float age = uTime - rip.z;
                    if (age > 0.0 && age < 4.0) {
                        float dist = length(worldPos.xz - rip.xy);
                        float radius = age * 1.85;
                        float band = exp(-pow((dist - radius) * 2.1, 2.0));
                        float fade = (1.0 - age / 4.0);
                        float ring = sin((dist - radius) * 10.5) * band * fade * 0.045 * rip.w;
                        rTotal += ring;
                        rEnergy += abs(ring) * 14.0;
                    }
                }

                worldPos.y += w1 + w2 + rTotal;
                vWorldXZ = worldPos.xz;
                vWaveHeight = w1 + w2 + rTotal;
                vRippleEnergy = clamp(rEnergy, 0.0, 1.0);
                gl_Position = projectionMatrix * viewMatrix * worldPos;
            }
        `,
        fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform vec3 uDeepColor;
            uniform vec3 uSurfaceColor;
            uniform vec3 uHighlightColor;
            uniform float uNightMix;
            varying vec2 vWorldXZ;
            varying float vWaveHeight;
            varying float vRippleEnergy;

            void main() {
                float r = length(vWorldXZ);
                float edgeSoft = 1.0 - smoothstep(4.2, 6.2, r);
                float shimmer = sin(vWorldXZ.x * 4.5 + uTime * 1.7) * cos(vWorldXZ.y * 4.2 - uTime * 1.3);
                float glint = smoothstep(0.55, 0.96, shimmer * 0.5 + 0.5 + vRippleEnergy * 0.55);

                vec3 col = mix(uDeepColor, uSurfaceColor, 0.45 + vWaveHeight * 8.0);
                col = mix(col, uHighlightColor, glint * mix(0.28, 0.16, uNightMix) + vRippleEnergy * 0.35);

                float alpha = mix(0.24, 0.38, vRippleEnergy) * edgeSoft;
                gl_FragColor = vec4(col, clamp(alpha, 0.08, 0.52));
            }
        `
    });
}

function createCausticsMaterial() {
    return new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
            uTime: { value: 0 },
            uIntensity: { value: 0.24 },
            uTint: { value: new THREE.Color('#c7dfb8') }
        },
        vertexShader: /* glsl */ `
            varying vec2 vUv;
            varying vec2 vXZ;
            void main() {
                vUv = uv;
                vec4 worldPos = modelMatrix * vec4(position, 1.0);
                vXZ = worldPos.xz;
                gl_Position = projectionMatrix * viewMatrix * worldPos;
            }
        `,
        fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform float uIntensity;
            uniform vec3 uTint;
            varying vec2 vUv;
            varying vec2 vXZ;

            float causticLayer(vec2 p, float t) {
                float a = sin(p.x * 2.3 + t) + cos(p.y * 2.1 - t * 0.8);
                float b = sin((p.x - p.y) * 1.9 + t * 1.2) + cos((p.x + p.y) * 2.4 + t * 0.6);
                float v = abs(a + b) * 0.25;
                return pow(1.0 - clamp(v, 0.0, 1.0), 4.0);
            }

            void main() {
                float c1 = causticLayer(vXZ * 1.15, uTime * 0.9);
                float c2 = causticLayer(vXZ * 1.65 + vec2(3.1, 1.7), -uTime * 0.7);
                float c = (c1 + c2) * 0.5;
                float radialMask = 1.0 - smoothstep(2.8, 5.8, length(vXZ));
                gl_FragColor = vec4(uTint * c, c * uIntensity * radialMask);
            }
        `
    });
}

export class KoiPond3D {
    constructor(container, options = {}) {
        this.container = container;
        this.mode = options.mode || 'hero'; // 'hero' | 'showcase'
        this.modelUrl = options.modelUrl || null;
        this.isMobile = window.innerWidth < 768;
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.timeOfDay = options.initialTimeOfDay || 'day';
        this.isVisible = true;
        this.disposed = false;
        this.rafId = null;
        this.clock = new THREE.Clock();
        this.elapsed = 0;

        this.pointer = new THREE.Vector2(0, 0);
        this.targetAttractor = null;
        this.attractorTimer = 0;
        this.rippleIndex = 0;

        this.disposables = [];
        this.koiAgents = [];
        this.lilyPads = [];
        this.reeds = [];
        this.foodPellets = [];

        if (!isWebGLAvailable()) {
            this.markFallback();
            return;
        }

        try {
            this.initScene();
            this.buildEnvironment();
            this.populateKoiFleet();
            this.bindEvents();
            this.container.closest('.hero-stage, .showcase-stage')?.classList.add('webgl-ready');
            this.startLoop();
        } catch (err) {
            console.warn('3D Koi Pond initialization fallback:', err);
            this.markFallback();
        }
    }

    markFallback() {
        const stage = this.container.closest('.hero-stage, .showcase-stage');
        if (stage) stage.classList.add('webgl-unavailable');
    }

    initScene() {
        const width = this.container.clientWidth || window.innerWidth;
        const height = this.container.clientHeight || window.innerHeight;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#091c16');
        this.scene.fog = new THREE.FogExp2('#0b221b', 0.042);

        this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
        if (this.mode === 'hero') {
            this.baseCamPos = new THREE.Vector3(2.8, 4.7, 5.4);
            this.baseLookAt = new THREE.Vector3(-0.35, -0.25, 0.15);
        } else {
            this.baseCamPos = new THREE.Vector3(0.2, 4.6, 5.6);
            this.baseLookAt = new THREE.Vector3(0, -0.2, 0);
        }
        this.camera.position.copy(this.baseCamPos);
        this.camera.lookAt(this.baseLookAt);

        this.renderer = new THREE.WebGLRenderer({
            antialias: !this.isMobile,
            alpha: false,
            powerPreference: 'high-performance'
        });
        const maxDpr = this.isMobile ? 1.25 : 1.75;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        this.renderer.setSize(width, height);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;
        this.renderer.shadowMap.enabled = !this.isMobile;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // Lighting
        this.hemiLight = new THREE.HemisphereLight('#d4efe4', '#0b221a', 1.15);
        this.scene.add(this.hemiLight);

        this.sunLight = new THREE.DirectionalLight('#fff5de', 2.05);
        this.sunLight.position.set(5, 9, 4);
        if (!this.isMobile) {
            this.sunLight.castShadow = true;
            this.sunLight.shadow.mapSize.set(1024, 1024);
            this.sunLight.shadow.camera.near = 1;
            this.sunLight.shadow.camera.far = 24;
            const d = 6;
            this.sunLight.shadow.camera.left = -d;
            this.sunLight.shadow.camera.right = d;
            this.sunLight.shadow.camera.top = d;
            this.sunLight.shadow.camera.bottom = -d;
        }
        this.scene.add(this.sunLight);

        this.lanternLight = new THREE.PointLight('#f2c066', 0.4, 9, 1.8);
        this.lanternLight.position.set(-2.6, 0.55, -2.2);
        this.scene.add(this.lanternLight);

        if (this.mode === 'showcase') {
            this.controls = new OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.055;
            this.controls.enablePan = false;
            this.controls.minDistance = 3.2;
            this.controls.maxDistance = 9.5;
            this.controls.minPolarAngle = 0.28;
            this.controls.maxPolarAngle = Math.PI * 0.43;
            this.controls.target.copy(this.baseLookAt);
            this.controls.update();
        }
    }

    buildEnvironment() {
        // 1. Pond bed
        const floorGeo = new THREE.CircleGeometry(7.2, 48);
        floorGeo.rotateX(-Math.PI * 0.5);
        const floorMat = new THREE.MeshStandardMaterial({
            color: '#0e241d',
            roughness: 0.92,
            metalness: 0.05
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.position.y = -1.25;
        floor.receiveShadow = true;
        this.scene.add(floor);
        this.disposables.push(floorGeo, floorMat);

        // 2. Underwater caustic projection layer
        const causticGeo = new THREE.CircleGeometry(6.6, 40);
        causticGeo.rotateX(-Math.PI * 0.5);
        this.causticMat = createCausticsMaterial();
        const causticMesh = new THREE.Mesh(causticGeo, this.causticMat);
        causticMesh.position.y = -1.22;
        this.scene.add(causticMesh);
        this.disposables.push(causticGeo, this.causticMat);

        // 3. Instanced river pebbles on pond floor
        const pebbleCount = this.isMobile ? 95 : 190;
        const pebbleGeo = new THREE.DodecahedronGeometry(0.11, 1);
        const pebbleMat = new THREE.MeshStandardMaterial({ color: '#2b3d36', roughness: 0.85, metalness: 0.05 });
        const pebbles = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebbleCount);
        pebbles.receiveShadow = true;
        const dummy = new THREE.Object3D();
        const pebbleTone = new THREE.Color();
        const palette = ['#283832', '#394c44', '#1d2b26', '#4a554c', '#3d3a34'];
        for (let i = 0; i < pebbleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.sqrt(Math.random()) * 5.1;
            dummy.position.set(Math.cos(angle) * radius, -1.21 + Math.random() * 0.04, Math.sin(angle) * radius);
            dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            const sx = 0.65 + Math.random() * 1.15;
            dummy.scale.set(sx, 0.45 + Math.random() * 0.35, sx * (0.8 + Math.random() * 0.4));
            dummy.updateMatrix();
            pebbles.setMatrixAt(i, dummy.matrix);
            pebbleTone.set(palette[i % palette.length]);
            pebbles.setColorAt(i, pebbleTone);
        }
        pebbles.instanceMatrix.needsUpdate = true;
        if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
        this.scene.add(pebbles);
        this.disposables.push(pebbleGeo, pebbleMat);

        // 4. Sculpted mossy pond boulders (shoreline & submerged rocks)
        this.rockObstacles = [
            { x: -2.4, z: -1.8, r: 0.72, y: -0.68, s: [1.1, 0.75, 0.95] },
            { x: -1.7, z: -2.3, r: 0.52, y: -0.78, s: [0.85, 0.6, 0.75] },
            { x: 2.7, z: -1.5, r: 0.68, y: -0.72, s: [1.05, 0.72, 0.85] },
            { x: 2.2, z: 2.2, r: 0.75, y: -0.7, s: [1.15, 0.68, 0.9] },
            { x: -2.9, z: 1.9, r: 0.65, y: -0.78, s: [0.95, 0.65, 1.05] },
            { x: 0.4, z: -2.9, r: 0.6, y: -0.82, s: [0.95, 0.55, 0.8] }
        ];

        const rockGeo = new THREE.IcosahedronGeometry(0.65, 2);
        const rPos = rockGeo.attributes.position;
        for (let i = 0; i < rPos.count; i++) {
            const vx = rPos.getX(i);
            const vy = rPos.getY(i);
            const vz = rPos.getZ(i);
            const n = 1 + 0.16 * Math.sin(vx * 5.2 + vz * 3.7) + 0.1 * Math.cos(vy * 6.1);
            rPos.setXYZ(i, vx * n, vy * n, vz * n);
        }
        rockGeo.computeVertexNormals();

        const rockMat = new THREE.MeshStandardMaterial({
            color: '#2b3530',
            roughness: 0.88,
            metalness: 0.05
        });
        const mossMat = new THREE.MeshStandardMaterial({
            color: '#2e5739',
            roughness: 0.92
        });
        this.disposables.push(rockGeo, rockMat, mossMat);

        this.rockObstacles.forEach((cfg, idx) => {
            const rock = new THREE.Mesh(rockGeo, rockMat);
            rock.position.set(cfg.x, cfg.y, cfg.z);
            rock.scale.set(...cfg.s);
            rock.rotation.y = idx * 1.1;
            rock.castShadow = true;
            rock.receiveShadow = true;
            this.scene.add(rock);

            // Subtle moss cap
            const mossCap = new THREE.Mesh(rockGeo, mossMat);
            mossCap.position.set(cfg.x, cfg.y + 0.08, cfg.z);
            mossCap.scale.set(cfg.s[0] * 0.82, cfg.s[1] * 0.65, cfg.s[2] * 0.82);
            mossCap.rotation.y = idx * 1.1;
            this.scene.add(mossCap);
        });

        // 5. Lily pads & Lotus blossoms
        const padSpecs = [
            { x: -1.85, z: 1.45, flower: true },
            { x: -1.35, z: 1.95, flower: false },
            { x: 2.1, z: -0.95, flower: true },
            { x: 1.65, z: -1.4, flower: false },
            { x: -2.2, z: -1.1, flower: false },
            { x: 1.4, z: 1.9, flower: true }
        ];
        padSpecs.forEach((spec, i) => {
            const padGroup = createLotusPadAndFlower(spec.flower, i + 1);
            padGroup.position.set(spec.x, 0.014, spec.z);
            padGroup.rotation.y = i * 1.3;
            this.scene.add(padGroup);
            this.lilyPads.push({ group: padGroup, baseY: 0.014, phase: i * 1.1 });
        });

        // 6. Pond edge aquatic reeds
        const reedGeo = new THREE.CylinderGeometry(0.012, 0.025, 1.35, 6);
        const reedMat = new THREE.MeshStandardMaterial({ color: '#275939', roughness: 0.7 });
        this.disposables.push(reedGeo, reedMat);
        const reedClusters = [
            { x: -3.2, z: -2.2 },
            { x: 3.1, z: -1.9 },
            { x: -3.4, z: 2.1 }
        ];
        reedClusters.forEach((cluster, cIdx) => {
            for (let k = 0; k < 5; k++) {
                const reed = new THREE.Mesh(reedGeo, reedMat);
                const ox = (Math.random() - 0.5) * 0.45;
                const oz = (Math.random() - 0.5) * 0.45;
                reed.position.set(cluster.x + ox, -0.35, cluster.z + oz);
                reed.rotation.z = (Math.random() - 0.5) * 0.16;
                reed.rotation.x = (Math.random() - 0.5) * 0.16;
                this.scene.add(reed);
                this.reeds.push({ mesh: reed, baseRotZ: reed.rotation.z, phase: cIdx + k * 0.7 });
            }
        });

        // 7. Underwater floating particles (pollen / oxygen motes)
        const particleCount = this.isMobile ? 45 : 95;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
            const a = Math.random() * Math.PI * 2;
            const rad = Math.random() * 4.4;
            pPos[i * 3] = Math.cos(a) * rad;
            pPos[i * 3 + 1] = -1.05 + Math.random() * 0.95;
            pPos[i * 3 + 2] = Math.sin(a) * rad;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
            color: '#d9c082',
            size: 0.036,
            transparent: true,
            opacity: 0.45,
            depthWrite: false
        });
        this.particles = new THREE.Points(pGeo, pMat);
        this.scene.add(this.particles);
        this.disposables.push(pGeo, pMat);

        // 8. Water Surface Plane with Ripple Shader
        const waterSegs = this.isMobile ? 28 : 64;
        const waterGeo = new THREE.PlaneGeometry(13.5, 13.5, waterSegs, waterSegs);
        waterGeo.rotateX(-Math.PI * 0.5);
        this.waterMat = createPondWaterMaterial();
        this.waterMesh = new THREE.Mesh(waterGeo, this.waterMat);
        this.waterMesh.position.y = 0;
        this.scene.add(this.waterMesh);
        this.disposables.push(waterGeo, this.waterMat);

        // Shared geometry/material for interactive koi food pellets
        this.pelletGeo = new THREE.SphereGeometry(0.032, 8, 8);
        this.pelletMat = new THREE.MeshStandardMaterial({
            color: '#c98a3b',
            roughness: 0.6,
            metalness: 0.05
        });
        this.disposables.push(this.pelletGeo, this.pelletMat);

        this.applyTimeOfDay(this.timeOfDay);
    }

    populateKoiFleet() {
        // Attempt GLTFLoader if external .glb modelUrl is supplied, with automatic procedural fallback
        if (this.modelUrl) {
            const loader = new GLTFLoader();
            loader.load(
                this.modelUrl,
                (gltf) => {
                    if (this.disposed) return;
                    this.spawnFromGLTF(gltf);
                },
                undefined,
                () => {
                    if (!this.disposed) this.spawnProceduralKoiFleet();
                }
            );
        } else {
            this.spawnProceduralKoiFleet();
        }
    }

    spawnFromGLTF(gltf) {
        // Clone loaded GLTF fish if provided externally
        const template = gltf.scene;
        for (let i = 0; i < 6; i++) {
            const clone = template.clone();
            const scale = 0.65 + (i % 3) * 0.14;
            clone.scale.setScalar(scale);
            const angle = (i / 6) * Math.PI * 2;
            clone.position.set(Math.cos(angle) * 1.8, -0.35 - (i % 3) * 0.14, Math.sin(angle) * 1.8);
            this.scene.add(clone);
            this.koiAgents.push({
                group: clone,
                procedural: null,
                heading: angle + Math.PI * 0.5,
                speed: 0.55 + (i % 3) * 0.12,
                baseDepth: clone.position.y,
                phase: i * 1.2,
                turnBias: (i % 2 === 0 ? 1 : -1) * 0.25,
                wanderTimer: Math.random() * 4
            });
        }
    }

    spawnProceduralKoiFleet() {
        const fleet = this.isMobile
            ? [
                { variety: 'kohaku', scale: 0.96, seed: 11 },
                { variety: 'sanke', scale: 0.88, seed: 23 },
                { variety: 'showa', scale: 0.92, seed: 37 },
                { variety: 'tancho', scale: 0.82, seed: 41 },
                { variety: 'kohaku', scale: 0.78, seed: 53 }
            ]
            : [
                { variety: 'kohaku', scale: 1.02, seed: 11 },
                { variety: 'sanke', scale: 0.94, seed: 23 },
                { variety: 'showa', scale: 0.98, seed: 37 },
                { variety: 'tancho', scale: 0.86, seed: 41 },
                { variety: 'ogon', scale: 0.9, seed: 59 },
                { variety: 'kohaku', scale: 0.8, seed: 71 },
                { variety: 'showa', scale: 0.84, seed: 83 },
                { variety: 'sanke', scale: 0.76, seed: 97 }
            ];

        fleet.forEach((spec, idx) => {
            const koi = buildProceduralKoi(spec.variety, spec.seed, spec.scale, !this.isMobile);
            const angle = (idx / fleet.length) * Math.PI * 2;
            const radius = 1.2 + (idx % 3) * 0.75;
            const depth = -0.26 - (idx % 4) * 0.14;
            koi.group.position.set(Math.cos(angle) * radius, depth, Math.sin(angle) * radius);
            this.scene.add(koi.group);

            this.disposables.push(koi.bodyGeo, koi.tailGeo, koi.dorsalGeo, koi.texture, ...koi.materials);

            this.koiAgents.push({
                group: koi.group,
                procedural: koi,
                heading: angle + Math.PI * 0.55,
                speed: 0.52 + (idx % 3) * 0.11,
                baseDepth: depth,
                phase: idx * 1.4,
                turnBias: (idx % 2 === 0 ? 1 : -1) * 0.18,
                wanderTimer: Math.random() * 3,
                lastHeading: angle + Math.PI * 0.55
            });
        });
    }

    triggerRipple(x, z, strength = 1.0) {
        if (!this.waterMat) return;
        const ripples = this.waterMat.uniforms.uRipples.value;
        ripples[this.rippleIndex].set(x, z, this.elapsed, strength);
        this.rippleIndex = (this.rippleIndex + 1) % ripples.length;

        this.targetAttractor = new THREE.Vector2(x, z);
        this.attractorTimer = 5.0;
    }

    triggerCenterRipple() {
        this.triggerRipple((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, 1.25);
    }

    dropFoodPellets(cx = 0, cz = 0, count = 8) {
        if (!this.scene || !this.pelletGeo || !this.pelletMat) return;
        // Cap max active pellets so repeated clicks stay fast
        while (this.foodPellets.length > 24) {
            const oldest = this.foodPellets.shift();
            this.scene.remove(oldest.mesh);
        }

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spread = 0.15 + Math.random() * 0.95;
            const px = THREE.MathUtils.clamp(cx + Math.cos(angle) * spread, -2.5, 2.5);
            const pz = THREE.MathUtils.clamp(cz + Math.sin(angle) * spread, -2.5, 2.5);
            const mesh = new THREE.Mesh(this.pelletGeo, this.pelletMat);
            mesh.position.set(px, 0.01, pz);
            this.scene.add(mesh);
            this.foodPellets.push({
                mesh,
                x: px,
                z: pz,
                phase: Math.random() * Math.PI * 2,
                age: 0
            });
        }
        this.triggerRipple(cx, cz, 1.3);
    }

    setTimeOfDay(mode) {
        this.timeOfDay = mode === 'night' ? 'night' : 'day';
        this.applyTimeOfDay(this.timeOfDay);
    }

    applyTimeOfDay(mode) {
        if (!this.scene) return;
        const isNight = mode === 'night';
        this.scene.background.set(isNight ? '#05100d' : '#0c261e');
        this.scene.fog.color.set(isNight ? '#06130f' : '#0e2b22');

        if (this.hemiLight) {
            this.hemiLight.color.set(isNight ? '#497380' : '#def5eb');
            this.hemiLight.intensity = isNight ? 0.65 : 1.35;
        }
        if (this.sunLight) {
            this.sunLight.color.set(isNight ? '#90b8d8' : '#fff7e6');
            this.sunLight.intensity = isNight ? 0.95 : 2.35;
        }
        if (this.lanternLight) {
            this.lanternLight.intensity = isNight ? 2.4 : 0.45;
        }
        if (this.waterMat) {
            this.waterMat.uniforms.uNightMix.value = isNight ? 1.0 : 0.0;
            this.waterMat.uniforms.uHighlightColor.value.set(isNight ? '#a3c9e0' : '#ecd093');
        }
        if (this.causticMat) {
            this.causticMat.uniforms.uIntensity.value = isNight ? 0.14 : 0.28;
            this.causticMat.uniforms.uTint.value.set(isNight ? '#7cb0b8' : '#d2ebc4');
        }
    }

    resetView() {
        if (!this.camera || !this.controls) return;
        this.camera.position.copy(this.baseCamPos);
        this.controls.target.copy(this.baseLookAt);
        this.controls.update();
    }

    bindEvents() {
        this.raycaster = new THREE.Raycaster();
        const clickNdc = new THREE.Vector2();

        this.onPointerMove = (e) => {
            const rect = this.container.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        };

        this.onPointerDown = (e) => {
            const rect = this.container.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            this.raycaster.setFromCamera(clickNdc, this.camera);
            if (this.waterMesh) {
                const hits = this.raycaster.intersectObject(this.waterMesh);
                if (hits.length > 0) {
                    const pt = hits[0].point;
                    this.triggerRipple(pt.x, pt.z, 1.15);
                }
            }
        };

        this.onResize = () => {
            if (this.disposed || !this.renderer || !this.camera) return;
            const w = this.container.clientWidth || window.innerWidth;
            const h = this.container.clientHeight || window.innerHeight;
            if (!w || !h) return;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        };

        if (this.mode === 'hero') {
            window.addEventListener('pointermove', this.onPointerMove, { passive: true });
        }
        this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
        window.addEventListener('resize', this.onResize);

        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        this.isVisible = entry.isIntersecting;
                    });
                },
                { threshold: 0.05 }
            );
            this.observer.observe(this.container);
        }

        this.onVisibilityChange = () => {
            if (document.hidden) {
                this.clock.stop();
            } else {
                this.clock.start();
            }
        };
        document.addEventListener('visibilitychange', this.onVisibilityChange);
    }

    updateKoiAgent(agent, dt) {
        const pos = agent.group.position;
        agent.wanderTimer -= dt;
        if (agent.wanderTimer <= 0) {
            agent.turnBias = (Math.random() - 0.5) * 0.55;
            agent.wanderTimer = 2.0 + Math.random() * 3.0;
        }

        let targetTurn = agent.turnBias;

        // Soft circular pond boundary avoidance
        const distFromCenter = Math.hypot(pos.x, pos.z);
        if (distFromCenter > 2.8) {
            const angleToCenter = Math.atan2(-pos.x, -pos.z);
            let diff = angleToCenter - agent.heading;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            targetTurn += diff * 1.45;
        }

        // Boulder obstacle avoidance
        for (const rock of this.rockObstacles) {
            const dx = pos.x - rock.x;
            const dz = pos.z - rock.z;
            const dist = Math.hypot(dx, dz);
            const avoidR = rock.r + 0.65;
            if (dist < avoidR && dist > 0.01) {
                const awayAngle = Math.atan2(dx, dz);
                let diff = awayAngle - agent.heading;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                targetTurn += diff * 2.2 * (1 - dist / avoidR);
            }
        }

        // 1. Seek nearest floating food pellet if available
        let nearestPellet = null;
        let nearestDist = Infinity;
        for (const p of this.foodPellets) {
            const d = Math.hypot(p.x - pos.x, p.z - pos.z);
            if (d < nearestDist) {
                nearestDist = d;
                nearestPellet = p;
            }
        }

        let activeSpeed = agent.speed;
        let targetDepth = agent.baseDepth;

        if (nearestPellet) {
            const dx = nearestPellet.x - pos.x;
            const dz = nearestPellet.z - pos.z;
            const toFood = Math.atan2(dx, dz);
            let diff = toFood - agent.heading;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            targetTurn += diff * 2.2;
            activeSpeed = agent.speed * 1.45;
            targetDepth = -0.14;

            // Eat pellet when koi mouth reaches it
            const mouthX = pos.x + Math.sin(agent.heading) * 0.42;
            const mouthZ = pos.z + Math.cos(agent.heading) * 0.42;
            if (Math.hypot(nearestPellet.x - mouthX, nearestPellet.z - mouthZ) < 0.34) {
                this.scene.remove(nearestPellet.mesh);
                const idx = this.foodPellets.indexOf(nearestPellet);
                if (idx !== -1) this.foodPellets.splice(idx, 1);
                this.triggerRipple(nearestPellet.x, nearestPellet.z, 0.95);
            }
        } else if (this.targetAttractor && this.attractorTimer > 0) {
            // Gentle attraction to recent ripple
            const dx = this.targetAttractor.x - pos.x;
            const dz = this.targetAttractor.y - pos.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.45 && d < 3.6) {
                const toTarget = Math.atan2(dx, dz);
                let diff = toTarget - agent.heading;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                targetTurn += diff * 0.65;
            }
        }

        const prevHeading = agent.heading;
        agent.heading += targetTurn * dt;
        const turnRate = (agent.heading - prevHeading) / Math.max(dt, 0.001);

        // Move forward along +Z heading
        pos.x += Math.sin(agent.heading) * activeSpeed * dt;
        pos.z += Math.cos(agent.heading) * activeSpeed * dt;
        const desiredY = targetDepth + Math.sin(this.elapsed * 0.85 + agent.phase) * 0.04;
        pos.y += (desiredY - pos.y) * Math.min(1, dt * 3.0);

        agent.group.rotation.y = agent.heading;
        agent.group.rotation.z = THREE.MathUtils.clamp(-turnRate * 0.12, -0.18, 0.18);

        // Spine-wave deformation for procedural koi
        const p = agent.procedural;
        if (p) {
            agent.phase += dt * (4.4 + agent.speed * 3.1);
            const bendCurve = THREE.MathUtils.clamp(turnRate * 0.16, -0.25, 0.25);

            // Deform body
            const bAttr = p.bodyGeo.attributes.position;
            const bArr = bAttr.array;
            const bBase = p.baseBodyPos;
            for (let i = 0; i < bAttr.count; i++) {
                const idx = i * 3;
                const z = bBase[idx + 2];
                const u = THREE.MathUtils.clamp((0.575 - z) / 1.15, 0, 1);
                const waveAmp = 0.014 + Math.pow(u, 1.75) * 0.125;
                const wave = Math.sin(u * 4.5 - agent.phase) * waveAmp;
                const spineCurve = bendCurve * Math.pow(u, 1.5);
                bArr[idx] = bBase[idx] + wave + spineCurve;
            }
            bAttr.needsUpdate = true;

            // Deform caudal tail fin continuously from body tail base
            const tAttr = p.tailGeo.attributes.position;
            const tArr = tAttr.array;
            const tBase = p.baseTailPos;
            for (let i = 0; i < tAttr.count; i++) {
                const idx = i * 3;
                const z = tBase[idx + 2];
                const u = 1.0 + THREE.MathUtils.clamp((-0.55 - z) / 0.34, 0, 1) * 0.48;
                const waveAmp = 0.014 + Math.pow(u, 1.65) * 0.14;
                const wave = Math.sin(u * 4.5 - agent.phase) * waveAmp;
                const spineCurve = bendCurve * Math.pow(u, 1.4);
                tArr[idx] = tBase[idx] + wave + spineCurve;
            }
            tAttr.needsUpdate = true;

            // Gentle dorsal fin wave
            const dAttr = p.dorsalGeo.attributes.position;
            const dArr = dAttr.array;
            const dBase = p.baseDorsalPos;
            for (let i = 0; i < dAttr.count; i++) {
                const idx = i * 3;
                const z = dBase[idx + 2];
                const u = THREE.MathUtils.clamp((0.575 - z) / 1.15, 0, 1);
                const wave = Math.sin(u * 4.5 - agent.phase) * (0.014 + Math.pow(u, 1.75) * 0.11);
                dArr[idx] = dBase[idx] + wave + bendCurve * Math.pow(u, 1.5);
            }
            dAttr.needsUpdate = true;

            // Pectoral fin gentle sculling
            const pecSweep = Math.sin(agent.phase * 0.65) * 0.22;
            p.leftPec.rotation.y = 0.35 + pecSweep;
            p.rightPec.rotation.y = -0.35 - pecSweep;
        }
    }

    startLoop() {
        const renderFrame = () => {
            if (this.disposed) return;
            this.rafId = requestAnimationFrame(renderFrame);

            if (!this.isVisible || document.hidden) return;

            const dt = Math.min(this.clock.getDelta(), 0.05);
            this.elapsed += dt;

            if (this.attractorTimer > 0) {
                this.attractorTimer = Math.max(0, this.attractorTimer - dt);
            }

            // Update shaders
            if (this.waterMat) this.waterMat.uniforms.uTime.value = this.elapsed;
            if (this.causticMat) this.causticMat.uniforms.uTime.value = this.elapsed;

            // Update koi fish
            for (const agent of this.koiAgents) {
                this.updateKoiAgent(agent, dt);
            }

            // Bob floating food pellets
            for (let i = this.foodPellets.length - 1; i >= 0; i--) {
                const p = this.foodPellets[i];
                p.age += dt;
                p.mesh.position.y = 0.008 + Math.sin(this.elapsed * 2.2 + p.phase) * 0.006;
                if (p.age > 25) {
                    this.scene.remove(p.mesh);
                    this.foodPellets.splice(i, 1);
                }
            }

            // Subtle lily pad bobbing & reed sway
            for (const pad of this.lilyPads) {
                pad.group.position.y = pad.baseY + Math.sin(this.elapsed * 1.15 + pad.phase) * 0.008;
                pad.group.rotation.z = Math.sin(this.elapsed * 0.8 + pad.phase) * 0.02;
            }
            for (const reed of this.reeds) {
                reed.mesh.rotation.z = reed.baseRotZ + Math.sin(this.elapsed * 1.2 + reed.phase) * 0.04;
            }
            if (this.particles) {
                this.particles.rotation.y = this.elapsed * 0.025;
            }

            // Hero mouse parallax camera
            if (this.mode === 'hero') {
                const targetX = this.baseCamPos.x + this.pointer.x * 0.45;
                const targetZ = this.baseCamPos.z + this.pointer.y * 0.32;
                this.camera.position.x += (targetX - this.camera.position.x) * 0.04;
                this.camera.position.z += (targetZ - this.camera.position.z) * 0.04;
                this.camera.lookAt(this.baseLookAt);
            } else if (this.controls) {
                this.controls.update();
            }

            this.renderer.render(this.scene, this.camera);

            if (this.reducedMotion) {
                // Render once cleanly for reduced-motion preference
                cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
        };

        renderFrame();
    }

    dispose() {
        this.disposed = true;
        if (this.rafId) cancelAnimationFrame(this.rafId);
        if (this.observer) this.observer.disconnect();
        if (this.onPointerMove) window.removeEventListener('pointermove', this.onPointerMove);
        if (this.onResize) window.removeEventListener('resize', this.onResize);
        if (this.onVisibilityChange) document.removeEventListener('visibilitychange', this.onVisibilityChange);
        if (this.renderer && this.renderer.domElement && this.onPointerDown) {
            this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
        }
        if (this.controls) this.controls.dispose();
        for (const item of this.disposables) {
            if (item && typeof item.dispose === 'function') item.dispose();
        }
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.domElement?.remove();
        }
    }
}

export function initKoiPonds() {
    const instances = [];

    const heroCanvas = document.getElementById('hero-pond-canvas');
    if (heroCanvas) {
        let heroInstance = null;
        const heroSlide = heroCanvas.closest('.hero-slide');

        const mountHero = () => {
            if (heroInstance) return;
            heroInstance = new KoiPond3D(heroCanvas, { mode: 'hero' });
            instances.push(heroInstance);
        };

        if (!heroSlide || heroSlide.classList.contains('is-active')) {
            mountHero();
        } else {
            // Observe slide activation so mobile never compiles Hero WebGL until Slide 1 is opened
            const slideObs = new MutationObserver(() => {
                const isSlideActive = heroSlide.classList.contains('is-active');
                if (isSlideActive && !heroInstance) {
                    mountHero();
                }
                if (heroInstance) {
                    heroInstance.isVisible = isSlideActive;
                }
            });
            slideObs.observe(heroSlide, { attributes: true, attributeFilter: ['class'] });
        }
    }

    const showcaseCanvas = document.getElementById('showcase-pond-canvas');
    if (showcaseCanvas) {
        let showcaseInstance = null;
        const mountShowcase = () => {
            if (showcaseInstance) return;
            showcaseInstance = new KoiPond3D(showcaseCanvas, { mode: 'showcase', initialTimeOfDay: 'day' });
            instances.push(showcaseInstance);

            const dayBtn = document.getElementById('pond-day-btn');
            const nightBtn = document.getElementById('pond-night-btn');
            const feedBtn = document.getElementById('pond-feed-btn');
            const rippleBtn = document.getElementById('pond-ripple-btn');
            const resetBtn = document.getElementById('pond-reset-btn');

            if (dayBtn && nightBtn) {
                const setModeUI = (mode) => {
                    const isNight = mode === 'night';
                    dayBtn.classList.toggle('bg-[#C5A15B]', !isNight);
                    dayBtn.classList.toggle('text-[#102A22]', !isNight);
                    dayBtn.classList.toggle('text-[#F5F1E8]', isNight);
                    nightBtn.classList.toggle('bg-[#C5A15B]', isNight);
                    nightBtn.classList.toggle('text-[#102A22]', isNight);
                    nightBtn.classList.toggle('text-[#F5F1E8]', !isNight);
                    showcaseInstance.setTimeOfDay(mode);
                };
                dayBtn.addEventListener('click', () => setModeUI('day'));
                nightBtn.addEventListener('click', () => setModeUI('night'));
            }

            if (feedBtn) {
                feedBtn.addEventListener('click', () => {
                    showcaseInstance.dropFoodPellets((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4, 8);
                });
            }
            if (rippleBtn) {
                rippleBtn.addEventListener('click', () => showcaseInstance.triggerCenterRipple());
            }
            if (resetBtn) {
                resetBtn.addEventListener('click', () => showcaseInstance.resetView());
            }
        };

        // Dynamically initialize heavy showcase 3D renderer when scrolled near
        if ('IntersectionObserver' in window) {
            const lazyObs = new IntersectionObserver(
                (entries) => {
                    if (entries.some((e) => e.isIntersecting)) {
                        lazyObs.disconnect();
                        mountShowcase();
                    }
                },
                { rootMargin: '250px 0px' }
            );
            lazyObs.observe(showcaseCanvas);
        } else {
            mountShowcase();
        }
    }

    window.addEventListener('pagehide', () => {
        instances.forEach((inst) => inst.dispose());
    });
}
