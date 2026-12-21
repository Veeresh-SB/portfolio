document.documentElement.classList.remove('no-js');

document.addEventListener('DOMContentLoaded', () => {
  initTypedRoles();
  initNav();
  initScrollEffects();
  initReveal();
  initProjectFilters();
  initLightbox();
  initCopyButtons();
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  loadGitHubRepos('Veeresh-SB');
});

/* ---------- Rotating role text (existing feature) ---------- */
function initTypedRoles() {
  const roleElement = document.getElementById('typed-roles');
  if (!roleElement) return;
  const roles = ['Data Analyst', 'SQL & Python Enthusiast', 'Power BI Learner', 'Junior Software Developer', 'IT Support Engineer'];
  let roleIndex = 0;
  roleElement.textContent = roles[0];
  roleElement.style.transition = 'opacity .18s ease';
  setInterval(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    roleElement.style.opacity = '0';
    setTimeout(() => {
      roleElement.textContent = roles[roleIndex];
      roleElement.style.opacity = '1';
    }, 180);
  }, 2600);
}

/* ---------- Mobile menu + active link ---------- */
function initNav() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  const close = () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // Highlight the menu link of the section on screen
  const navAnchors = [...links.querySelectorAll('a[href^="#"]')];
  const sections = navAnchors.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => observer.observe(s));
}

/* ---------- Nav background, progress bar, back-to-top ---------- */
function initScrollEffects() {
  const nav = document.getElementById('nav');
  const progress = document.querySelector('.scroll-progress');
  const backToTop = document.getElementById('backToTop');
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle('scrolled', y > 20);
    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (backToTop) backToTop.classList.toggle('show', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- Fade-in on scroll ---------- */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('visible')); return; }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  items.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; observer.observe(el); });
}

/* ---------- Project filters ---------- */
function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');
  buttons.forEach(btn => btn.addEventListener('click', () => {
    buttons.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
    const filter = btn.dataset.filter;
    cards.forEach(card => card.classList.toggle('hide', filter !== 'all' && card.dataset.category !== filter));
  }));
}

/* ---------- Screenshot viewer ---------- */
const GALLERIES = {
  superstore: [
    { src: 'images/superstore-subcategory-profit.png', caption: 'Total profit by sub-category: Copiers lead, Tables make the biggest loss' },
    { src: 'images/superstore-discount-profit.png', caption: 'Average profit by discount level: losses start at 30% discount' },
  ],
};

function initLightbox() {
  const box = document.getElementById('lightbox');
  if (!box) return;
  const img = document.getElementById('lbImg');
  const cap = document.getElementById('lbCap');
  let list = [], index = 0, lastFocus = null;

  const show = i => {
    index = (i + list.length) % list.length;
    img.src = list[index].src;
    img.alt = list[index].caption;
    cap.textContent = `${list[index].caption} (${index + 1}/${list.length})`;
  };
  const open = name => {
    list = GALLERIES[name] || [];
    if (!list.length) return;
    lastFocus = document.activeElement;
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    show(0);
    box.querySelector('.lb-close').focus();
  };
  const close = () => {
    box.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('[data-gallery]').forEach(btn => btn.addEventListener('click', () => open(btn.dataset.gallery)));
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
}

/* ---------- Copy email ---------- */
function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      showToast('Email address copied');
    } catch {
      showToast('Could not copy. Please select the email manually.');
    }
  }));
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ---------- Live GitHub repositories (existing feature) ---------- */
async function loadGitHubRepos(username) {
  const container = document.getElementById('github-repos');
  if (!container) return;
  const profileLink = `<a class="link" href="https://github.com/${username}" target="_blank" rel="noopener">my GitHub profile</a>`;
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=12`);
    if (!response.ok) throw new Error('GitHub repositories could not be loaded');
    const repos = (await response.json())
      .filter(repo => !repo.fork && repo.name.toLowerCase() !== username.toLowerCase())
      .slice(0, 6);
    if (!repos.length) {
      container.innerHTML = `<div class="card"><p>No public repositories found yet. Visit ${profileLink}.</p></div>`;
      return;
    }
    container.innerHTML = repos.map(repo => `
      <article class="card repo-card">
        <h3><i class="fab fa-github"></i>${escapeHTML(repo.name)}</h3>
        <p>${escapeHTML(repo.description || 'Public repository on GitHub.')}</p>
        <div class="repo-meta">
          <span class="tag">${escapeHTML(repo.language || 'Code')}</span>
          <span class="small-note"><i class="fas fa-star" style="color:#fbbf24"></i> ${Number(repo.stargazers_count) || 0}</span>
        </div>
        <a class="btn btn-small btn-outline" href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener">View Code</a>
      </article>`).join('');
  } catch (error) {
    container.innerHTML = `<div class="card"><p>Visit ${profileLink} to explore repositories.</p></div>`;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
