/**
 * Creative Effects — Gokou Portfolio
 * Scroll reveal / particles / waveform / ripple / hover
 * All effects respect prefers-reduced-motion and mobile constraints.
 */

(function () {
  const isMobile = window.innerWidth < 768;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ========== 1. Scroll Reveal ==========
  function initScrollReveal() {
    if (prefersReduced) return;
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = parseInt(entry.target.dataset.delay) || 0;
            setTimeout(() => entry.target.classList.add('visible'), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  // ========== 2. Hero Particle Canvas ==========
  function initHeroParticles() {
    if (prefersReduced) return;
    const canvas = document.getElementById('hero-particles');
    if (!canvas) return;

    const hero = canvas.closest('section');
    const ctx = canvas.getContext('2d');
    const count = isMobile ? 30 : 60;

    let particles = [];
    let animId = null;
    let lastTime = 0;
    const FPS = 30;

    function resize() {
      const r = hero.getBoundingClientRect();
      canvas.width = r.width;
      canvas.height = r.height;
    }

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = 2 + Math.random() * 2;
        this.vx = (Math.random() - 0.5) * 0.35;
        this.vy = (Math.random() - 0.5) * 0.35;
        this.alpha = 0.25 + Math.random() * 0.25;
      }
      move() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(209,213,219,${this.alpha})`;
        ctx.fill();
      }
    }

    function connect(a, b) {
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 120) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(209,213,219,${0.18 * (1 - d / 120)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }

    function frame(ts) {
      animId = requestAnimationFrame(frame);
      if (ts - lastTime < 1000 / FPS) return;
      lastTime = ts;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].move();
        particles[i].draw();
        for (let j = i + 1; j < particles.length; j++) connect(particles[i], particles[j]);
      }
    }

    resize();
    for (let i = 0; i < count; i++) particles.push(new Particle());
    animId = requestAnimationFrame(frame);
    window.addEventListener('resize', () => { resize(); });

    // Pause when off-screen
    new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        if (!animId) { lastTime = 0; animId = requestAnimationFrame(frame); }
      } else {
        if (animId) { cancelAnimationFrame(animId); animId = null; }
      }
    }).observe(hero);
  }

  // ========== 4. Waveform Navbar ==========
  function initNavWaveform() {
    if (prefersReduced) return;
    const canvas = document.getElementById('nav-waveform');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let offset = 0;
    let amp = isMobile ? 1 : 2;
    let spd = isMobile ? 0.2 : 0.4;

    function resize() {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = 5;
    }

    const nav = document.querySelector('nav');
    if (nav) {
      nav.addEventListener('mouseenter', () => {
        amp = isMobile ? 1 : 6;
        spd = isMobile ? 0.2 : 1.2;
      });
      nav.addEventListener('mouseleave', () => {
        amp = isMobile ? 1 : 2;
        spd = isMobile ? 0.2 : 0.4;
      });
    }

    function draw() {
      requestAnimationFrame(draw);
      offset = (offset + spd) % (canvas.width || 1);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      const mid = canvas.height / 2;
      for (let x = 0; x < canvas.width; x++) {
        const y = mid + Math.sin((x + offset) * 0.05) * amp;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#a5b4fc';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    resize();
    requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
  }

  // ========== 5. Button Ripple ==========
  function initButtonRipple() {
    document.querySelectorAll('.btn-ripple').forEach((btn) => {
      btn.addEventListener('click', function (e) {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        const el = document.createElement('span');
        el.style.cssText = `position:absolute;width:${size}px;height:${size}px;left:${x}px;top:${y}px;border-radius:50%;background:rgba(255,255,255,0.25);transform:scale(0);animation:btnRipple 0.6s ease-out;pointer-events:none;`;
        btn.appendChild(el);
        el.addEventListener('animationend', () => el.remove());
      });
    });
  }

  // ========== 7. Video Thumbnail Hover Play Icon ==========
  function initVideoHover() {
    if (isMobile) return;
    document.querySelectorAll('.video-thumb-hover').forEach((container) => {
      // Play icon is rendered via CSS ::after pseudo-element
      container.classList.add('video-hover-enabled');
    });
  }

  // ========== 8. Expand Ripple ==========
  function initExpandRipple() {
    document.querySelectorAll('[data-action="expand"]').forEach((btn) => {
      btn.addEventListener('click', function (e) {
        const item = btn.closest('.portfolio-item');
        const inner = item ? item.querySelector('.portfolio-detail-inner') : null;
        if (!inner) return;

        const rect = btn.getBoundingClientRect();
        const innerRect = inner.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - innerRect.left;
        const y = rect.top + rect.height / 2 - innerRect.top;

        const ripple = document.createElement('div');
        ripple.className = 'expand-ripple';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        inner.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });
  }

  // ========== 12. Photo Glitch Swap ==========
  function initPhotoGlitch() {
    var frame = document.getElementById('profile-photo');
    if (!frame) return;

    var isMobile = window.innerWidth < 768;
    var defaultImg = frame.querySelector('.glitch-default');
    var altImg = frame.querySelector('.glitch-alt');
    var rgbTint = frame.querySelector('.glitch-rgb-tint');
    if (!defaultImg || !altImg) return;

    var hovered = false;
    var timer = null;

    function showAlt() {
      defaultImg.style.opacity = '0';
      defaultImg.style.zIndex = '0';
      altImg.style.opacity = '1';
      altImg.style.zIndex = '1';
    }

    function showDefault() {
      altImg.style.opacity = '0';
      altImg.style.zIndex = '0';
      defaultImg.style.opacity = '1';
      defaultImg.style.zIndex = '1';
    }

    function glitch(duration, className, cb) {
      frame.classList.add(className);
      if (rgbTint) rgbTint.style.opacity = '1';
      timer = setTimeout(function () {
        frame.classList.remove(className);
        if (rgbTint) rgbTint.style.opacity = '0';
        if (cb) cb();
      }, duration);
    }

    frame.addEventListener('mouseenter', function () {
      if (hovered) return;
      hovered = true;
      if (timer) { clearTimeout(timer); timer = null; }

      if (isMobile) {
        showAlt();
      } else {
        glitch(380, 'glitching', showAlt);
      }
    });

    frame.addEventListener('mouseleave', function () {
      if (!hovered) return;
      hovered = false;
      if (timer) { clearTimeout(timer); timer = null; }

      if (isMobile) {
        showDefault();
      } else {
        glitch(180, 'unglitching', showDefault);
      }
    });
  }

  // ========== [第二波创意增强] Custom Cursor ==========
  function initCustomCursor() {
    if (isMobile || prefersReduced) return;

    var dot = document.createElement('div');
    dot.className = 'custom-cursor-dot';
    var ring = document.createElement('div');
    ring.className = 'custom-cursor-ring';

    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.body.classList.add('custom-cursor-active');

    var mx = window.innerWidth / 2;
    var my = window.innerHeight / 2;
    var cx = mx;
    var cy = my;
    var frameCount = 0;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
    });

    function updateHoverState() {
      var el = document.elementFromPoint(mx, my);
      if (!el) return;

      var isLink = el.closest('a, button, .btn-ripple, .filter-tag, .portfolio-card, .featured-card, .pick-scene, [data-action="expand"], [data-action="collapse"]');
      var isVideo = el.closest('.video-thumb-hover');

      var dotWasLink = dot.classList.contains('cursor-hover-link');
      var dotWasVideo = dot.classList.contains('cursor-hover-video');

      if (isVideo) {
        if (!dotWasVideo) { dot.classList.add('cursor-hover-video'); ring.classList.add('cursor-hover-video'); }
        if (dotWasLink) { dot.classList.remove('cursor-hover-link'); ring.classList.remove('cursor-hover-link'); }
      } else if (isLink) {
        if (!dotWasLink) { dot.classList.add('cursor-hover-link'); ring.classList.add('cursor-hover-link'); }
        if (dotWasVideo) { dot.classList.remove('cursor-hover-video'); ring.classList.remove('cursor-hover-video'); }
      } else {
        if (dotWasLink) { dot.classList.remove('cursor-hover-link'); ring.classList.remove('cursor-hover-link'); }
        if (dotWasVideo) { dot.classList.remove('cursor-hover-video'); ring.classList.remove('cursor-hover-video'); }
      }
    }

    // Click pulse
    document.addEventListener('mousedown', function () { dot.classList.add('cursor-click'); });
    document.addEventListener('mouseup', function () { dot.classList.remove('cursor-click'); });

    // Scroll hide
    var scrollTimer;
    window.addEventListener('scroll', function () {
      if (!document.body.classList.contains('cursor-scrolling')) {
        document.body.classList.add('cursor-scrolling');
      }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        document.body.classList.remove('cursor-scrolling');
      }, 100);
    }, { passive: true });

    // Animation loop
    (function animate() {
      cx += (mx - cx) * 0.25;
      cy += (my - cy) * 0.25;

      dot.style.transform = 'translate3d(' + cx + 'px, ' + cy + 'px, 0) translate(-50%, -50%)';
      ring.style.transform = 'translate3d(' + cx + 'px, ' + cy + 'px, 0) translate(-50%, -50%)';

      frameCount++;
      if (frameCount % 5 === 0) updateHoverState();

      requestAnimationFrame(animate);
    })();
  }

  // ========== [第二波创意增强] Loading Overlay ==========
  function initLoading() {
    var overlay = document.getElementById('loading-overlay');
    if (!overlay) return;

    // Check sessionStorage — only show on first visit per session
    if (sessionStorage.getItem('visited')) {
      overlay.style.display = 'none';
      return;
    }
    sessionStorage.setItem('visited', '1');

    var bars = overlay.querySelectorAll('.loading-bar');

    if (prefersReduced) {
      // Reduced motion: skip animation, quick fade
      for (var i = 0; i < bars.length; i++) { bars[i].style.height = '60%'; }
      setTimeout(function () { overlay.classList.add('fade-out'); }, 800);
      setTimeout(function () { if (overlay.parentNode) overlay.remove(); }, 1400);
      return;
    }

    // Phase 1: bounce-in happens via CSS animation-delay
    // Set target heights for each bar (audio-spectrum look)
    var heights = ['70%', '100%', '55%', '85%', '60%'];
    for (var j = 0; j < bars.length; j++) {
      bars[j].style.setProperty('--bar-h', heights[j]);
    }

    // Phase 2: switch to wave oscillation at 1.2s
    setTimeout(function () {
      for (var k = 0; k < bars.length; k++) {
        bars[k].classList.add('wave');
      }
    }, 1200);

    // Phase 3: fade out at 2s
    setTimeout(function () {
      overlay.classList.add('fade-out');
    }, 2000);

    // Remove from DOM at 2.6s
    setTimeout(function () {
      if (overlay.parentNode) overlay.remove();
    }, 2600);
  }

  // ========== Init all after components are loaded ==========
  function init() {
    initLoading();
    initCustomCursor();
    initScrollReveal();
    initHeroParticles();
    initNavWaveform();
    initButtonRipple();
    initVideoHover();
    initExpandRipple();
    initPhotoGlitch();
  }

  // Listen for the custom event from main.js
  window.addEventListener('components-ready', () => setTimeout(init, 50));

  // Fallback: if event already fired or main.js isn't present
  if (document.readyState === 'complete') {
    setTimeout(() => {
      if (!window._effectsInitialized) {
        window._effectsInitialized = true;
        init();
      }
    }, 300);
  }
  init._initialized = true;
  window.addEventListener('components-ready', () => { window._effectsInitialized = true; }, { once: true });
})();
