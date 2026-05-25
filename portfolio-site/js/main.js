/**
 * Game Music Composer Portfolio — Main Scripts
 */

// ----- Component Loader -----
async function loadComponent(placeholderId, path) {
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    const html = await res.text();
    const el = document.getElementById(placeholderId);
    if (el) el.innerHTML = html;
  } catch (err) {
    console.warn(`Component load failed: ${path}`, err);
  }
}

// ----- Highlight Current Nav Link -----
function highlightNavLink() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('text-indigo-600', 'font-semibold');
      link.classList.remove('text-gray-500');
    }
  });
}

// ----- Mobile Menu Toggle -----
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    const icon = btn.querySelector('svg');
    if (isOpen) {
      icon.innerHTML =
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>';
    } else {
      icon.innerHTML =
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
    }
  });

  // Close mobile menu on link click
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      const icon = btn.querySelector('svg');
      icon.innerHTML =
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
    });
  });
}

// ----- Portfolio Accordion -----
function initPortfolioAccordion() {
  const items = document.querySelectorAll('.portfolio-item');

  items.forEach(item => {
    const card = item.querySelector('.portfolio-card');
    const detail = item.querySelector('.portfolio-detail');
    const expandBtn = card ? card.querySelector('[data-action="expand"]') : null;
    const collapseBtn = item.querySelector('[data-action="collapse"]');

    if (!card || !detail) return;

    function expand() {
      // Collapse all other open items
      items.forEach(other => {
        if (other !== item) {
          const otherDetail = other.querySelector('.portfolio-detail');
          const otherCard = other.querySelector('.portfolio-card');
          if (otherDetail) {
            otherDetail.classList.remove('expanded');
            otherDetail.style.maxHeight = '0';
          }
          if (otherCard) otherCard.classList.remove('expanded');
        }
      });

      // Expand this item
      detail.classList.add('expanded');
      card.classList.add('expanded');

      // Calculate actual content height for smooth animation
      const innerHeight = detail.scrollHeight;
      detail.style.maxHeight = innerHeight + 'px';

      // Scroll into view slightly
      setTimeout(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 150);
    }

    function collapse() {
      detail.classList.remove('expanded');
      card.classList.remove('expanded');
      detail.style.maxHeight = '0';
    }

    if (expandBtn) expandBtn.addEventListener('click', expand);
    if (collapseBtn) collapseBtn.addEventListener('click', collapse);
  });
}

// ----- Portfolio Filter -----
function initPortfolioFilters() {
  const filterTags = document.querySelectorAll('.filter-tag');
  const items = document.querySelectorAll('.portfolio-item');

  if (!filterTags.length || !items.length) return;

  filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
      // Update active state
      filterTags.forEach(t => t.classList.remove('active'));
      tag.classList.add('active');

      const filter = tag.getAttribute('data-filter');

      // Collapse any open item
      items.forEach(item => {
        const detail = item.querySelector('.portfolio-detail');
        const card = item.querySelector('.portfolio-card');
        if (detail) {
          detail.classList.remove('expanded');
          detail.style.maxHeight = '0';
        }
        if (card) card.classList.remove('expanded');
      });

      // Filter with slight delay for collapse animation
      setTimeout(() => {
        items.forEach(item => {
          const category = item.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            item.classList.remove('filter-hidden');
            item.style.position = '';
          } else {
            item.classList.add('filter-hidden');
          }
        });

        // After transition, hide filtered items fully
        setTimeout(() => {
          items.forEach(item => {
            if (item.classList.contains('filter-hidden')) {
              item.style.position = 'absolute';
            }
          });
        }, 350);
      }, 200);
    });
  });
}

// ----- Custom Audio Players -----
function initAudioPlayers() {
  document.querySelectorAll('.custom-audio-player').forEach(player => {
    const audioSrc = player.getAttribute('data-audio-src');
    if (!audioSrc) return;

    const audio = new Audio(audioSrc);
    let isPlaying = false;

    const playBtn     = player.querySelector('.btn-play');
    const playIcon    = playBtn ? playBtn.querySelector('.play-icon') : null;
    const pauseIcon   = playBtn ? playBtn.querySelector('.pause-icon') : null;
    const progressBar = player.querySelector('.progress-bar');
    const currentTime = player.querySelector('.current-time');
    const durationEl  = player.querySelector('.duration');
    const volumeSlider = player.querySelector('.volume-slider');

    // Format time
    function fmt(t) {
      if (isNaN(t)) return '0:00';
      const m = Math.floor(t / 60);
      const s = Math.floor(t % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    }

    // Play / Pause
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (isPlaying) {
          audio.pause();
        } else {
          // Pause all other audio players
          document.querySelectorAll('audio').forEach(a => { if (a !== audio) a.pause(); });
          audio.play().catch(() => {});
        }
      });
    }

    audio.addEventListener('play', () => {
      isPlaying = true;
      if (playIcon) playIcon.classList.add('hidden');
      if (pauseIcon) pauseIcon.classList.remove('hidden');
    });
    audio.addEventListener('pause', () => {
      isPlaying = false;
      if (playIcon) playIcon.classList.remove('hidden');
      if (pauseIcon) pauseIcon.classList.add('hidden');
    });
    audio.addEventListener('ended', () => {
      isPlaying = false;
      if (playIcon) playIcon.classList.remove('hidden');
      if (pauseIcon) pauseIcon.classList.add('hidden');
    });

    // Progress
    audio.addEventListener('timeupdate', () => {
      if (progressBar && audio.duration) {
        progressBar.value = (audio.currentTime / audio.duration) * 100;
      }
      if (currentTime) currentTime.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener('loadedmetadata', () => {
      if (durationEl) durationEl.textContent = fmt(audio.duration);
    });
    if (progressBar) {
      progressBar.addEventListener('input', () => {
        if (audio.duration) {
          audio.currentTime = (progressBar.value / 100) * audio.duration;
        }
      });
    }

    // Volume
    if (volumeSlider) {
      audio.volume = 0.75;
      volumeSlider.value = 75;
      volumeSlider.addEventListener('input', () => {
        audio.volume = volumeSlider.value / 100;
      });
    }
  });
}

// ----- Auto-expand portfolio item from URL hash -----
function initHashExpand() {
  const hash = window.location.hash.substring(1);
  if (!hash) return;
  const target = document.getElementById(hash);
  if (!target || !target.classList.contains('portfolio-item')) return;
  const card = target.querySelector('.portfolio-card');
  const detail = target.querySelector('.portfolio-detail');
  if (!card || !detail) return;

  setTimeout(() => {
    document.querySelectorAll('.portfolio-item').forEach(other => {
      if (other !== target) {
        const otherDetail = other.querySelector('.portfolio-detail');
        const otherCard = other.querySelector('.portfolio-card');
        if (otherDetail) {
          otherDetail.classList.remove('expanded');
          otherDetail.style.maxHeight = '0';
        }
        if (otherCard) otherCard.classList.remove('expanded');
      }
    });

    detail.classList.add('expanded');
    card.classList.add('expanded');
    detail.style.maxHeight = detail.scrollHeight + 'px';

    setTimeout(() => {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 150);
  }, 150);
}

// ----- Smooth scroll for anchor links (#contact etc.) -----
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ----- Initialize Everything -----
document.addEventListener('DOMContentLoaded', async () => {
  // Load shared components
  await Promise.all([
    loadComponent('navbar-placeholder', 'components/navbar.html'),
    loadComponent('footer-placeholder', 'components/footer.html'),
  ]);

  // After components are loaded, initialize interactivity
  setTimeout(() => {
    highlightNavLink();
    initMobileMenu();
    initPortfolioAccordion();
    initPortfolioFilters();
    initAudioPlayers();
    initSmoothScroll();
    initHashExpand();
    // Signal that components and core JS are ready
    window.dispatchEvent(new CustomEvent('components-ready'));
  }, 50);
});
