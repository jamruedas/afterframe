(() => {
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav');
  const burger = document.querySelector('.burger');
  const header = document.querySelector('header');
  const navLinks = nav ? [...nav.querySelectorAll('a')] : [];

  /* =========================================================
     1. Mobile Navigation Menu
     ========================================================= */
  const setMenu = (open) => {
    if (!nav || !burger) return;
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  if (burger && nav) {
    burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));

    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        burger.focus();
      }
    });

    matchMedia('(min-width: 861px)').addEventListener('change', (e) => {
      if (e.matches) setMenu(false);
    });
  }

  /* =========================================================
     2. Floating Header Scroll State
     ========================================================= */
  if (header) {
    const onScroll = () => header.classList.toggle('sc', scrollY > 36);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* =========================================================
     3. Active Nav Highlight (Multi-section pages only)
     ========================================================= */
  const sections = [...document.querySelectorAll('main section[id]')];
  if (sections.length > 1 && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach((l) => l.classList.toggle('on', l.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px' }
    );
    sections.forEach((s) => sectionObserver.observe(s));
  }

  /* =========================================================
     4. Scroll Reveal + Automatic Grid Stagger
     ========================================================= */
  const revealEls = [...document.querySelectorAll('.reveal')];

  if (revealEls.length) {
    document.querySelectorAll('.grid3, .cols .col').forEach((group) => {
      group.querySelectorAll('.reveal').forEach((item, index) => {
        const delay = Math.min(index * 90, 360);
        item.dataset.revealDelay = String(delay);
        item.style.setProperty('--reveal-delay', `${delay}ms`);
      });
    });

    if (prefersReduced) {
      revealEls.forEach((el) => el.classList.add('in'));
    } else {
      document.documentElement.classList.add('js-anim');

      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target;
              const delay = Number(el.dataset.revealDelay || 0);
              el.classList.add('in');
              obs.unobserve(el);

              setTimeout(() => {
                el.style.removeProperty('--reveal-delay');
              }, delay + 700);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* =========================================================
     5. Full-Size Photo Viewer
     ========================================================= */
  const imageLightbox = document.querySelector('.image-lightbox');
  const lightboxImage = imageLightbox?.querySelector('img');
  const lightboxClose = imageLightbox?.querySelector('.lightbox-close');
  const lightboxPrevious = imageLightbox?.querySelector('.lightbox-prev');
  const lightboxNext = imageLightbox?.querySelector('.lightbox-next');
  const lightboxCount = imageLightbox?.querySelector('.lightbox-count');

  if (imageLightbox && lightboxImage && lightboxClose && lightboxPrevious && lightboxNext && lightboxCount) {
    let activeImage = null;
    let activeIndex = -1;
    let imageRequest = 0;
    const storyImages = [...document.querySelectorAll('.story-media img')];

    const animateImage = (direction) => {
      if (prefersReduced) return;

      const offset = direction > 0 ? 28 : -28;
      lightboxImage.animate(
        [
          { opacity: 0, transform: `translateX(${direction ? offset : 0}px) scale(0.98)` },
          { opacity: 1, transform: 'translateX(0) scale(1)' }
        ],
        { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    };

    const showImage = (index, direction) => {
      activeIndex = (index + storyImages.length) % storyImages.length;
      activeImage = storyImages[activeIndex];
      lightboxImage.alt = activeImage.alt;
      lightboxCount.textContent = `${activeIndex + 1} / ${storyImages.length}`;

      const request = ++imageRequest;
      const onImageReady = () => {
        lightboxImage.onload = null;
        if (request === imageRequest && imageLightbox.open) animateImage(direction);
      };

      lightboxImage.onload = onImageReady;
      lightboxImage.src = activeImage.currentSrc || activeImage.src;
      if (lightboxImage.complete && lightboxImage.naturalWidth) onImageReady();
    };

    const openImage = (image) => {
      imageLightbox.showModal();
      showImage(storyImages.indexOf(image), 0);
      lightboxClose.focus();
      if (!prefersReduced) {
        imageLightbox.animate(
          [
            { opacity: 0, transform: 'scale(0.985)' },
            { opacity: 1, transform: 'scale(1)' }
          ],
          { duration: 220, easing: 'ease-out' }
        );
      }
    };

    const moveImage = (direction) => showImage(activeIndex + direction, direction);

    storyImages.forEach((image) => {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', `View full-size image: ${image.alt}`);
      image.addEventListener('click', () => openImage(image));
      image.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openImage(image);
        }
      });
    });

    lightboxClose.addEventListener('click', () => imageLightbox.close());
    lightboxPrevious.addEventListener('click', () => moveImage(-1));
    lightboxNext.addEventListener('click', () => moveImage(1));
    imageLightbox.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        imageLightbox.close();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        moveImage(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        moveImage(1);
      }
    });
    imageLightbox.addEventListener('click', (event) => {
      if (event.target === imageLightbox) imageLightbox.close();
    });
    imageLightbox.addEventListener('close', () => {
      imageRequest += 1;
      lightboxImage.onload = null;
      lightboxImage.removeAttribute('src');
      lightboxImage.alt = '';
      lightboxCount.textContent = '';
      activeImage?.focus();
      activeImage = null;
      activeIndex = -1;
    });
  }

  /* =========================================================
     6. Smooth Page Transitions Between .html Files
     ========================================================= */
  const LEAVE_MS = 260;

  if (!prefersReduced) {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#')) return;

      const url = new URL(link.href, location.href);
      if (!['http:', 'https:', 'file:'].includes(url.protocol)) return;

      const sameOrigin = url.origin === location.origin;
      const samePage = url.pathname === location.pathname && url.search === location.search;

      if (sameOrigin && !samePage) {
        e.preventDefault();
        setMenu(false);
        document.body.classList.add('is-leaving');

        setTimeout(() => {
          location.href = url.href;
        }, LEAVE_MS);
      }
    });

    addEventListener('pageshow', () => {
      document.body.classList.remove('is-leaving');
    });
  }

  /* =========================================================
     7. Subtle Ambient Orb Parallax (Desktop Only)
     ========================================================= */
  const orbs = [...document.querySelectorAll('.ambient .orb')];
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (orbs.length && canHover && !prefersReduced) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const animateOrbs = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      orbs.forEach((orb, i) => {
        const depth = (i + 1) * 14;
        orb.style.transform = `translate3d(${(currentX * depth).toFixed(1)}px, ${(currentY * depth).toFixed(1)}px, 0)`;
      });

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = requestAnimationFrame(animateOrbs);
      } else {
        rafId = null;
      }
    };

    addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX / innerWidth - 0.5;
        targetY = e.clientY / innerHeight - 0.5;
        if (!rafId) rafId = requestAnimationFrame(animateOrbs);
      },
      { passive: true }
    );
  }

    /* =========================================================
     8. Google Sheets Booking Form (#f)
     ========================================================= */
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyhiCdLldq8rpk1I1HBHl4s1bJqx7G-JsxR5hTEsO9JHuaKRFq-rtRcayHbS5YiZ0-n/exec';
  const form = document.getElementById('f');
  const ok = document.getElementById('ok');

  if (form && ok) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Book now';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      ok.classList.remove('show', 'err');
      ok.textContent = '';

      const formData = new FormData(form);

      // Silently ignore spam bots that fill the hidden honeypot field
      if (formData.get('bot-field')) {
        form.reset();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const formBody = new URLSearchParams();
        formData.forEach((value, key) => {
          if (typeof value === 'string' && key !== 'bot-field') {
            formBody.append(key, value);
          }
        });

        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          body: formBody
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();

        if (!result.ok) {
          throw new Error(result.error || 'Submission failed');
        }

        form.reset();
        ok.textContent = "Thank you! Your inquiry has been sent. We'll be in touch soon.";
        ok.classList.add('show');
      } catch (error) {
        console.error('Booking submission failed:', error);
        ok.textContent = 'Something went wrong. Please try again or message us directly.';
        ok.classList.add('show', 'err');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });
  }
})();