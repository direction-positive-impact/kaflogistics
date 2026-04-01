/* =============================================
   KAF LOGISTICS — main.js
   Slider · Scroll · Theme · Nav · Counters
   ============================================= */

/* ══════════════════════════════════════════════
   THEME
   ══════════════════════════════════════════════ */
let isDark = true;

function toggleTheme() {
  isDark = !isDark;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  document.getElementById('theme-btn').textContent = isDark ? '🌙' : '☀️';
  localStorage.setItem('kaf-theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
  if (localStorage.getItem('kaf-theme') === 'light') {
    isDark = false;
    document.documentElement.setAttribute('data-theme', 'light');
    const btn = document.getElementById('theme-btn');
    if (btn) btn.textContent = '☀️';
  }
}

/* ══════════════════════════════════════════════
   HERO SLIDESHOW
   8 slides Unsplash HD — mixte transport/agro/services
   ══════════════════════════════════════════════ */
const SLIDES = [
  { url: 'images/slide1.jpg', accent: '#D4A843', icon: '🚛', captionKey: 'slide1' },
  { url: 'images/slide2.jpg', accent: '#C8943A', icon: '🏗️', captionKey: 'slide2' },
  { url: 'images/gomme.jpeg', accent: '#B8854A', icon: '🌿', captionKey: 'slide3' },
  { url: 'images/arachide.jpeg', accent: '#C9903A', icon: '🥜', captionKey: 'slide4' },
  { url: 'images/sesame.jpeg', accent: '#D4A843', icon: '🌾', captionKey: 'slide5' },
  { url: 'images/slide3.jpg', accent: '#A87E2A', icon: '🌍', captionKey: 'slide6' },
  { url: 'images/slide4.jpg', accent: '#C08030', icon: '🧹', captionKey: 'slide7' },
  { url: 'images/slide5.jpg', accent: '#B89040', icon: '🌱', captionKey: 'slide8' }
];

let currentSlide = 0;
let slideEls = [], dotEls = [];
let slideTimer = null;
let sliding = false;

function buildSlideshow() {
  const wrap = document.querySelector('.hero-slideshow');
  const dotsWrap = document.querySelector('.slide-dots');
  if (!wrap) return;

  SLIDES.forEach((s, i) => {
    /* Slide div */
    const el = document.createElement('div');
    el.className = 'hero-slide' + (i === 0 ? ' active' : '');
    el.style.background = s.fallback;

    /* Fallback icon */
    const icon = document.createElement('div');
    icon.style.cssText = `position:absolute;right:8%;top:50%;transform:translateY(-50%);font-size:clamp(80px,16vw,180px);opacity:.05;pointer-events:none;user-select:none;filter:grayscale(1);`;
    icon.textContent = s.icon;
    el.appendChild(icon);

    /* Load real image */
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url(${s.url})`;
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
      icon.style.display = 'none';
    };
    img.src = s.url;

    wrap.appendChild(el);
    slideEls.push(el);

    /* Dot */
    if (dotsWrap) {
      const dot = document.createElement('button');
      dot.className = 'slide-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Slide ' + (i + 1));
      dot.onclick = () => goToSlide(i);
      dotsWrap.appendChild(dot);
      dotEls.push(dot);
    }
  });

  updateSlideCaption(0);
  startTimer();
}

function goToSlide(n) {
  if (sliding) return;
  sliding = true;

  slideEls[currentSlide].classList.remove('active');
  if (dotEls[currentSlide]) dotEls[currentSlide].classList.remove('active');

  currentSlide = ((n % SLIDES.length) + SLIDES.length) % SLIDES.length;

  slideEls[currentSlide].classList.add('active');
  if (dotEls[currentSlide]) dotEls[currentSlide].classList.add('active');

  updateSlideCaption(currentSlide);
  clearInterval(slideTimer);
  startTimer();
  setTimeout(() => { sliding = false; }, 1400);
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide()  { goToSlide(currentSlide - 1); }
function startTimer() { slideTimer = setInterval(nextSlide, 5500); }

function updateSlideCaption(idx) {
  const cap = document.querySelector('.slide-caption');
  if (!cap) return;
  cap.classList.remove('visible');
  setTimeout(() => {
    const k = SLIDES[idx].captionKey;
    const lbl = cap.querySelector('.slide-caption-label');
    const ttl = cap.querySelector('.slide-caption-title');
    if (lbl) lbl.textContent = t(k + '_label');
    if (ttl) ttl.textContent = t(k + '_title');
    cap.classList.add('visible');
  }, 280);
}

/* Pause on hover */
function initSliderHover() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  hero.addEventListener('mouseenter', () => clearInterval(slideTimer));
  hero.addEventListener('mouseleave', startTimer);
}

/* ══════════════════════════════════════════════
   KEYBOARD + TOUCH
   ══════════════════════════════════════════════ */
function initSliderControls() {
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
  });

  let tx = 0, ty = 0;
  const hero = document.getElementById('hero');
  if (!hero) return;
  hero.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchend', e => {
    const dx = tx - e.changedTouches[0].clientX;
    const dy = ty - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) dx > 0 ? nextSlide() : prevSlide();
  }, { passive: true });
}

/* ══════════════════════════════════════════════
   ACTIVITY TABS
   ══════════════════════════════════════════════ */
function initTabs() {
  const tabs   = document.querySelectorAll('.act-tab');
  const panels = document.querySelectorAll('.act-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = document.getElementById('panel-' + target);
      if (panel) panel.classList.add('active');
    });
  });
}

/* ══════════════════════════════════════════════
   SCROLL
   ══════════════════════════════════════════════ */
function onScroll() {
  /* Navbar */
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);

  /* Scroll-to-top */
  const top = document.getElementById('scroll-top');
  if (top) top.classList.toggle('visible', window.scrollY > 400);

  /* Reveals */
  triggerReveal();

  /* Active nav link */
  updateActiveNav();
}

function triggerReveal() {
  const vh = window.innerHeight * .88;
  document.querySelectorAll('.reveal, .stat-item, .why-card').forEach(el => {
    if (el.getBoundingClientRect().top < vh) el.classList.add('visible');
  });
}

function updateActiveNav() {
  const ids = ['hero','about','activities','rse','why','contact'];
  let current = 'hero';
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 110) current = id;
  });
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href') || '';
    a.classList.toggle('active', href === '#' + current);
  });
}

/* ══════════════════════════════════════════════
   STATS COUNTER
   ══════════════════════════════════════════════ */
function animateCounter(el, target) {
  const isText = isNaN(parseInt(target));
  if (isText) { el.textContent = target; return; }

  const n = parseInt(target);
  const suffix = el.dataset.suffix || '';
  let cur = 0; const steps = 70;
  const timer = setInterval(() => {
    cur += n / steps;
    if (cur >= n) { el.textContent = n + suffix; clearInterval(timer); }
    else el.textContent = Math.floor(cur) + suffix;
  }, 1400 / steps);
}

function initCounters() {
  const bar = document.querySelector('.stats-bar');
  if (!bar) return;
  const obs = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    document.querySelectorAll('.stat-num[data-count]').forEach(el => {
      animateCounter(el, el.getAttribute('data-count'));
    });
    obs.disconnect();
  }, { threshold: .3 });
  obs.observe(bar);
}

/* ══════════════════════════════════════════════
   MOBILE NAV
   ══════════════════════════════════════════════ */
function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
}
function closeMobileNav() {
  document.getElementById('mobile-menu').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}

/* ══════════════════════════════════════════════
   STAGGER DELAYS
   ══════════════════════════════════════════════ */
function initStagger() {
  document.querySelectorAll('.why-card').forEach((c, i) => {
    c.style.transitionDelay = (i * .07) + 's';
  });
  document.querySelectorAll('.stat-item').forEach((c, i) => {
    c.style.transitionDelay = (i * .12) + 's';
  });
  document.querySelectorAll('.rse-card').forEach((c, i) => {
    c.style.transitionDelay = (i * .09) + 's';
  });
}

/* ══════════════════════════════════════════════
   SMOOTH SCROLL NAV CLOSE
   ══════════════════════════════════════════════ */
function initNavLinks() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', closeMobileNav);
  });
}

/* ══════════════════════════════════════════════
   INJECT STYLES (dynamic, no extra file)
   ══════════════════════════════════════════════ */
function injectDynamicStyles() {
  const s = document.createElement('style');
  s.textContent = `
    /* Dot progress fill */
    .slide-dot.active { position: relative; overflow: hidden; }
    .slide-dot.active::after {
      content: '';
      position: absolute; top:0; left:0; bottom:0; width:0%;
      background: rgba(255,255,255,.4);
      animation: dotprog 5.5s linear forwards;
    }
    @keyframes dotprog { to { width:100%; } }

    /* RSE card stagger reveal */
    .rse-card { opacity:0; transform:translateY(32px); transition:opacity .65s ease, transform .65s ease, border-color .3s, box-shadow .3s; }
    .rse-card.visible { opacity:1; transform:none; }
  `;
  document.head.appendChild(s);
}

/* ══════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  loadLang();
  injectDynamicStyles();
  buildSlideshow();
  initSliderHover();
  initSliderControls();
  initTabs();
  initCounters();
  initStagger();
  initNavLinks();

  window.addEventListener('scroll', onScroll, { passive: true });
  setTimeout(triggerReveal, 250);
});
