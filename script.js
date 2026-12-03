// ============================================
// CONVENIÊNCIA PRAIEIRA — script.js
// Vanilla JS · Sem dependências externas
// ============================================

// === SEÇÃO: UTILITÁRIOS ===

/**
 * Seleciona um único elemento DOM
 * @param {string} sel - Seletor CSS
 * @param {Element} [ctx=document] - Contexto
 */
const $ = (sel, ctx = document) => ctx.querySelector(sel);

/**
 * Seleciona múltiplos elementos DOM
 * @param {string} sel - Seletor CSS
 * @param {Element} [ctx=document] - Contexto
 */
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// === SEÇÃO: HEADER STICKY ===

/**
 * Adiciona classe .is-scrolled ao header quando o usuário rola a página.
 * Utiliza IntersectionObserver para performance máxima.
 */
(function initStickyHeader() {
  const header  = $('#header');
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:1px;left:0;width:1px;height:1px;pointer-events:none;';
  document.body.prepend(sentinel);

  const observer = new IntersectionObserver(
    ([entry]) => {
      header.classList.toggle('is-scrolled', !entry.isIntersecting);
    },
    { threshold: 0 }
  );

  observer.observe(sentinel);
})();

// === SEÇÃO: MENU HAMBURGUER ===

/**
 * Controla abertura/fechamento do menu mobile.
 * Gerencia aria-expanded, aria-hidden e foco.
 */
(function initMobileMenu() {
  const btn     = $('#hamburger');
  const mobileNav = $('#nav-mobile');
  const links   = $$('.header__mobile-link, .header__mobile-list .btn');

  if (!btn || !mobileNav) return;

  function openMenu() {
    btn.classList.add('is-open');
    mobileNav.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    mobileNav.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    btn.classList.remove('is-open');
    mobileNav.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    const isOpen = btn.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  }

  btn.addEventListener('click', toggleMenu);

  links.forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.classList.contains('is-open')) {
      closeMenu();
      btn.focus();
    }
  });

  document.addEventListener('click', e => {
    if (
      btn.classList.contains('is-open') &&
      !mobileNav.contains(e.target) &&
      !btn.contains(e.target)
    ) {
      closeMenu();
    }
  });
})();

// === SEÇÃO: SCROLL SUAVE ===

/**
 * Scroll suave para âncoras internas.
 * Respeita a altura do header fixo.
 */
(function initSmoothScroll() {
  const header = $('#header');

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href').slice(1);
    if (!targetId) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();

    const headerH = header ? header.offsetHeight : 0;
    const top     = target.getBoundingClientRect().top + window.scrollY - headerH - 8;

    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

// === SEÇÃO: FAQ ACCORDION ===

/**
 * Accordion para a seção de perguntas frequentes.
 */
(function initFaqAccordion() {
  const items = $$('.faq-item');

  items.forEach(item => {
    const btn    = item.querySelector('.faq-item__question');
    const answer = item.querySelector('.faq-item__answer');

    if (!btn || !answer) return;

    answer.style.maxHeight = '0';
    answer.style.overflow  = 'hidden';
    answer.style.transition = 'max-height 0.35s ease, padding 0.35s ease';
    answer.removeAttribute('hidden');

    btn.addEventListener('click', () => {
      const isOpen = btn.classList.contains('is-open');

      items.forEach(other => {
        const otherBtn    = other.querySelector('.faq-item__question');
        const otherAnswer = other.querySelector('.faq-item__answer');

        if (otherBtn && otherAnswer && otherBtn !== btn) {
          otherBtn.classList.remove('is-open');
          otherBtn.setAttribute('aria-expanded', 'false');
          otherAnswer.style.maxHeight = '0';
          otherAnswer.style.paddingBottom = '0';
        }
      });

      if (isOpen) {
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = '0';
        answer.style.paddingBottom = '0';
      } else {
        btn.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 40 + 'px';
        answer.style.paddingBottom = '20px';
      }
    });
  });
})();

// === SEÇÃO: ANIMAÇÕES AO SCROLL ===

/**
 * Adiciona classe .visible aos elementos com data-animate
 */
(function initScrollAnimations() {
  const elements = $$('.product-card, .store-card, .feature-card, .testimonial-card, .gallery__item, .faq-item');

  if (!elements.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  elements.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.5s ease ${(i % 4) * 0.08}s, transform 0.5s ease ${(i % 4) * 0.08}s`;
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = '';
          observer.unobserve(entry.target);
          // Libera as transições próprias (hover) após a entrada
          setTimeout(() => { entry.target.style.transition = ''; }, 900);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

// === SEÇÃO: ACTIVE NAV LINK ===

/**
 * Destaca o link ativo no menu conforme a seção visível.
 */
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.header__nav-link');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { threshold: 0, rootMargin: '-45% 0px -50% 0px' }
  );

  sections.forEach(s => observer.observe(s));
})();

// === SEÇÃO: HORÁRIO DE HOJE ===

/**
 * Destaca na tabela de horários o dia da semana atual.
 */
(function initTodayHours() {
  const today = new Date().getDay();
  const row = $(`.hours-table tr[data-day="${today}"]`);
  if (!row) return;

  row.classList.add('is-today');
  const badge = document.createElement('span');
  badge.className = 'hours-table__today';
  badge.textContent = 'Hoje';
  row.firstElementChild.appendChild(badge);
})();