// MERCH interactions: mobile navigation, cursor glow, floating hero showcase and product filtering.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.classList.toggle('open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navigation.classList.remove('open');
      menuButton.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

// Golden cursor glow and a fading trail on desktop.
const glow = document.querySelector('.cursor-glow');
const finePointer = window.matchMedia('(pointer:fine)').matches;
if (glow && finePointer) {
  let lastTrail = 0;
  window.addEventListener('pointermove', event => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
    glow.style.opacity = '1';
    const now = performance.now();
    if (now - lastTrail > 24) {
      lastTrail = now;
      const dot = document.createElement('span');
      dot.className = 'cursor-trail';
      dot.style.left = `${event.clientX}px`;
      dot.style.top = `${event.clientY}px`;
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 650);
    }
  });
  document.addEventListener('pointerleave', () => {
    glow.style.opacity = '0';
  });
}

// Ambient golden sparks: subtle on touch devices, clean on desktop.
const canvas = document.getElementById('ambient-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let sparks = [];

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = innerWidth <= 700 ? 28 : 0;
    sparks = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 1.6 + 0.4,
      a: Math.random() * 0.5 + 0.15,
      speed: Math.random() * 0.22 + 0.06,
      drift: (Math.random() - 0.5) * 0.18
    }));
  }

  function drawSparks() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    sparks.forEach(s => {
      s.y -= s.speed;
      s.x += s.drift;
      if (s.y < -5) {
        s.y = innerHeight + 5;
        s.x = Math.random() * innerWidth;
      }
      if (s.x < 0) s.x = innerWidth;
      if (s.x > innerWidth) s.x = 0;
      const gradient = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5);
      gradient.addColorStop(0, `rgba(255,211,91,${s.a})`);
      gradient.addColorStop(1, 'rgba(255,211,91,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(drawSparks);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  drawSparks();
}

// Floating hero product showcase: automatically cycles transparent cutouts on an interval.
const heroSlides = [...document.querySelectorAll('.hero-slide')];
const heroDots = [...document.querySelectorAll('.hero-dot')];
if (heroSlides.length > 1) {
  let heroIndex = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intervalMs = 3800;

  function showNextHeroSlide() {
    const outgoing = heroSlides[heroIndex];
    heroIndex = (heroIndex + 1) % heroSlides.length;
    const incoming = heroSlides[heroIndex];

    outgoing.classList.remove('active');
    if (!reducedMotion) {
      outgoing.classList.add('is-exiting');
      setTimeout(() => outgoing.classList.remove('is-exiting'), 950);
    }

    incoming.classList.remove('is-exiting');
    incoming.classList.add('active');

    heroDots.forEach((dot, i) => dot.classList.toggle('active', i === heroIndex));
  }

  setInterval(showNextHeroSlide, intervalMs);
}

// Product carousel: native horizontal scroll keeps touch swiping smooth on mobile.
const productViewport = document.querySelector('.product-viewport');
const productNext = document.querySelector('.product-next');
const productPrev = document.querySelector('.product-prev');

if (productViewport && productNext && productPrev) {
  productNext.addEventListener('click', () => {
    productViewport.scrollBy({ left: productViewport.clientWidth * 0.8, behavior: 'smooth' });
  });
  productPrev.addEventListener('click', () => {
    productViewport.scrollBy({ left: -productViewport.clientWidth * 0.8, behavior: 'smooth' });
  });
}

document.querySelectorAll('.filter-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const category = button.dataset.filter;
    document.querySelectorAll('.product-card').forEach(card => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
    });
    if (productViewport) {
      productViewport.scrollTo({ left: 0, behavior: 'smooth' });
    }
  });
});

// Social destinations intentionally show the requested "coming soon" message.
const toast = document.querySelector('.toast');
let toastTimer;
document.querySelectorAll('.coming-soon').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    if (!toast) return;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  });
});
