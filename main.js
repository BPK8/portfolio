const themeToggle = document.getElementById("theme-toggle");
const menuIcon = document.getElementById("menu-icon");
const mobileMenu = document.getElementById("mobile-menu");
const progressBar = document.getElementById("progress-bar");
const typingElement = document.getElementById("typing");
const navLinks = document.querySelectorAll(".nav-link");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentLang = localStorage.getItem("portfolio-lang") === "en" ? "en" : "id";

let scrollFramePending = false;
let scrollableHeight = 0;

function updateProgressBar() {
  const scrollTop = window.scrollY;
  const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, scrollTop / scrollableHeight)) : 0;

  if (progressBar) {
    progressBar.style.transform = `scaleX(${progress})`;
  }
  header?.classList.toggle("scrolled", scrollTop > 20);
  scrollFramePending = false;
}

function scheduleScrollUpdate() {
  if (scrollFramePending) return;
  scrollFramePending = true;
  requestAnimationFrame(updateProgressBar);
}

function measureScrollHeight() {
  scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  scheduleScrollUpdate();
}

window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", measureScrollHeight, { passive: true });
window.addEventListener("load", measureScrollHeight);
if ("ResizeObserver" in window) {
  new ResizeObserver(measureScrollHeight).observe(document.body);
}
measureScrollHeight();

function setTheme(isLight) {
  document.body.classList.toggle("light-mode", isLight);

  const icon = themeToggle?.querySelector("i");
  if (icon) {
    icon.className = isLight ? "ri-moon-line" : "ri-sun-line";
  }

  localStorage.setItem("portfolio-theme", isLight ? "light" : "dark");
}

const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme === "dark") {
  setTheme(false);
} else {
  setTheme(true);
}

document.documentElement.classList.remove("light-mode-preload");
document.documentElement.classList.remove("theme-preload");
document.documentElement.style.removeProperty("background-color");

themeToggle?.addEventListener("click", () => {
  const currentlyLight = document.body.classList.contains("light-mode");
  setTheme(!currentlyLight);
});

const navBackdrop = document.getElementById('nav-backdrop');
const mobileBreakpoint = matchMedia('(max-width: 768px)');
function setNavigation(open, restoreFocus = false) {
  mobileMenu.classList.toggle('show', open);
  menuIcon.setAttribute('aria-expanded', String(open));
  const labels = currentLang === 'en'
    ? { open: 'Close menu', closed: 'Open menu', btnOpen: 'Close', btnClosed: 'Menu' }
    : { open: 'Tutup menu', closed: 'Buka menu', btnOpen: 'Tutup', btnClosed: 'Menu' };
  menuIcon.setAttribute('aria-label', open ? labels.open : labels.closed);
  menuIcon.querySelector('.menu-label').textContent = open ? labels.btnOpen : labels.btnClosed;
  document.body.classList.toggle('navigation-open', open);
  navBackdrop.hidden = !open;
  if (restoreFocus) menuIcon.focus();
}
menuIcon.addEventListener('click', () => setNavigation(menuIcon.getAttribute('aria-expanded') !== 'true'));
navBackdrop.addEventListener('click', () => setNavigation(false, true));
function updateNavigationIndicator() {
  const active = mobileMenu.querySelector('.nav-link.active');
  navLinks.forEach(link => {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  if (!active || mobileBreakpoint.matches) return;
  mobileMenu.style.setProperty('--nav-active-x', `${active.offsetLeft}px`);
  mobileMenu.style.setProperty('--nav-active-width', `${active.offsetWidth}px`);
  mobileMenu.classList.add('nav-indicator-ready');
}
navLinks.forEach(link => link.addEventListener('click', () => {
  navLinks.forEach(item => item.classList.toggle('active', item === link));
  setNavigation(false);
  updateNavigationIndicator();
  if (!mobileBreakpoint.matches && !reducedMotion.matches && link.animate) {
    link.getAnimations().forEach(animation => animation.cancel());
    link.animate([
      { boxShadow: '0 0 0 0px var(--accent)' },
      { boxShadow: '0 0 0 7px transparent' }
    ], { duration: 450, easing: 'ease-out' });
  }
}));
navLinks.forEach(link => link.addEventListener('pointermove', event => {
  if (mobileBreakpoint.matches || reducedMotion.matches || event.pointerType !== 'mouse') return;
  const rect = link.getBoundingClientRect();
  link.style.setProperty('--nav-light-x', `${event.clientX - rect.left}px`);
  link.style.setProperty('--nav-light-y', `${event.clientY - rect.top}px`);
}, { passive: true }));
window.addEventListener('resize', updateNavigationIndicator, { passive: true });
document.fonts?.ready.then(updateNavigationIndicator);
requestAnimationFrame(updateNavigationIndicator);
window.addEventListener('keydown', event => {
  if (menuIcon.getAttribute('aria-expanded') !== 'true') return;
  if (event.key === 'Escape') { setNavigation(false, true); return; }
  if (event.key === 'Tab') {
    const focusable = [themeToggle, menuIcon, ...navLinks];
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
mobileBreakpoint.addEventListener('change', () => setNavigation(false));

const header = document.getElementById("site-header");

const skillCards = document.querySelectorAll(".skill-card");
const projectSpotlight = document.querySelector(".project-spotlight");
const projectTiles = document.querySelectorAll(".project-tile");

const previewImages = document.querySelectorAll(".preview-image");
const lightbox = document.getElementById("image-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.getElementById("lightbox-close");

function openLightbox(src, alt) {
  if (!lightbox || !lightboxImage) return;

  lightboxImage.src = src;
  lightboxImage.alt = alt || "Project preview";
  lightbox.classList.add("show");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
}

function closeLightbox() {
  if (!lightbox || !lightboxImage) return;

  lightbox.classList.remove("show");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");

  setTimeout(() => {
    lightboxImage.src = "";
  }, 250);
}

previewImages.forEach((image) => {
  image.addEventListener("click", () => {
    openLightbox(image.src, image.alt);
  });
});

lightboxClose?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) {
    closeLightbox();
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightbox?.classList.contains("show")) {
    closeLightbox();
  }
});

const philosophyCard = document.querySelector(".philosophy-card");
const contactInfoCard = document.querySelector(".contact-info-card");
const contactFormCard = document.querySelector(".contact-form-card");

const revealElements = [...skillCards, projectSpotlight, ...projectTiles,
  philosophyCard, contactInfoCard, contactFormCard].filter(Boolean);
skillCards.forEach((card) => card.classList.add("reveal"));

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("show");
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("show"));
}


// Skills workbench: native buttons keep every tool keyboard accessible.
(() => {
  const section = document.querySelector('.craft-section');
  if (!section) return;
  const tools = [...section.querySelectorAll('[data-craft]')];
  const canvas = section.querySelector('.craft-canvas');
  const hoverPointer = matchMedia('(hover: hover) and (pointer: fine)');
  let previewFrame = 0, previewPoint = null;
  function resetPreview() {
    previewPoint = null;
    canvas.classList.remove('craft-hover');
    canvas.style.setProperty('--craft-move-x', '0px');
    canvas.style.setProperty('--craft-move-y', '0px');
    canvas.style.setProperty('--craft-tilt-x', '0deg');
    canvas.style.setProperty('--craft-tilt-y', '0deg');
  }
  canvas.addEventListener('pointermove', event => {
    if (reducedMotion.matches || !hoverPointer.matches) return;
    previewPoint = { x: event.clientX, y: event.clientY };
    if (previewFrame) return;
    previewFrame = requestAnimationFrame(() => {
      previewFrame = 0;
      if (!previewPoint || reducedMotion.matches || !hoverPointer.matches) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(-.5, Math.min(.5, (previewPoint.x - rect.left) / rect.width - .5));
      const y = Math.max(-.5, Math.min(.5, (previewPoint.y - rect.top) / rect.height - .5));
      canvas.classList.add('craft-hover');
      canvas.style.setProperty('--craft-move-x', `${x * 12}px`);
      canvas.style.setProperty('--craft-move-y', `${y * 10}px`);
      canvas.style.setProperty('--craft-tilt-x', `${-y * 10}deg`);
      canvas.style.setProperty('--craft-tilt-y', `${x * 12}deg`);
      canvas.style.setProperty('--craft-light-x', `${(x + .5) * 100}%`);
      canvas.style.setProperty('--craft-light-y', `${(y + .5) * 100}%`);
    });
  }, { passive: true });
  canvas.addEventListener('pointerleave', resetPreview);
  hoverPointer.addEventListener('change', resetPreview);
  reducedMotion.addEventListener('change', resetPreview);
  window.addEventListener('blur', resetPreview);
  const contentByLang = {
    id: {
      html: ['01 / Fondasi antarmuka', 'HTML & CSS', 'Menyusun halaman dengan struktur yang jelas, layout fleksibel, dan tampilan yang pas di setiap ukuran layar.', 'interface.html', '<div class="possibilities">', ['Semantic HTML', 'Responsive layout', 'CSS animation']],
      javascript: ['02 / Interaksi & motion', 'JavaScript', 'Menghidupkan antarmuka lewat interaksi, animasi, dan pengelolaan DOM yang membuat setiap aksi terasa natural.', 'interaction.js', 'addEventListener("possibility")', ['DOM interaction', 'Animation', 'Dynamic UI']],
      react: ['03 / Komponen & antarmuka', 'React', 'Merangkai komponen reusable menjadi antarmuka yang konsisten, terstruktur, dan mudah dikembangkan.', 'Interface.jsx', '<Ideas become="components" />', ['Reusable components', 'State management', 'UI development']],
      design: ['04 / Visual & pengalaman', 'UI/UX Design', 'Membentuk alur dan hierarki visual yang jelas. Setiap detail dirancang agar pengguna tahu ke mana harus melangkah.', 'experience.design', 'clarity + character + purpose', ['Visual hierarchy', 'User flow', 'Design system']],
      wordpress: ['05 / Website & konten', 'WordPress', 'Membangun website yang responsif dengan konten yang mudah dikelola, dari company profile sampai kebutuhan bisnis.', 'website.wordpress', 'publish. manage. grow.', ['CMS setup', 'Theme customization', 'Business website']],
      figma: ['06 / Eksplorasi & prototipe', 'Figma', 'Menguji ide lewat layout, komponen, dan prototipe interaktif sebelum menerjemahkannya menjadi website.', 'prototype.fig', 'idea → frame → prototype', ['Wireframing', 'Interactive prototype', 'UI components']]
    },
    en: {
      html: ['01 / Interface foundation', 'HTML & CSS', 'Structuring pages with clean markup, flexible layouts, and responsive styling that adapts across every screen size.', 'interface.html', '<div class="possibilities">', ['Semantic HTML', 'Responsive layout', 'CSS animation']],
      javascript: ['02 / Interaction & motion', 'JavaScript', 'Bringing interfaces to life through interactions, motion, and DOM control that make every action feel natural.', 'interaction.js', 'addEventListener("possibility")', ['DOM interaction', 'Animation', 'Dynamic UI']],
      react: ['03 / Components & interface', 'React', 'Composing reusable components into consistent, well-structured interfaces that scale cleanly.', 'Interface.jsx', '<Ideas become="components" />', ['Reusable components', 'State management', 'UI development']],
      design: ['04 / Visuals & experience', 'UI/UX Design', 'Shaping clear user flows and visual hierarchy. Every detail is crafted so users always know where to go next.', 'experience.design', 'clarity + character + purpose', ['Visual hierarchy', 'User flow', 'Design system']],
      wordpress: ['05 / Websites & content', 'WordPress', 'Building responsive websites with easy-to-manage content, from company profiles to business needs.', 'website.wordpress', 'publish. manage. grow.', ['CMS setup', 'Theme customization', 'Business website']],
      figma: ['06 / Exploration & prototype', 'Figma', 'Testing ideas through layouts, components, and interactive prototypes before translating them into code.', 'prototype.fig', 'idea → frame → prototype', ['Wireframing', 'Interactive prototype', 'UI components']]
    }
  };
  const studyByLang = {
    id: {
      html: ['gambar/nike/nike1.webp', 'NIKE — WEB CONCEPT', 'Layout yang punya arah.', '</>', 'Struktur → tampilan'],
      javascript: ['gambar/casio/casio1.webp', 'CASIO — PRODUCT INTERFACE', 'Interaksi terasa natural.', '{ }', 'Aksi → respons'],
      react: ['gambar/salvora/salvora1.webp', 'SALVORA CLOUD — WEBSITE', 'Komponen saling terhubung.', '⚛', 'Bagian → kesatuan'],
      design: ['gambar/compas/compas1.webp', 'COMPASS — WEB CONCEPT', 'Visual dengan karakter.', 'Aa', 'Visual → pengalaman'],
      wordpress: ['gambar/pmp/pmp1.webp', 'PRATAMA MAKMUR PERSADA', 'Konten yang mudah dikelola.', 'W', 'Konten → website'],
      figma: ['gambar/hotel/hotel1.webp', 'HOTEL — WEBSITE CONCEPT', 'Eksplorasi sebelum eksekusi.', '⌘', 'Ide → prototipe']
    },
    en: {
      html: ['gambar/nike/nike1.webp', 'NIKE — WEB CONCEPT', 'Layout with clear direction.', '</>', 'Structure → interface'],
      javascript: ['gambar/casio/casio1.webp', 'CASIO — PRODUCT INTERFACE', 'Interactions feel natural.', '{ }', 'Action → response'],
      react: ['gambar/salvora/salvora1.webp', 'SALVORA CLOUD — WEBSITE', 'Connected components.', '⚛', 'Parts → whole'],
      design: ['gambar/compas/compas1.webp', 'COMPASS — WEB CONCEPT', 'Visuals with character.', 'Aa', 'Visuals → experience'],
      wordpress: ['gambar/pmp/pmp1.webp', 'PRATAMA MAKMUR PERSADA', 'Easy-to-manage content.', 'W', 'Content → website'],
      figma: ['gambar/hotel/hotel1.webp', 'HOTEL — WEBSITE CONCEPT', 'Explore before execution.', '⌘', 'Idea → prototype']
    }
  };
  function renderCraft(button, animateCopy = true) {
    const key = button.dataset.craft;
    const item = (contentByLang[currentLang] || contentByLang.id)[key];
    const study = (studyByLang[currentLang] || studyByLang.id)[key];
    tools.forEach(tool => { const active = tool === button; tool.classList.toggle('is-selected', active); tool.setAttribute('aria-pressed', String(active)); });
    ['craft-label', 'craft-preview-title', 'craft-description', 'craft-file', 'craft-code'].forEach((id, index) => { document.getElementById(id).textContent = item[index]; });
    const chips = document.getElementById('craft-chips');
    chips.replaceChildren(...item[5].map(text => { const chip = document.createElement('span'); chip.textContent = text; return chip; }));
    section.querySelector('.craft-canvas').dataset.craftVisual = key;
    const image = document.getElementById('craft-study-image');
    image.src = study[0];
    ['craft-study-label', 'craft-note', 'craft-detail-symbol', 'craft-detail-label'].forEach((id, index) => { document.getElementById(id).textContent = study[index + 1]; });
    document.getElementById('craft-canvas-index').textContent = `${String(tools.indexOf(button) + 1).padStart(2, '0')} — 06`;
    if (animateCopy) {
      const copy = section.querySelector('.craft-preview-copy');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && copy.animate) {
        copy.getAnimations().forEach(animation => animation.cancel());
        copy.animate([{ opacity: .25, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 300, easing: 'ease-out' });
      }
    }
  }
  window.addEventListener('portfolio:langchange', () => {
    const selected = tools.find(tool => tool.classList.contains('is-selected')) || tools[0];
    if (selected) renderCraft(selected, false);
  });
  tools.forEach(button => button.addEventListener('click', event => {
    if (!reducedMotion.matches && button.animate) {
      button.querySelectorAll('.craft-click-wave').forEach(wave => wave.remove());
      const rect = button.getBoundingClientRect();
      const wave = document.createElement('span');
      wave.className = 'craft-click-wave';
      wave.setAttribute('aria-hidden', 'true');
      const size = Math.hypot(rect.width, rect.height) * 2;
      wave.style.width = wave.style.height = `${size}px`;
      wave.style.left = `${event.detail ? event.clientX - rect.left : rect.width / 2}px`;
      wave.style.top = `${event.detail ? event.clientY - rect.top : rect.height / 2}px`;
      button.append(wave);
      const pulse = wave.animate([
        { transform: 'translate(-50%, -50%) scale(0)', opacity: .22 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }
      ], { duration: 600, easing: 'cubic-bezier(.2,.65,.3,1)' });
      pulse.finished.then(() => wave.remove(), () => wave.remove());
      const icon = button.querySelector('i');
      icon.getAnimations().forEach(animation => animation.cancel());
      icon.animate([
        { transform: 'scale(1) rotate(0deg)' },
        { transform: 'scale(1.2) rotate(-10deg)', offset: .45 },
        { transform: 'scale(1) rotate(0deg)' }
      ], { duration: 420, easing: 'ease-out' });
    }
    renderCraft(button, true);
  }));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !motion.matches) {
    section.classList.add('craft-motion');
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { section.classList.add('craft-visible'); observer.disconnect(); } }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    observer.observe(section);
    motion.addEventListener('change', () => { if (motion.matches) section.classList.add('craft-visible'); });
  }
})();


// Portfolio filtering and native modal gallery.
let currentImages = [], currentIndex = 0, galleryRequest = 0, galleryName = '';
const projectDialog = document.getElementById('project-slider');
function openProjectSlider(images, title = (currentLang === 'en' ? 'Project details' : 'Detail proyek')) {
  if (!images.length) return;
  currentImages = images; currentIndex = 0; galleryName = title;
  document.getElementById('gallery-title').textContent = title;
  projectDialog.showModal(); document.body.classList.add('folio-modal-open'); showSlide();
}
function showSlide() {
  const request = ++galleryRequest, image = document.getElementById('slider-img'), error = document.getElementById('gallery-error');
  image.hidden = true; error.hidden = true;
  document.getElementById('gallery-counter').textContent = `${currentIndex + 1} / ${currentImages.length}`;
  image.alt = `${galleryName}, ${currentLang === 'en' ? 'view' : 'tampilan'} ${currentIndex + 1}`;
  const preload = new Image();
  preload.onload = () => { if (request !== galleryRequest) return; image.src = preload.src; image.hidden = false; };
  preload.onerror = () => { if (request === galleryRequest) error.hidden = false; };
  preload.src = currentImages[currentIndex];
}
function changeSlide(step) { if (!currentImages.length) return; currentIndex = (currentIndex + step + currentImages.length) % currentImages.length; showSlide(); }
function closeProjectSlider() { projectDialog.close(); }
(() => {
  const section = document.querySelector('.folio-section'); if (!section) return;
  const cards = [...section.querySelectorAll('.folio-card')], filters = [...section.querySelectorAll('[data-folio-filter]')], grid = section.querySelector('.folio-grid');
  if (cards[0]) cards[0].classList.add('folio-featured');
  filters.forEach(button => {
    const filter = button.dataset.folioFilter;
    const count = filter === 'all' ? cards.length : cards.filter(card => card.dataset.category === filter).length;
    button.querySelector('.folio-filter-count').textContent = count;
  });
  function updateFolioResults(count) {
    document.getElementById('folio-results').textContent = currentLang === 'en'
      ? `${count} projects to explore`
      : `${count} proyek untuk dijelajahi`;
  }
  updateFolioResults(cards.length);
  const viewButtons = [...section.querySelectorAll('[data-folio-view]')];
  viewButtons.forEach(button => button.addEventListener('click', () => {
    const list = button.dataset.folioView === 'list';
    grid.classList.toggle('is-list', list);
    viewButtons.forEach(item => { const active = item === button; item.classList.toggle('is-active', active); item.setAttribute('aria-pressed', String(active)); });
  }));
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.folioFilter;
    filters.forEach(item => { const selected = item === button; item.classList.toggle('is-active', selected); item.setAttribute('aria-pressed', String(selected)); });
    let total = 0;
    cards.forEach(card => { card.hidden = filter !== 'all' && card.dataset.category !== filter; card.classList.remove('folio-featured'); if (!card.hidden) { total++; card.classList.add('is-visible'); if (total === 1) card.classList.add('folio-featured'); } });
    document.getElementById('folio-category-title').textContent = button.querySelector('strong').textContent;
    grid.classList.toggle('is-filtered', filter !== 'all');
    updateFolioResults(total);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && grid.animate) {
      grid.getAnimations().forEach(animation => animation.cancel());
      grid.animate([{ opacity: .35, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    }
  }));
  window.addEventListener('portfolio:langchange', () => {
    const activeFilter = filters.find(item => item.classList.contains('is-active')) || filters[0];
    if (activeFilter) {
      document.getElementById('folio-category-title').textContent = activeFilter.querySelector('strong').textContent;
    }
    updateFolioResults(cards.filter(card => !card.hidden).length);
  });
  section.querySelectorAll('[data-gallery]').forEach(button => button.addEventListener('click', event => {
    if (event.target.closest('.folio-visit')) return;
    const liveLink = document.getElementById('gallery-live-link');
    liveLink.hidden = !button.dataset.liveUrl;
    if (button.dataset.liveUrl) liveLink.href = button.dataset.liveUrl;
    openProjectSlider(JSON.parse(button.dataset.gallery), button.dataset.title);
  }));
  section.querySelectorAll('.folio-open[role="button"]').forEach(card => card.addEventListener('keydown', event => {
    if (event.target.closest('.folio-visit')) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); card.click(); }
  }));
  document.getElementById('gallery-close').addEventListener('click', closeProjectSlider);
  document.getElementById('gallery-prev').addEventListener('click', () => changeSlide(-1));
  document.getElementById('gallery-next').addEventListener('click', () => changeSlide(1));
  projectDialog.addEventListener('close', () => { document.body.classList.remove('folio-modal-open'); galleryRequest++; });
  projectDialog.addEventListener('click', event => { const r = projectDialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeProjectSlider(); });
  projectDialog.addEventListener('keydown', event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); changeSlide(event.key === 'ArrowLeft' ? -1 : 1); } });
  let touchX = 0, touchY = 0;
  projectDialog.addEventListener('touchstart', event => { touchX = event.changedTouches[0].clientX; touchY = event.changedTouches[0].clientY; }, { passive: true });
  projectDialog.addEventListener('touchend', event => { const dx = event.changedTouches[0].clientX - touchX, dy = event.changedTouches[0].clientY - touchY; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) changeSlide(dx > 0 ? -1 : 1); }, { passive: true });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !motion.matches) {
    section.classList.add('folio-motion');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { rootMargin: '0px 0px -30px 0px' });
    cards.forEach(card => observer.observe(card));
    motion.addEventListener('change', () => { if (motion.matches) section.classList.remove('folio-motion'); });
  }
})();

// Hero motion: optional, pointer-aware, and paused outside the viewport.
(() => {
  const hero = document.querySelector('.intro-section');
  if (!hero) return;
  const art = hero.querySelector('.intro-art'), toggle = document.getElementById('intro-motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)'), pointer = matchMedia('(hover: hover) and (pointer: fine)');
  let paused = false, pending = 0, point = null;
  function reset() {
    point = null;
    art.classList.remove('intro-hover');
    ['--intro-x', '--intro-y'].forEach(name => art.style.setProperty(name, '0px'));
    ['--intro-tilt-x', '--intro-tilt-y'].forEach(name => art.style.setProperty(name, '0deg'));
    ['--intro-layer-x', '--intro-layer-y'].forEach(name => art.style.setProperty(name, '0px'));
  }
  function sync() { const stop = paused || motion.matches; hero.classList.toggle('intro-paused', stop); toggle.setAttribute('aria-pressed',String(stop)); toggle.textContent = currentLang === 'en' ? (stop ? 'Resume motion' : 'Pause motion') : (stop ? 'Aktifkan animasi' : 'Jeda animasi'); toggle.setAttribute('aria-label', currentLang === 'en' ? (stop ? 'Resume hero motion' : 'Pause hero motion') : (toggle.textContent + ' hero')); if (stop) reset(); }
  toggle.addEventListener('click', () => { paused = !hero.classList.contains('intro-paused'); sync(); });
  window.addEventListener('portfolio:langchange', sync);
  motion.addEventListener('change', sync); sync();
  art.addEventListener('pointermove', event => {
    if (paused || motion.matches || !pointer.matches) return;
    point = { x:event.clientX, y:event.clientY };
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      if (!point || paused || motion.matches || !pointer.matches) return;
      const rect = art.getBoundingClientRect();
      const x = Math.max(-.5, Math.min(.5, (point.x - rect.left) / rect.width - .5));
      const y = Math.max(-.5, Math.min(.5, (point.y - rect.top) / rect.height - .5));
      art.classList.add('intro-hover');
      art.style.setProperty('--intro-x', `${x * 18}px`);
      art.style.setProperty('--intro-y', `${y * 14}px`);
      art.style.setProperty('--intro-tilt-x', `${-y * 16}deg`);
      art.style.setProperty('--intro-tilt-y', `${x * 20}deg`);
      art.style.setProperty('--intro-light-x', `${(x + .5) * 100}%`);
      art.style.setProperty('--intro-light-y', `${(y + .5) * 100}%`);
      art.style.setProperty('--intro-layer-x', `${x * 28}px`);
      art.style.setProperty('--intro-layer-y', `${y * 22}px`);
    });
  }, { passive:true });
  art.addEventListener('pointerleave', () => { point=null; reset(); });
  pointer.addEventListener('change', reset);
  window.addEventListener('blur', reset);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => hero.classList.toggle('intro-offscreen', !entries[0].isIntersecting)).observe(hero);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hero.classList.add('intro-offscreen'); reset(); } else hero.classList.toggle('intro-offscreen',hero.getBoundingClientRect().bottom < 0); });
})();

// Language switcher (ID / EN): translates visible text only.
(() => {
  const langButtons = [...document.querySelectorAll('.lang-btn[data-lang]')];
  if (!langButtons.length) return;

  function setTextNode(el, text, position = 'last') {
    if (!el) return;
    const textNodes = [...el.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0);
    const target = position === 'first' ? textNodes[0] : textNodes[textNodes.length - 1];
    if (target) target.textContent = text;
    else el.append(document.createTextNode(text));
  }

  const translations = {
    id: {
      html: [
        ['.intro-greeting', 'Halo, saya <strong>Biliy.</strong>'],
        ['#craft-title', 'Keahlian teknis.<br><em>Pendekatan desain.</em>'],
        ['#folio-title', 'Proyek & eksplorasi.<br><em>Bukti dari proses belajar.</em>'],
        ['#approach-title', 'Tampilan yang jelas.<br>Kode yang terarah.<br><em>Detail yang berarti.</em>'],
        ['#career-contact-title', 'Mari terhubung.<br><em>Mulai percakapan.</em>']
      ],
      text: [
        ['a[href="#hero"].nav-link', 'Beranda'],
        ['a[href="#skills"].nav-link', 'Keahlian'],
        ['a[href="#portfolio"].nav-link', 'Proyek'],
        ['a[href="#contact"].nav-link', 'Kontak'],
        ['.intro-copy-bottom > p', 'Saya Bili Pendi Kerismawan, dikenal sebagai Biliy. Portfolio ini merangkum karya dan keahlian saya dalam pengembangan web serta desain antarmuka.'],
        ['.intro-art-note', 'Belajar, membangun, dan terus berkembang.'],
        ['.intro-bottom > span', 'PROFIL / KEAHLIAN / PROYEK'],
        ['.craft-heading > p', 'Keahlian yang saya gunakan dalam proyek pengembangan web dan desain antarmuka, dari menyusun layout hingga membangun interaksi dan prototipe.'],
        ['.craft-canvas-label', 'EKSPLORASI DALAM PROYEK'],
        ['.craft-swatch-card > small', 'Berani. Tetap seimbang.'],
        ['.craft-list-heading > span:first-child', 'PILIH UNTUK JELAJAHI'],
        ['.craft-tool[data-craft="html"] .craft-tool-text small', 'Fondasi & layout responsif'],
        ['.craft-tool[data-craft="javascript"] .craft-tool-text small', 'Interaksi & motion'],
        ['.craft-tool[data-craft="react"] .craft-tool-text small', 'Komponen & antarmuka'],
        ['.craft-tool[data-craft="design"] .craft-tool-text small', 'Visual & pengalaman pengguna'],
        ['.craft-tool[data-craft="wordpress"] .craft-tool-text small', 'Website & pengelolaan konten'],
        ['.craft-tool[data-craft="figma"] .craft-tool-text small', 'Eksplorasi & prototipe'],
        ['.craft-project-link > span:first-child', 'Lihat bagaimana saya menggunakannya'],
        ['.craft-bottom > span:first-child', 'Detail kecil membentuk pengalaman yang utuh.'],
        ['.craft-bottom > span:last-child', 'DARI SKETSA SAMPAI LAYAR'],
        ['.folio-intro > p', 'Kumpulan proyek web, konsep antarmuka, dan website perusahaan yang menunjukkan penerapan keahlian saya. Proyek konsep ditandai sebagai eksplorasi desain.'],
        ['.folio-category-heading > span:first-child', 'JELAJAHI BERDASARKAN'],
        ['.folio-category-heading > span:last-child', '04 kategori'],
        ['[data-folio-filter="all"] .folio-filter-copy strong', 'Semua karya'],
        ['[data-folio-filter="all"] .folio-filter-copy small', 'Seluruh eksplorasi'],
        ['[data-folio-filter="concept"] .folio-filter-copy strong', 'Web concept'],
        ['[data-folio-filter="concept"] .folio-filter-copy small', 'Visual & antarmuka'],
        ['[data-folio-filter="platform"] .folio-filter-copy strong', 'Platform'],
        ['[data-folio-filter="platform"] .folio-filter-copy small', 'Produk & komunitas'],
        ['[data-folio-filter="wordpress"] .folio-filter-copy strong', 'WordPress'],
        ['[data-folio-filter="wordpress"] .folio-filter-copy small', 'Website perusahaan'],
        ['.folio-end > span', 'Ingin mengenal kemampuan dan karya saya lebih lanjut?'],
        ['#gallery-error', 'Gambar belum bisa dimuat. Coba tampilan berikutnya.'],
        ['.approach-copy > p', 'Saya melihat desain dan pengembangan sebagai satu proses. Memahami kebutuhan, menyusun antarmuka, lalu menguji bagaimana semuanya bekerja bersama.'],
        ['.approach-process-heading > span', 'DARI KEBUTUHAN KE PENGALAMAN'],
        ['.career-contact-kicker', 'Kontak / Peluang profesional'],
        ['.career-contact-copy > p', 'Untuk peluang kerja atau pertanyaan tentang karya saya, silakan hubungi melalui email atau LinkedIn.'],
        ['.footer-text', 'Portfolio Bili Pendi Kerismawan — karya dan keahlian dalam Web Development & UI/UX Design.']
      ],
      nodes: [
        ['.intro-top > span:first-child', ' Terbuka untuk peluang kerja', 'last'],
        ['.intro-primary', 'Lihat gambar saya ', 'first'],
        ['.intro-secondary', 'Hubungi saya ', 'first'],
        ['.intro-bottom > a', 'Kenali keahlian saya', 'last'],
        ['.craft-kicker', ' Keahlian & cara kerja', 'last'],
        ['.folio-end > a', 'Diskusikan peluang kerja ', 'first'],
        ['#gallery-live-link', 'Buka website penuh ', 'first'],
        ['.approach-kicker', ' Pendekatan saya', 'last'],
        ['.approach-link', 'Diskusikan peluang kerja ', 'first'],
        ['.approach-note', ' Terus belajar dari proses dan masukan.', 'last']
      ],
      steps: [
        ['Pahami dulu.', 'Kenali tujuan, konteks, dan kebutuhan pengguna sebelum menentukan arah.'],
        ['Rancang dengan tujuan.', 'Susun hierarki dan interaksi yang membuat antarmuka mudah dipahami.'],
        ['Bangun, uji, perbaiki.', 'Terjemahkan desain menjadi kode, periksa hasilnya, dan rapikan detailnya.']
      ],
      aria: [
        ['.navbar', 'Navigasi utama'],
        ['.brand', 'Beranda Biliy'],
        ['.footer-logo', 'Beranda Biliy'],
        ['.lang-switch', 'Pilih bahasa'],
        ['#theme-toggle', 'Ganti tema'],
        ['#nav-backdrop', 'Tutup navigasi'],
        ['.craft-tools', 'Pilih keahlian untuk melihat detail'],
        ['.folio-filters', 'Filter proyek'],
        ['.folio-view-switch', 'Tampilan proyek'],
        ['[data-folio-view="grid"]', 'Tampilan galeri'],
        ['[data-folio-view="list"]', 'Tampilan daftar'],
        ['#gallery-close', 'Tutup galeri'],
        ['#gallery-prev', 'Gambar sebelumnya'],
        ['#gallery-next', 'Gambar berikutnya']
      ]
    },
    en: {
      html: [
        ['.intro-greeting', 'Hi, I\'m <strong>Biliy.</strong>'],
        ['#craft-title', 'Technical skills.<br><em>Design approach.</em>'],
        ['#folio-title', 'Projects & explorations.<br><em>Proof of the learning process.</em>'],
        ['#approach-title', 'Clear visuals.<br>Purposeful code.<br><em>Meaningful details.</em>'],
        ['#career-contact-title', 'Let\'s connect.<br><em>Start a conversation.</em>']
      ],
      text: [
        ['a[href="#hero"].nav-link', 'Home'],
        ['a[href="#skills"].nav-link', 'Skills'],
        ['a[href="#portfolio"].nav-link', 'Projects'],
        ['a[href="#contact"].nav-link', 'Contact'],
        ['.intro-copy-bottom > p', 'I\'m Bili Pendi Kerismawan, known as Biliy. This portfolio brings together my work and skills in web development and interface design.'],
        ['.intro-art-note', 'Learning, building, and continuously growing.'],
        ['.intro-bottom > span', 'PROFILE / SKILLS / PROJECTS'],
        ['.craft-heading > p', 'The skills I use across web development and interface design projects, from structuring layouts to building interactions and prototypes.'],
        ['.craft-canvas-label', 'EXPLORATION IN PROJECTS'],
        ['.craft-swatch-card > small', 'Bold. Yet balanced.'],
        ['.craft-list-heading > span:first-child', 'SELECT TO EXPLORE'],
        ['.craft-tool[data-craft="html"] .craft-tool-text small', 'Foundation & responsive layout'],
        ['.craft-tool[data-craft="javascript"] .craft-tool-text small', 'Interaction & motion'],
        ['.craft-tool[data-craft="react"] .craft-tool-text small', 'Components & interfaces'],
        ['.craft-tool[data-craft="design"] .craft-tool-text small', 'Visuals & user experience'],
        ['.craft-tool[data-craft="wordpress"] .craft-tool-text small', 'Websites & content management'],
        ['.craft-tool[data-craft="figma"] .craft-tool-text small', 'Exploration & prototyping'],
        ['.craft-project-link > span:first-child', 'See how I apply them'],
        ['.craft-bottom > span:first-child', 'Small details shape a cohesive experience.'],
        ['.craft-bottom > span:last-child', 'FROM SKETCH TO SCREEN'],
        ['.folio-intro > p', 'A collection of web projects, interface concepts, and corporate websites showcasing how I apply my skills. Concept projects are marked as design explorations.'],
        ['.folio-category-heading > span:first-child', 'EXPLORE BY'],
        ['.folio-category-heading > span:last-child', '04 categories'],
        ['[data-folio-filter="all"] .folio-filter-copy strong', 'All works'],
        ['[data-folio-filter="all"] .folio-filter-copy small', 'Every exploration'],
        ['[data-folio-filter="concept"] .folio-filter-copy strong', 'Web concept'],
        ['[data-folio-filter="concept"] .folio-filter-copy small', 'Visuals & interface'],
        ['[data-folio-filter="platform"] .folio-filter-copy strong', 'Platform'],
        ['[data-folio-filter="platform"] .folio-filter-copy small', 'Products & community'],
        ['[data-folio-filter="wordpress"] .folio-filter-copy strong', 'WordPress'],
        ['[data-folio-filter="wordpress"] .folio-filter-copy small', 'Company websites'],
        ['.folio-end > span', 'Want to learn more about my skills and work?'],
        ['#gallery-error', 'Image could not be loaded. Try the next view.'],
        ['.approach-copy > p', 'I see design and development as a single process. Understanding needs, structuring interfaces, then testing how everything works together.'],
        ['.approach-process-heading > span', 'FROM NEEDS TO EXPERIENCE'],
        ['.career-contact-kicker', 'Contact / Professional opportunities'],
        ['.career-contact-copy > p', 'For work opportunities or questions about my work, feel free to reach out via email or LinkedIn.'],
        ['.footer-text', 'Portfolio of Bili Pendi Kerismawan — works and skills in Web Development & UI/UX Design.']
      ],
      nodes: [
        ['.intro-top > span:first-child', ' Open to work opportunities', 'last'],
        ['.intro-primary', 'View my work ', 'first'],
        ['.intro-secondary', 'Contact me ', 'first'],
        ['.intro-bottom > a', 'Explore my skills', 'last'],
        ['.craft-kicker', ' Skills & workflow', 'last'],
        ['.folio-end > a', 'Discuss work opportunities ', 'first'],
        ['#gallery-live-link', 'Open live website ', 'first'],
        ['.approach-kicker', ' My approach', 'last'],
        ['.approach-link', 'Discuss work opportunities ', 'first'],
        ['.approach-note', ' Continuously learning from process and feedback.', 'last']
      ],
      steps: [
        ['Understand first.', 'Identify goals, context, and user needs before setting the direction.'],
        ['Design with purpose.', 'Structure hierarchy and interactions that make the interface intuitive.'],
        ['Build, test, refine.', 'Translate design into code, review the result, and polish the details.']
      ],
      aria: [
        ['.navbar', 'Main navigation'],
        ['.brand', 'Biliy Home'],
        ['.footer-logo', 'Biliy Home'],
        ['.lang-switch', 'Choose language'],
        ['#theme-toggle', 'Toggle theme'],
        ['#nav-backdrop', 'Close navigation'],
        ['.craft-tools', 'Select a skill to view details'],
        ['.folio-filters', 'Filter projects'],
        ['.folio-view-switch', 'Project view'],
        ['[data-folio-view="grid"]', 'Gallery view'],
        ['[data-folio-view="list"]', 'List view'],
        ['#gallery-close', 'Close gallery'],
        ['#gallery-prev', 'Previous image'],
        ['#gallery-next', 'Next image']
      ]
    }
  };

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'id';
    const dict = translations[currentLang];
    document.documentElement.lang = currentLang;
    localStorage.setItem('portfolio-lang', currentLang);

    langButtons.forEach(btn => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    dict.html.forEach(([selector, value]) => {
      const el = document.querySelector(selector);
      if (el) el.innerHTML = value;
    });

    dict.text.forEach(([selector, value]) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = value;
    });

    dict.nodes.forEach(([selector, value, position]) => {
      setTextNode(document.querySelector(selector), value, position);
    });

    document.querySelectorAll('.approach-process ol li').forEach((li, index) => {
      const pair = dict.steps[index];
      if (!pair) return;
      const h3 = li.querySelector('h3');
      const p = li.querySelector('p');
      if (h3) h3.textContent = pair[0];
      if (p) p.textContent = pair[1];
    });

    dict.aria.forEach(([selector, value]) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('aria-label', value);
    });

    document.querySelectorAll('.folio-view').forEach(el => {
      setTextNode(el, currentLang === 'en' ? 'View images ' : 'Lihat gambar ', 'first');
    });

    document.querySelectorAll('.folio-visit').forEach(el => {
      setTextNode(el, currentLang === 'en' ? 'Visit website ' : 'Kunjungi website ', 'first');
    });

    document.querySelectorAll('.folio-image-count').forEach(el => {
      const textNodes = [...el.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0);
      const target = textNodes[textNodes.length - 1];
      if (!target) return;
      target.textContent = currentLang === 'en'
        ? target.textContent.replace(/\btampilan\b/i, 'views')
        : target.textContent.replace(/\bviews\b/i, 'tampilan');
    });

    document.querySelectorAll('.folio-name > small').forEach(el => {
      const text = el.textContent.trim();
      if (currentLang === 'en' && text === 'Platform & komunitas') {
        el.textContent = 'Platform & community';
      } else if (currentLang === 'id' && text === 'Platform & community') {
        el.textContent = 'Platform & komunitas';
      }
    });

    const menuOpen = menuIcon?.getAttribute('aria-expanded') === 'true';
    if (menuIcon) {
      const labels = currentLang === 'en'
        ? { open: 'Close menu', closed: 'Open menu', btnOpen: 'Close', btnClosed: 'Menu' }
        : { open: 'Tutup menu', closed: 'Buka menu', btnOpen: 'Tutup', btnClosed: 'Menu' };
      menuIcon.setAttribute('aria-label', menuOpen ? labels.open : labels.closed);
      const menuLabel = menuIcon.querySelector('.menu-label');
      if (menuLabel) menuLabel.textContent = menuOpen ? labels.btnOpen : labels.btnClosed;
    }

    const portraitImg = document.querySelector('.intro-portrait img');
    if (portraitImg) {
      portraitImg.alt = currentLang === 'en'
        ? 'Biliy, web developer and UI/UX designer'
        : 'Biliy, web developer dan UI/UX designer';
    }

    window.dispatchEvent(new CustomEvent('portfolio:langchange', { detail: { lang: currentLang } }));
    requestAnimationFrame(updateNavigationIndicator);
  }

  langButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.lang !== currentLang) {
        applyLanguage(btn.dataset.lang);
      }
    });
  });

  if (currentLang === 'en') {
    applyLanguage('en');
  }
})();
