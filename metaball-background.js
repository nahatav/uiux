
import * as THREE from "https://esm.sh/three@0.178.0";

class GridBackground {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.material = null;
    this.devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.init();
  }

  init() {
    const container = document.getElementById("metaball-container");
    if (!container) {
      console.error("Grid container not found");
      return;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    this.camera.position.z = 1;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
      premultipliedAlpha: false
    });

    const pixelRatio = this.devicePixelRatio;
    this.renderer.setPixelRatio(pixelRatio);

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    this.renderer.setSize(viewportWidth, viewportHeight);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = this.renderer.domElement;
    canvas.style.cssText = `
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      z-index: -1 !important;
      display: block !important;
      pointer-events: none !important;
    `;
    container.appendChild(canvas);

    this.createMaterial();
    this.createMesh();
    window.addEventListener("resize", this.onWindowResize.bind(this), { passive: true });
    this.animate();
  }

  createMaterial() {
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uBackgroundColor: { value: new THREE.Color(0x0a0a0a) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uBackgroundColor;
        void main() {
          float gridSize = 40.0;
          vec2 grid = fract(vUv * gridSize);
          float line = step(grid.x, 0.03) + step(grid.y, 0.03);
          float alpha = mix(0.12, 0.5, line);
          vec3 gridColor = mix(uBackgroundColor, vec3(1.0), line * 0.5);
          gl_FragColor = vec4(gridColor, alpha);
        }
      `,
      transparent: true
    });
  }

  createMesh() {
    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, this.material);
    this.scene.add(mesh);
  }

  onWindowResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.material.uniforms.uResolution.value.set(width, height);
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));
    this.render();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new GridBackground();
});

export default GridBackground;