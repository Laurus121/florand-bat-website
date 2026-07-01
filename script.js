/* =========================================================
   FLORAND BAT SRL — site interactions
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     EmailJS config
     Replace these three values with your own EmailJS
     Service ID, Template ID and Public Key (emailjs.com).
     Until then, the form still validates and shows the
     success state, but no email is actually sent.
  --------------------------------------------------------- */
  const EMAILJS_CONFIG = {
    serviceId: 'YOUR_SERVICE_ID',
    templateId: 'YOUR_TEMPLATE_ID',
    publicKey: 'YOUR_PUBLIC_KEY'
  };

  const isEmailJsConfigured =
    window.emailjs &&
    !EMAILJS_CONFIG.serviceId.startsWith('YOUR_') &&
    !EMAILJS_CONFIG.templateId.startsWith('YOUR_') &&
    !EMAILJS_CONFIG.publicKey.startsWith('YOUR_');

  if (isEmailJsConfigured) {
    window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
  }

  /* ---------------------------------------------------------
     Footer year
  --------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Nav: scroll state + mobile menu
  --------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const burgerBtn = document.getElementById('burgerBtn');
  const navLinks = document.getElementById('navLinks');

  const onScrollNav = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  const closeMobileMenu = () => {
    navLinks.classList.remove('is-open');
    burgerBtn.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
  };

  burgerBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    burgerBtn.classList.toggle('is-open', isOpen);
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ---------------------------------------------------------
     Active section highlight in nav
  --------------------------------------------------------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinkEls = document.querySelectorAll('.nav__link[data-section]');

  const setActiveLink = (id) => {
    navLinkEls.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === id);
    });
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  sections.forEach((section) => sectionObserver.observe(section));

  /* ---------------------------------------------------------
     Reveal-on-scroll
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------------------------------------------------------
     Animated stat counters
  --------------------------------------------------------- */
  const statEls = document.querySelectorAll('.stat-card__num[data-count]');

  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const statObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  statEls.forEach((el) => statObserver.observe(el));

  /* ---------------------------------------------------------
     Gallery: masonry placeholders + lightbox
  --------------------------------------------------------- */
  const masonry = document.getElementById('masonry');
  const GALLERY_COUNT = 15;

  const galleryItems = Array.from({ length: GALLERY_COUNT }, (_, i) => ({
    id: i + 1,
    src: `Photo/Photo${i + 1}.jpeg`
  }));

  galleryItems.forEach((item) => {
    const fig = document.createElement('figure');
    fig.className = 'masonry-item reveal';
    fig.dataset.reveal = '';
    fig.dataset.delay = String((item.id - 1) % 4);
    fig.dataset.index = String(item.id - 1);
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', `Deschide proiectul ${item.id} în galerie`);

    fig.innerHTML = `
      <img class="masonry-item__img" src="${item.src}" alt="Lucrare Florand BAT — proiect ${String(item.id).padStart(2, '0')}" loading="lazy" />`;

    masonry.appendChild(fig);
    revealObserver.observe(fig);
  });

  /* Lightbox */
  const lightbox = document.getElementById('lightbox');
  const lightboxFrame = document.getElementById('lightboxFrame');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentIndex = 0;
  let lastFocusedEl = null;

  const renderLightbox = (index) => {
    const item = galleryItems[index];
    lightboxFrame.innerHTML = `
      <img src="${item.src}" alt="Lucrare Florand BAT — proiect ${String(item.id).padStart(2, '0')}" class="lightbox__img" />`;
  };

  const openLightbox = (index) => {
    currentIndex = index;
    lastFocusedEl = document.activeElement;
    renderLightbox(currentIndex);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl) lastFocusedEl.focus();
  };

  const stepLightbox = (delta) => {
    currentIndex = (currentIndex + delta + galleryItems.length) % galleryItems.length;
    renderLightbox(currentIndex);
  };

  masonry.addEventListener('click', (e) => {
    const item = e.target.closest('.masonry-item');
    if (item) openLightbox(Number(item.dataset.index));
  });
  masonry.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const item = e.target.closest('.masonry-item');
    if (item) {
      e.preventDefault();
      openLightbox(Number(item.dataset.index));
    }
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  lightboxNext.addEventListener('click', () => stepLightbox(1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  /* ---------------------------------------------------------
     Contact modal
  --------------------------------------------------------- */
  const modal = document.getElementById('contactModal');
  const openModalBtns = document.querySelectorAll('[data-open-modal]');
  const closeModalBtns = document.querySelectorAll('[data-close-modal]');
  const modalFormView = document.getElementById('modalFormView');
  const modalSuccessView = document.getElementById('modalSuccessView');
  const contactForm = document.getElementById('contactForm');
  const formError = document.getElementById('formError');
  const submitBtn = document.getElementById('submitBtn');
  let lastFocusedBeforeModal = null;

  const openModal = () => {
    lastFocusedBeforeModal = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const firstField = document.getElementById('f-name');
    if (firstField) firstField.focus();
  };

  const resetModal = () => {
    contactForm.reset();
    contactForm.hidden = false;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    formError.textContent = '';
    submitBtn.disabled = false;
    submitBtn.querySelector('span').textContent = 'Trimite';
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedBeforeModal) lastFocusedBeforeModal.focus();
    setTimeout(resetModal, 250);
  };

  openModalBtns.forEach((btn) => btn.addEventListener('click', openModal));
  closeModalBtns.forEach((btn) => btn.addEventListener('click', closeModal));
  modal.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal__backdrop')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.hidden && e.key === 'Escape') closeModal();
  });

  const validateForm = (data) => {
    if (!data.from_name.trim()) return 'Te rugăm să introduci numele tău.';
    if (!data.from_phone.trim()) return 'Te rugăm să introduci un număr de telefon.';
    if (!/^[\d\s+()-]{7,}$/.test(data.from_phone.trim())) return 'Numărul de telefon nu pare valid.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.from_email.trim())) return 'Te rugăm să introduci o adresă de email validă.';
    if (!data.message.trim()) return 'Te rugăm să descrii pe scurt proiectul tău.';
    return null;
  };

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData.entries());
    const errorMsg = validateForm(data);

    if (errorMsg) {
      formError.textContent = errorMsg;
      formError.hidden = false;
      return;
    }
    formError.hidden = true;

    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Se trimite...';

    try {
      if (isEmailJsConfigured) {
        await window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, data);
      } else {
        // EmailJS not configured yet — simulate the round trip
        // so the flow can still be reviewed end-to-end.
        await new Promise((resolve) => setTimeout(resolve, 700));
      }
      modalFormView.hidden = true;
      modalSuccessView.hidden = false;
    } catch (err) {
      formError.textContent = 'A apărut o eroare la trimitere. Te rugăm să încerci din nou sau să ne suni direct.';
      formError.hidden = false;
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'Trimite';
    }
  });
})();
