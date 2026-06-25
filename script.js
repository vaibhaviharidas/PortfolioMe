/* Core interface behavior for the portfolio. */
document.body.classList.add("loading");

const loader = document.getElementById("loader");
const header = document.getElementById("site-header");
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");
const navLinks = [...document.querySelectorAll(".nav-link")];
const backToTop = document.getElementById("back-to-top");
const toast = document.getElementById("toast");

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("hidden");
    document.body.classList.remove("loading");
  }, 650);
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

function updateHeaderState() {
  const scrolled = window.scrollY > 24;
  header.classList.toggle("scrolled", scrolled);
  backToTop.classList.toggle("visible", window.scrollY > 650);
}

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 90}ms`;
  revealObserver.observe(element);
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
      });
    });
  },
  { threshold: 0.42 }
);

document.querySelectorAll("main section[id]").forEach((section) => {
  sectionObserver.observe(section);
});

document.querySelectorAll("img").forEach((image) => {
  image.addEventListener("error", () => {
    image.classList.add("image-error");
  });
});

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      showToast("Copied to clipboard.");
    } catch {
      showToast(value);
    }
  });
});

document.getElementById("contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = encodeURIComponent(form.get("name"));
  const email = encodeURIComponent(form.get("email"));
  const message = encodeURIComponent(form.get("message"));
  window.location.href = `mailto:vaibhaviharidas886@gmail.com?subject=Portfolio message from ${name}&body=${message}%0A%0AFrom: ${name}%0AEmail: ${email}`;
  showToast("Opening your email app.");
});

const modal = document.getElementById("certificate-modal");
const modalTitle = document.getElementById("modal-title");
const modalImg = document.getElementById("modal-img");

document.querySelectorAll(".certificate-card").forEach((card) => {
  card.addEventListener("click", () => {
    modalTitle.textContent = card.dataset.title;
    modalImg.src = card.dataset.img;
    modalImg.alt = card.dataset.title;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modalImg.src = "";
  });
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modalImg.src = "";
  }
});

/* Lightweight ambient particle field behind the page. */
function initParticles() {
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  const particles = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.width = Math.floor(window.innerWidth * pixelRatio);
    height = canvas.height = Math.floor(window.innerHeight * pixelRatio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    particles.length = 0;
    const count = Math.min(115, Math.floor(window.innerWidth / 10));
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: (Math.random() * 1.8 + 0.45) * pixelRatio,
        vx: (Math.random() - 0.5) * 0.22 * pixelRatio,
        vy: (Math.random() - 0.5) * 0.22 * pixelRatio,
        hue: Math.random() > 0.5 ? "220, 184, 107" : "99, 223, 210"
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;

      const glow = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, particle.r * 8);
      glow.addColorStop(0, `rgba(${particle.hue}, 0.32)`);
      glow.addColorStop(1, `rgba(${particle.hue}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.r * 8, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }

  resize();
  animate();
  window.addEventListener("resize", resize);
}

initParticles();

/* Three.js ghost cursor: a shader-driven smoky trail with bloom. */
function initGhostCursor() {
  const isTouch = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 761;
  if (isTouch || !window.THREE || !THREE.EffectComposer || !THREE.UnrealBloomPass) return;

  const canvas = document.getElementById("ghost-cursor");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 2;

  const maxPoints = 72;
  const positions = new Float32Array(maxPoints * 3);
  const sizes = new Float32Array(maxPoints);
  const alphas = new Float32Array(maxPoints);
  const colors = new Float32Array(maxPoints * 3);

  for (let i = 0; i < maxPoints; i += 1) {
    positions[i * 3] = 10;
    positions[i * 3 + 1] = 10;
    sizes[i] = 0.04;
    alphas[i] = 0;
    colors[i * 3] = 1.0;
    colors[i * 3 + 1] = 0.76;
    colors[i * 3 + 2] = 0.36;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute vec3 aColor;
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        vAlpha = aAlpha;
        vColor = aColor;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aSize * 720.0;
      }
    `,
    fragmentShader: `
      precision mediump float;
      varying float vAlpha;
      varying vec3 vColor;
      float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
      }
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        float smoke = smoothstep(0.5, 0.0, d);
        float core = smoothstep(0.18, 0.0, d);
        float grain = random(gl_PointCoord * 12.0) * 0.18;
        float alpha = (smoke * 0.48 + core * 0.9 + grain) * vAlpha;
        gl_FragColor = vec4(vColor, alpha);
      }
    `
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  const composer = new THREE.EffectComposer(renderer);
  composer.addPass(new THREE.RenderPass(scene, camera));
  const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.35, 0.72, 0.08);
  composer.addPass(bloom);

  const target = new THREE.Vector2(0, 0);
  const current = new THREE.Vector2(0, 0);
  let hasPointer = false;
  let index = 0;

  function toScenePosition(event) {
    target.x = (event.clientX / window.innerWidth) * 2 - 1;
    target.y = -(event.clientY / window.innerHeight) * 2 + 1;
    hasPointer = true;
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    composer.setSize(window.innerWidth, window.innerHeight);
    material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
  }

  function addTrailPoint() {
    if (!hasPointer) return;
    current.lerp(target, 0.18);
    const i = index % maxPoints;
    positions[i * 3] = current.x;
    positions[i * 3 + 1] = current.y;
    positions[i * 3 + 2] = 0;
    sizes[i] = 0.026 + Math.random() * 0.035;
    alphas[i] = 0.95;

    const warm = Math.sin(index * 0.18) * 0.5 + 0.5;
    colors[i * 3] = 0.72 + warm * 0.28;
    colors[i * 3 + 1] = 0.6 + warm * 0.28;
    colors[i * 3 + 2] = 0.98 - warm * 0.38;
    index += 1;
  }

  function animate() {
    addTrailPoint();
    for (let i = 0; i < maxPoints; i += 1) {
      alphas[i] *= 0.94;
      sizes[i] *= 1.006;
      positions[i * 3 + 1] += 0.0007;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
    geometry.attributes.aAlpha.needsUpdate = true;
    geometry.attributes.aColor.needsUpdate = true;
    composer.render();
    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("mousemove", toScenePosition, { passive: true });
  window.addEventListener("resize", resize);
  animate();
}

window.addEventListener("load", initGhostCursor);
