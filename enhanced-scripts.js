// Utilities
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== SCROLL PROGRESS =====
const progressEl = $('.scroll-progress');
const onScroll = () => {
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  progressEl.style.width = `${scrolled * 100}%`;
};
window.addEventListener('scroll', onScroll, { passive: true });

// ===== AUTO-HIDE HEADER =====
let lastScroll = 0;
const header = $('.site-header');
window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;
  if (currentScroll > lastScroll && currentScroll > 100) {
    header.classList.add('hidden');
  } else {
    header.classList.remove('hidden');
  }
  lastScroll = currentScroll;
}, { passive: true });

// ===== THEME TOGGLE =====
const root = document.documentElement;
const toggle = $('.theme-toggle');
const savedTheme = localStorage.getItem('theme') || 'light';
root.setAttribute('data-theme', savedTheme);

function updatePlugState() {
  const theme = root.getAttribute('data-theme');
  if (toggle) {
    // Plugged for light, unplugged for dark
    toggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
  }
}

toggle?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updatePlugState();
  console.log('Theme changed to:', next);
});

updatePlugState();

// ===== FONT SIZE CONTROLS =====
let fontScale = parseFloat(localStorage.getItem('fontScale')) || 1;
root.style.setProperty('--font-scale', fontScale);

$$('.font-size-control').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action === 'increase' && fontScale < 1.3) fontScale += 0.1;
    if (action === 'decrease' && fontScale > 0.8) fontScale -= 0.1;
    fontScale = Math.round(fontScale * 10) / 10;
    root.style.setProperty('--font-scale', fontScale);
    localStorage.setItem('fontScale', fontScale);
  });
});

// ===== SECTION NAV DOTS =====
const sections = $$('[data-section-id]');
const sectionDots = $$('.section-dot');

const updateSectionNav = () => {
  const scrollPos = window.scrollY + 200;
  let currentSection = 'hero';
  
  sections.forEach(sec => {
    if (sec.offsetTop <= scrollPos) {
      currentSection = sec.dataset.sectionId;
    }
  });
  
  sectionDots.forEach(dot => {
    dot.classList.toggle('is-active', dot.dataset.section === currentSection);
  });
  
  // Update nav links
  $$('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    link.classList.toggle('is-active', href === `#${currentSection}`);
  });
};
window.addEventListener('scroll', updateSectionNav, { passive: true });
updateSectionNav();

// ===== KEYBOARD SHORTCUTS =====
window.addEventListener('keydown', (e) => {
  const key = e.key;
  const shortcuts = { '1': '#about', '2': '#experience', '3': '#projects', '4': '#skills', '5': '#contact' };
  
  if (shortcuts[key] && !e.ctrlKey && !e.altKey && !e.metaKey) {
    const target = $(shortcuts[key]);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
});

// ===== INTERSECTION OBSERVER =====
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });

$$('[data-observe]').forEach(el => io.observe(el));

// ===== CARD EXPAND/COLLAPSE =====
$$('.card-expand-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const card = btn.closest('.card');
    const details = card.querySelector('.card-details');
    const isExpanded = card.classList.contains('is-expanded');
    
    // Collapse all other cards
    $$('.card.is-expanded').forEach(c => {
      if (c !== card) {
        c.classList.remove('is-expanded');
        c.querySelector('.card-details')?.setAttribute('hidden', '');
        c.querySelector('.card-expand-btn').textContent = '+ More';
      }
    });
    
    if (isExpanded) {
      card.classList.remove('is-expanded');
      details?.setAttribute('hidden', '');
      btn.textContent = '+ More';
    } else {
      card.classList.add('is-expanded');
      details?.removeAttribute('hidden');
      btn.textContent = '− Less';
    }
  });
});

// ===== EXPERIENCE STACK EXPAND/COLLAPSE =====
document.addEventListener('DOMContentLoaded', () => {
  const experienceBtns = document.querySelectorAll('.experience-more-btn');
  console.log('Found experience buttons:', experienceBtns.length);
  
  experienceBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const experienceItem = btn.closest('.experience-item');
      const details = experienceItem.querySelector('.experience-details');
      const isExpanded = experienceItem.classList.contains('is-expanded');
      
      console.log('Button clicked, isExpanded:', isExpanded);
      
      if (isExpanded) {
        experienceItem.classList.remove('is-expanded');
        details?.setAttribute('hidden', '');
        btn.textContent = '+ More';
      } else {
        experienceItem.classList.add('is-expanded');
        details?.removeAttribute('hidden');
        btn.textContent = '− Less';
      }
    });
  });
});

// ===== PROJECT SEARCH =====
const searchBox = $('.search-box');
const allCards = $$('.card[data-tags]');

searchBox?.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim();
  
  allCards.forEach(card => {
    const title = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
    const desc = card.querySelector('.card-preview')?.textContent.toLowerCase() || '';
    const tags = card.dataset.tags?.toLowerCase() || '';
    
    const matches = !query || title.includes(query) || desc.includes(query) || tags.includes(query);
    card.style.display = matches ? '' : 'none';
  });
});

// ===== SURPRISE ME BUTTON =====
$('.surprise-btn')?.addEventListener('click', () => {
  const visibleCards = Array.from(allCards).filter(c => c.style.display !== 'none');
  if (visibleCards.length === 0) return;
  
  const randomCard = visibleCards[Math.floor(Math.random() * visibleCards.length)];
  randomCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  
  // Flash animation
  randomCard.style.animation = 'none';
  setTimeout(() => {
    randomCard.style.animation = 'pulse 0.5s ease';
  }, 10);
});

// ===== FILTERS =====
const filters = $$('.filter');
filters.forEach(btn => btn.addEventListener('click', () => {
  filters.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
  btn.classList.add('is-active');
  btn.setAttribute('aria-selected', 'true');
  
  const filterValue = btn.dataset.filter;
  searchBox.value = ''; // Reset search
  
  allCards.forEach(card => {
    const tags = (card.dataset.tags || '').split(',').map(t => t.trim());
    const show = filterValue === 'all' || tags.includes(filterValue);
    card.style.display = show ? '' : 'none';
  });
}));

// ===== CUSTOM CURSOR =====
const cursor = $('.cursor-dot');
let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
let tx = cx, ty = cy;

const moveCursor = (e) => { tx = e.clientX; ty = e.clientY; };
window.addEventListener('mousemove', moveCursor, { passive: true });

function animateCursor() {
  cx += (tx - cx) * 0.15;
  cy += (ty - cy) * 0.15;
  cursor.style.transform = `translate(${cx - 4}px, ${cy - 4}px)`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Cursor hover states
const interactiveEls = 'a, button, .card, input';
document.addEventListener('mouseover', (e) => {
  if (e.target.matches(interactiveEls)) cursor.classList.add('cursor-hover');
});
document.addEventListener('mouseout', (e) => {
  if (e.target.matches(interactiveEls)) cursor.classList.remove('cursor-hover');
});
document.addEventListener('mousedown', () => cursor.classList.add('cursor-click'));
document.addEventListener('mouseup', () => cursor.classList.remove('cursor-click'));

// ===== PARALLAX HEADINGS =====
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!prefersReduced.matches) {
  const parallaxTargets = $$('.section-title');
  window.addEventListener('scroll', () => {
    parallaxTargets.forEach(t => {
      const rect = t.getBoundingClientRect();
      const offset = clamp((rect.top - window.innerHeight / 2) * 0.04, -15, 15);
      t.style.transform = `translateY(${offset}px)`;
    });
  }, { passive: true });
}

// ===== HERO BACKGROUND VISUAL (WebGL Shader) =====
(function() {
  const container = $('#bg-visual');
  if (!container || typeof THREE === 'undefined') return;
  
  // Check for reduced motion preference
  if (prefersReduced.matches) {
    container.style.display = 'none';
    return;
  }
  
  let camera, scene, renderer, clock;
  let uniforms;
  
  function init() {
    clock = new THREE.Clock();
    camera = new THREE.Camera();
    camera.position.z = 1;
    scene = new THREE.Scene();
    
    const geometry = new THREE.PlaneBufferGeometry(2, 2);
    
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const isDarkValue = currentTheme === 'dark' ? 1.0 : 0.0;
    console.log('Shader init - Theme:', currentTheme, 'isDark value:', isDarkValue);
    
    uniforms = {
      u_time: { type: "f", value: 1.0 },
      u_resolution: { type: "v2", value: new THREE.Vector2() },
      u_isDark: { type: "f", value: isDarkValue }
    };
    
    const vertexShader = document.getElementById("vertex").textContent;
    const fragmentShader = document.getElementById("fragment").textContent;
    
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    
    onWindowResize();
    window.addEventListener("resize", onWindowResize);
  }
  
  function onWindowResize() {
    const width = container.offsetWidth;
    const height = container.offsetHeight;
    renderer.setSize(width, height);
    uniforms.u_resolution.value.x = renderer.domElement.width;
    uniforms.u_resolution.value.y = renderer.domElement.height;
  }
  
  function render() {
    uniforms.u_time.value = clock.getElapsedTime();
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const isDarkValue = currentTheme === 'dark' ? 1.0 : 0.0;
    uniforms.u_isDark.value = isDarkValue;
    renderer.render(scene, camera);
  }
  
  function animate() {
    if (!prefersReduced.matches) {
      render();
      requestAnimationFrame(animate);
    }
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      init();
      animate();
    });
  } else {
    init();
    animate();
  }
})();

// ===== SKILLS CONSTELLATION =====
const skillData = {
  'Python': { x: 0.3, y: 0.3, connections: ['pandas', 'NumPy', 'PyTorch', 'TensorFlow'], proficiency: 5 },
  'pandas': { x: 0.25, y: 0.4, connections: ['NumPy'], proficiency: 5 },
  'NumPy': { x: 0.35, y: 0.45, connections: ['PyTorch'], proficiency: 5 },
  'PyTorch': { x: 0.4, y: 0.3, connections: ['TensorFlow'], proficiency: 4 },
  'TensorFlow': { x: 0.5, y: 0.25, connections: ['scikit-learn'], proficiency: 4 },
  'scikit-learn': { x: 0.55, y: 0.35, connections: ['Matplotlib'], proficiency: 5 },
  'Matplotlib': { x: 0.6, y: 0.45, connections: ['Seaborn'], proficiency: 4 },
  'Seaborn': { x: 0.65, y: 0.5, connections: [], proficiency: 4 },
  'JavaScript': { x: 0.7, y: 0.3, connections: ['React'], proficiency: 4 },
  'React': { x: 0.75, y: 0.4, connections: [], proficiency: 3 },
  'SQL': { x: 0.3, y: 0.6, connections: [], proficiency: 5 },
  'C++': { x: 0.45, y: 0.65, connections: [], proficiency: 3 },
  'Git': { x: 0.6, y: 0.65, connections: ['AWS'], proficiency: 5 },
  'AWS': { x: 0.7, y: 0.6, connections: ['Firebase'], proficiency: 4 },
  'Firebase': { x: 0.75, y: 0.7, connections: [], proficiency: 3 }
};

const skillCanvas = $('#skillCanvas');
if (skillCanvas) {
  const skillCtx = skillCanvas.getContext('2d');
  let canvasW, canvasH;
  let hoveredSkill = null;
  
  function resizeSkillCanvas() {
    const container = skillCanvas.parentElement;
    canvasW = skillCanvas.width = container.offsetWidth * devicePixelRatio;
    canvasH = skillCanvas.height = container.offsetHeight * devicePixelRatio;
    skillCtx.scale(devicePixelRatio, devicePixelRatio);
    drawConstellation();
  }
  
  function drawConstellation() {
    const w = skillCanvas.offsetWidth;
    const h = skillCanvas.offsetHeight;
    
    skillCtx.clearRect(0, 0, w, h);
    
    const theme = root.getAttribute('data-theme') || 'light';
    const lineColor = theme === 'dark' ? 'rgba(229, 229, 229, 0.15)' : 'rgba(26, 26, 26, 0.1)';
    const textColor = theme === 'dark' ? '#E5E5E5' : '#1A1A1A';
    const accentColor = '#4A5D4F';
    
    // Draw connections
    Object.entries(skillData).forEach(([skill, data]) => {
      data.connections.forEach(target => {
        if (!skillData[target]) return;
        const isHighlighted = hoveredSkill === skill || hoveredSkill === target;
        
        skillCtx.strokeStyle = isHighlighted ? accentColor : lineColor;
        skillCtx.lineWidth = isHighlighted ? 1.5 : 0.8;
        skillCtx.beginPath();
        skillCtx.moveTo(data.x * w, data.y * h);
        skillCtx.lineTo(skillData[target].x * w, skillData[target].y * h);
        skillCtx.stroke();
      });
    });
    
    // Draw nodes
    Object.entries(skillData).forEach(([skill, data]) => {
      const x = data.x * w;
      const y = data.y * h;
      const radius = 3 + data.proficiency * 1.5;
      const isHighlighted = hoveredSkill === skill ||
        (hoveredSkill && skillData[hoveredSkill]?.connections.includes(skill));
      
      skillCtx.beginPath();
      skillCtx.arc(x, y, radius, 0, Math.PI * 2);
      skillCtx.fillStyle = isHighlighted ? accentColor : lineColor;
      skillCtx.fill();
      
      // Draw label
      skillCtx.font = isHighlighted ? 'bold 13px JetBrains Mono' : '12px JetBrains Mono';
      skillCtx.fillStyle = isHighlighted ? accentColor : textColor;
      skillCtx.textAlign = 'center';
      skillCtx.fillText(skill, x, y - radius - 6);
    });
  }
  
  skillCanvas.addEventListener('mousemove', (e) => {
    const rect = skillCanvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width);
    const my = ((e.clientY - rect.top) / rect.height);
    
    let found = null;
    Object.entries(skillData).forEach(([skill, data]) => {
      const dx = mx - data.x;
      const dy = my - data.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 0.05) found = skill;
    });
    
    if (found !== hoveredSkill) {
      hoveredSkill = found;
      drawConstellation();
      skillCanvas.style.cursor = found ? 'pointer' : 'default';
    }
  });
  
  skillCanvas.addEventListener('mouseleave', () => {
    hoveredSkill = null;
    drawConstellation();
  });
  
  window.addEventListener('resize', resizeSkillCanvas);
  resizeSkillCanvas();
}

// ===== SKILL VIEW TOGGLE =====
$$('.skill-view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.skill-view-btn').forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    
    const view = btn.dataset.view;
    const constellation = $('.skill-constellation');
    const list = $('.skill-list');
    
    if (view === 'constellation') {
      constellation?.removeAttribute('hidden');
      list?.setAttribute('hidden', '');
    } else {
      constellation?.setAttribute('hidden', '');
      list?.removeAttribute('hidden');
    }
  });
});

// Set year in footer
$('#year').textContent = new Date().getFullYear();

// Pulse animation for cards
const style = document.createElement('style');
style.textContent = `
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); box-shadow: 0 0 20px var(--accent); }
}`;
document.head.appendChild(style);

// ===== ACCORDION SLIDER =====
class AccordionSlider {
  constructor() {
    this.slides = $$(".slide");
    this.prevBtn = $(".nav-prev");
    this.nextBtn = $(".nav-next");
    this.currentIndex = -1;
    this.init();
  }

  init() {
    if (!this.slides.length) return; // Exit if no slides found
    
    this.slides.forEach((slide, index) => {
      slide.addEventListener("click", () => this.setActiveSlide(index));
    });

    this.prevBtn?.addEventListener("click", () => this.previousSlide());
    this.nextBtn?.addEventListener("click", () => this.nextSlide());

    document.addEventListener("keydown", (e) => {
      // Only handle arrow keys when showroom section is in view
      if (e.key === "ArrowLeft" && this.isShowroomInView()) this.previousSlide();
      if (e.key === "ArrowRight" && this.isShowroomInView()) this.nextSlide();
    });
  }

  isShowroomInView() {
    const showroomSection = $('#showroom');
    if (!showroomSection) return false;
    
    const rect = showroomSection.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }

  setActiveSlide(index) {
    if (this.currentIndex === index) {
      this.slides.forEach((slide) => slide.classList.remove("active"));
      this.currentIndex = -1;
    } else {
      this.slides.forEach((slide) => slide.classList.remove("active"));
      this.slides[index].classList.add("active");
      this.currentIndex = index;
    }
  }

  nextSlide() {
    const nextIndex =
      this.currentIndex === -1 ? 0 : (this.currentIndex + 1) % this.slides.length;
    this.setActiveSlide(nextIndex);
  }

  previousSlide() {
    const prevIndex =
      this.currentIndex === -1
        ? this.slides.length - 1
        : (this.currentIndex - 1 + this.slides.length) % this.slides.length;
    this.setActiveSlide(prevIndex);
  }
}

// Initialize accordion slider when showroom section is available
if ($('#showroom')) {
  new AccordionSlider();
}

console.log('🎨 Enhanced portfolio loaded! Press 1-5 for keyboard shortcuts.');

