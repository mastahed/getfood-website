// Force scroll to top on every page load/refresh (moved from an inline <script> for the CSP)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// Logo click → back to top (replaces inline onclick, which the CSP blocks)
document.getElementById('nav-logo').addEventListener('click', function () {
  window.scrollTo(0, 0);
});

(function () {
  document.body.style.overflowY = 'scroll';
  document.body.style.pointerEvents = 'none';
  const overlay = document.getElementById('intro-overlay');
  overlay.style.pointerEvents = 'all';

  const line = overlay.querySelector('.intro-line');
  const overlayWrap = document.getElementById('overlay-words');
  const owLogo = document.getElementById('ow-logo');
  const owGet = document.getElementById('ow-get');
  const owGetGroup = document.getElementById('ow-get-group');
  const owFood = document.getElementById('ow-food-group');
  const hwGet = document.getElementById('hw-get');
  const hwGetMobile = document.getElementById('hw-get-mobile');
  const hwLogo = document.getElementById('hw-logo');
  const hwGetGroup = document.getElementById('hw-get-group');
  const hwFood = document.getElementById('hw-food-group');

  // Detect mobile: vertical animation on ≤768px
  const isMobile = window.innerWidth <= 768;

  gsap.set('nav', { autoAlpha: 0, y: -30 });
  gsap.set(['.hero img.hero-logo', '.hero h1', '.hero p', '.hero-btn-group'], { autoAlpha: 0, y: -24 });
  gsap.set('.phone-wrap', { autoAlpha: 0 });
  gsap.set([hwGetGroup, hwFood], { autoAlpha: 0 });
  gsap.set(overlayWrap, { yPercent: -50 });

  if (isMobile) {
    // Mobile: GET slides from top, FOOD from bottom, line is horizontal
    line.classList.add('mobile-horizontal');
    gsap.set(owGetGroup, { y: -300, x: 0 });
    gsap.set(owFood, { y: 300, x: 0 });
  } else {
    // Desktop: GET from right, FOOD from left (horizontal)
    gsap.set(owGetGroup, { x: '105%' });
    gsap.set(owFood, { x: '-105%' });
  }

  function getDropY() {
    const tlRect = document.getElementById('hero-text-layer').getBoundingClientRect();
    const tlCY = tlRect.top + tlRect.height / 2;
    const owRect = overlayWrap.getBoundingClientRect();
    const owCY = owRect.top + owRect.height / 2;
    return tlCY - owCY;
  }

  const tl = gsap.timeline();

  if (isMobile) {
    // Mobile: horizontal line grows in width, words slide vertically
    tl.to(line, { width: '40vw', duration: 0.6, ease: 'power2.out' });
    tl.to(owGetGroup, { y: '0%', duration: 0.55, ease: 'power3.inOut' }, '+=0.15');
    tl.to(owFood, { y: '0%', duration: 0.55, ease: 'power3.inOut' }, '<');
    tl.to({}, { duration: 0.2 });
    tl.to(line, { width: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in' });
  } else {
    // Desktop: vertical line grows, words slide horizontally
    tl.to(line, { height: '22vh', duration: 0.6, ease: 'power2.out' });
    tl.to(owGetGroup, { x: '0%', duration: 0.6, ease: 'power3.inOut' }, '+=0.2');
    tl.to(owFood, { x: '0%', duration: 0.6, ease: 'power3.inOut' }, '<');
    tl.to({}, { duration: 0.2 });
    tl.to(line, { height: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in' });
  }

  tl.addLabel('dropStart');
  tl.add(function () {
    // Fade out the white overlay
    gsap.to(overlay, {
      autoAlpha: 0, duration: 0.4, ease: 'power2.inOut',
      onComplete: function () {
        overlay.remove();
        document.body.style.overflowY = '';
        document.body.style.pointerEvents = '';
      }
    });

    if (isMobile) {
      // Mobile: overlay words just fade out — hw elements stay hidden
      // They will be revealed scroll-driven when body goes dark (see load handler)
      gsap.to(overlayWrap, {
        autoAlpha: 0, duration: 0.4, ease: 'power2.in',
        onComplete: function () {
          overlayWrap.remove();
        }
      });
    } else {
      // Desktop: drop the words down to where the hero-text-layer is
      const dropY = getDropY();
      gsap.to(overlayWrap, { y: dropY, duration: 1.6, ease: 'power2.inOut' });
      gsap.to(owGetGroup, { filter: 'brightness(0) invert(1)', duration: 0.4, delay: 1.2, ease: 'power2.inOut' });
      gsap.to(overlayWrap, {
        autoAlpha: 0, duration: 0.3, delay: 1.3, ease: 'power2.in',
        onComplete: function () {
          gsap.set(hwGetGroup, { autoAlpha: 1, filter: 'brightness(0) invert(1)' });
          gsap.set(hwFood, { autoAlpha: 1 });
          overlayWrap.remove();
        }
      });
    }
  });
  tl.to('nav', { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 'dropStart');
  tl.to(['.hero img.hero-logo', '.hero h1', '.hero p', '.hero-btn-group'], {
    autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.3, ease: 'power2.out'
  }, 'dropStart+=0.9');
  tl.to('.phone-wrap', { autoAlpha: 1, duration: 0.8, ease: 'power2.out' }, 'dropStart+=0.2');
})();

// ── Hamburger Menu ──
(function () {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function openMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    if (mobileMenu.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  document.querySelector('.mobile-cta').addEventListener('click', closeMenu);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
})();

gsap.registerPlugin(ScrollTrigger);

window.addEventListener('load', function () {

  // Declare mobile check at top so all phases can reference it
  const isMobileScroll = window.matchMedia('(max-width: 768px)').matches;

  const hwGet = document.getElementById('hw-get');
  const hwGetMobile = document.getElementById('hw-get-mobile');
  const hwFood = document.getElementById('hw-food-group');
  const coverWrap = document.querySelector('.phone-cover-wrap');
  const playOverlay = document.getElementById('play-btn-overlay');
  const hwLogo = document.getElementById('hw-logo');
  const hwGetGroup = document.getElementById('hw-get-group');
  const spreadPx = 165;
  const YT_ID = '_CIX1RvYjM8';

  gsap.set(playOverlay, { autoAlpha: 0 });
  gsap.set([hwGetGroup, hwGetMobile, hwFood], { autoAlpha: 0 }); // Ensure clean starting state for reveal

  // ── Logos section: GSAP owns visibility — scrub animates it in/out reversibly ──

  // ── Background transition: Light to Dark ──
  // Desktop: starts darkening as soon as phone section enters viewport from below
  // Mobile: only darkens WHEN the phone is centered (avoids premature gray hero)
  if (!isMobileScroll) {
    gsap.to('body', {
      backgroundColor: '#0a0a0a', color: '#f5f5f0', ease: 'none',
      scrollTrigger: { trigger: '.phone-pin-section', start: 'top bottom', end: 'top center', scrub: true }
    });
    gsap.to('.nav-links a', {
      color: '#888', ease: 'none',
      scrollTrigger: { trigger: '.phone-pin-section', start: 'top bottom', end: 'top center', scrub: true }
    });
    gsap.to('.hero-text-layer', {
      color: '#f5f5f0', ease: 'none',
      scrollTrigger: { trigger: '.phone-pin-section', start: 'top bottom', end: 'top center', scrub: true }
    });
    gsap.to('.btn-black', {
      backgroundColor: '#fff', color: '#000', borderColor: '#fff', ease: 'none',
      scrollTrigger: { trigger: '.phone-pin-section', start: 'top bottom', end: 'top center', scrub: true }
    });
    gsap.to('.btn-icon', {
      filter: 'invert(1)', ease: 'none',
      scrollTrigger: { trigger: '.phone-pin-section', start: 'top bottom', end: 'top center', scrub: true }
    });
    // Mobile transitions are now consolidated inside the main pinned timeline below
    // to ensure the exact sequence: Pin -> Black -> Rise -> Reveal.
  } // End isMobileScroll check (desktop triggers follow)

  if (!isMobileScroll) {
    // Desktop: darkening starts as soon as section enters
    gsap.to('body', {
      backgroundColor: '#0a0a0a', color: '#f5f5f0', ease: 'none',
      scrollTrigger: { trigger: '.phone-pin-section', start: 'top bottom', end: 'top center', scrub: true }
    });
    // ... (rest of desktop logic remains same)
  }

  // ── Phase A: GetFood spreads (no pin) — DESKTOP ONLY ──
  // On mobile the hero-text-layer is already vertically stacked; no x-spread needed
  if (!isMobileScroll) {
    gsap.timeline({
      scrollTrigger: {
        trigger: '.phone-pin-section', start: 'top bottom', end: 'top top',
        scrub: true,
        invalidateOnRefresh: true
      }
    })
      .to(hwGetGroup, { x: -spreadPx, ease: 'none', overwrite: 'auto' }, 0)
      .to(hwFood, { x: spreadPx, ease: 'none', overwrite: 'auto' }, 0);
  }

  // ── Phases B–D: Mobile = no-pin scroll-driven | Desktop = pinned ──
  let btnVisible = false;
  gsap.set('.logos-section', { y: 200, autoAlpha: 0 });

  if (isMobileScroll) {
    // --- MOBILE: Pinned Sequence (Scroll -> Cover -> Play -> Rise -> Reveal) ---
    gsap.timeline({
      scrollTrigger: {
        trigger: '.phone-pin-section',
        start: 'top top',
        end: '+=1800',
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true
      }
    })
      // Phase 1: Background Darkens + Logo Inversion (0.0 - 0.2)
      .to('body', { backgroundColor: '#0a0a0a', color: '#f5f5f0', duration: 0.2 }, 0)
      .to('.hero-text-layer', { color: '#f5f5f0', duration: 0.2 }, 0)

      // Phase 2: Cover Slides Up (0.0 - 0.4)
      .to(coverWrap, { yPercent: -100, ease: 'none', duration: 0.4 }, 0)

      // Phase 3: Play Button revealed as phone centers (0.4 - 0.6)
      .to(playOverlay, { autoAlpha: 1, duration: 0.2 }, 0.4)

      // Phase 4: Phone Rises (0.4 - 0.8)
      .to('.phone-wrap', { y: -300, ease: 'none', duration: 0.4 }, 0.4)

      // Phase 5: Background Imagery Reveals AFTER phone rises (0.8 - 1.1)
      .to(hwGetGroup, {
        autoAlpha: 1,
        filter: 'brightness(0) invert(1)',
        y: -50,
        ease: 'power2.out',
        duration: 0.3
      }, 0.8)
      .to(hwGetMobile, {
        autoAlpha: 1,
        filter: 'brightness(0) invert(1)',
        ease: 'power2.out',
        duration: 0.3
      }, 0.8)
      .to(hwFood, {
        autoAlpha: 1,
        y: -50,
        ease: 'power2.out',
        duration: 0.3
      }, 0.8)
      .to('.logos-section', { y: -200, autoAlpha: 1, ease: 'none', duration: 0.3 }, 0.9)

      // Phase 6: Prepare transition to next section (White bg)
      .to('body', { backgroundColor: '#ffffff', color: '#111111', duration: 0.3 }, 1.4)
      .to([hwGetGroup, hwGetMobile], { filter: 'brightness(0)', duration: 0.3 }, 1.4);

  } else {
    // ─── DESKTOP: original pinned timeline ───
    ScrollTrigger.create({
      trigger: '.phone-pin-section',
      start: 'top top',
      end: '+=1800',
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true
    });

    gsap.timeline({
      scrollTrigger: {
        trigger: '.phone-pin-section',
        start: 'top top',
        end: '+=1800',
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: self => {
          const p = self.progress;
          const shouldShow = p >= 0.40 && p <= 0.70;
          if (shouldShow && !btnVisible) {
            btnVisible = true;
            gsap.to(playOverlay, { autoAlpha: 1, duration: 0.35, overwrite: true });
          } else if (!shouldShow && btnVisible) {
            btnVisible = false;
            gsap.to(playOverlay, { autoAlpha: 0, duration: 0.25, overwrite: true });
          }
        }
      }
    })
      .to(coverWrap, { yPercent: -100, ease: 'power2.inOut', duration: 0.40 })
      .to({}, { duration: 0.30 }, '>')
      .to('.phone-wrap', { y: -1200, ease: 'none', duration: 0.40, overwrite: 'auto' }, '>')
      .to(hwGetGroup, { x: 0, y: -150, ease: 'none', duration: 0.40, overwrite: 'auto' }, '<')
      .to(hwFood, { x: 0, y: -150, ease: 'none', duration: 0.40, overwrite: 'auto' }, '<')
      .to('.logos-section', { y: -280, autoAlpha: 1, ease: 'none', duration: 0.40 }, '<')
      .to('body', { backgroundColor: '#ffffff', color: '#111111', duration: 0.25 }, '>')
      .to(hwGetGroup, { filter: 'brightness(0)', duration: 0.25, overwrite: 'auto' }, '<');
  }

  // ══════════════════════════════════════════════════════
  // SERVICES — Scroll-driven fade up animations
  // ══════════════════════════════════════════════════════

  // ── Header reveal ──
  gsap.set('.services-right', { autoAlpha: 0, x: 40 });
  ScrollTrigger.create({
    trigger: '.services-container',
    start: 'top 75%',
    onEnter: () => gsap.to('.services-right', { autoAlpha: 1, x: 0, duration: 0.8, ease: 'power3.out' })
  });

  // ── Service Cards staggered reveal ──
  const serviceCards = gsap.utils.toArray('.service-card');

  ScrollTrigger.batch(serviceCards, {
    start: 'top 85%',
    onEnter: batch => {
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power3.out',
        overwrite: true
      });
    },
    onLeaveBack: batch => {
      gsap.to(batch, {
        autoAlpha: 0,
        y: 40,
        duration: 0.4,
        ease: 'power2.in',
        overwrite: true
      });
    }
  });

  // ══════════════════════════════════════════════════════
  // STATS — Scroll-driven fade up animations
  // ══════════════════════════════════════════════════════

  // ── Container reveal ──
  gsap.set('.stats-left', { autoAlpha: 0, x: -40 });
  ScrollTrigger.create({
    trigger: '.stats-container',
    start: 'top 75%',
    onEnter: () => gsap.to('.stats-left', { autoAlpha: 1, x: 0, duration: 0.8, ease: 'power3.out' })
  });

  // ── Stat Cells staggered reveal ──
  const statCells = gsap.utils.toArray('.stat-cell');

  ScrollTrigger.batch(statCells, {
    start: 'top 85%',
    onEnter: batch => {
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power3.out',
        overwrite: true
      });
    },
    onLeaveBack: batch => {
      gsap.to(batch, {
        autoAlpha: 0,
        y: 40,
        duration: 0.4,
        ease: 'power2.in',
        overwrite: true
      });
    }
  });

  // ── About Section background transition (White to Grayish) ──
  gsap.to('#about-section', {
    backgroundColor: '#f6f6f6',
    scrollTrigger: {
      trigger: '#about-section',
      start: 'top 80%',
      end: 'top 20%',
      scrub: true,
      invalidateOnRefresh: true
    }
  });

  // ── About Content & Visual: Reversible Reveal (Up and Down) ──
  gsap.from(['.about-content', '.about-visual'], {
    y: 40,
    stagger: 0.1,
    scrollTrigger: {
      trigger: '.about-grid',
      start: 'top 95%',
      end: 'top 30%',
      scrub: 1,
      invalidateOnRefresh: true
    }
  });

  // ── About Feature Cards: Reversible Reveal ──
  gsap.from('.about-feat-card', {
    y: 30,
    stagger: 0.1,
    scrollTrigger: {
      trigger: '.about-features-section',
      start: 'top 98%',
      end: 'top 60%',
      scrub: 1,
      invalidateOnRefresh: true
    }
  });

  // ══════════════════════════════════════════════════════
  // HOW IT WORKS — Dynamic Spaghetti Thread
  // ══════════════════════════════════════════════════════
  (function () {
    const zigzag = document.querySelector('.hiw-zigzag');
    const progressPath = document.querySelector('#hiw-progress-path');
    const spaghettiSvg = document.querySelector('#hiw-spaghetti-svg');

    function updatePath() {
      if (!zigzag || !progressPath) return 0;

      const dots = document.querySelectorAll('.hiw-dot');
      const containerRect = zigzag.getBoundingClientRect();
      const svgWidth = 140;
      const centerX = svgWidth / 2;
      const totalHeight = zigzag.offsetHeight;

      spaghettiSvg.setAttribute('viewBox', `0 0 ${svgWidth} ${totalHeight}`);

      let pathD = `M ${centerX} 0`;
      let lastY = 0;

      dots.forEach((dot, i) => {
        const dotRect = dot.getBoundingClientRect();
        const dotCenterY = dotRect.top + dotRect.height / 2 - containerRect.top;
        const midY = (dotCenterY + lastY) / 2;
        const curveWidth = i % 2 === 0 ? 45 : -45; // Alternating curve
        pathD += ` Q ${centerX + curveWidth} ${midY} ${centerX} ${dotCenterY}`;
        lastY = dotCenterY;
      });

      pathD += ` Q ${centerX - 45} ${(totalHeight + lastY) / 2} ${centerX} ${totalHeight}`;
      progressPath.setAttribute('d', pathD);

      const length = progressPath.getTotalLength();
      progressPath.style.strokeDasharray = length;
      return length;
    }

    if (zigzag) {
      // Initialize path but keep it hidden via strokeDashoffset
      const initialLength = updatePath();
      gsap.set(progressPath, {
        strokeDashoffset: initialLength,
        visibility: 'visible'
      });

      // Draw on scroll
      gsap.to(progressPath, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hiw-zigzag',
          start: 'top 20%',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: () => {
            updatePath();
          }
        }
      });

      window.addEventListener('resize', () => {
        updatePath();
        ScrollTrigger.refresh();
      });

      // Steps reveal
      const hiwSteps = gsap.utils.toArray('.hiw-step');
      hiwSteps.forEach((step, i) => {
        const dot = step.querySelector('.hiw-dot');
        const content = step.querySelector('.hiw-step-content');
        const isEven = i % 2 !== 0;
        const startX = isMobileScroll ? 120 : (isEven ? -120 : 120);

        gsap.set(content, { autoAlpha: 0, x: startX, scale: 0.95 });

        ScrollTrigger.create({
          trigger: step,
          start: 'top 75%',
          onEnter: () => {
            dot.classList.add('active');
            gsap.to(content, { autoAlpha: 1, x: 0, scale: 1, duration: 0.8, ease: 'power3.out' });
          },
          onLeaveBack: () => {
            dot.classList.remove('active');
            gsap.to(content, { autoAlpha: 0, x: startX, scale: 0.95, duration: 0.5, ease: 'power2.in' });
          }
        });
      });
    }
  })();

  // ── Pricing Section staggered reveal ──
  const priceCards = gsap.utils.toArray('.price-card');
  const posBanner = document.querySelector('.pos-rental-banner');

  gsap.set(priceCards, { autoAlpha: 0, y: 40 });
  gsap.set(posBanner, { autoAlpha: 0, scale: 0.95 });

  ScrollTrigger.batch(priceCards, {
    start: 'top 85%',
    onEnter: batch => {
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out',
        overwrite: true
      });
    },
    onLeaveBack: batch => {
      gsap.to(batch, {
        autoAlpha: 0,
        y: 40,
        duration: 0.4,
        ease: 'power2.in',
        overwrite: true
      });
    }
  });

  ScrollTrigger.create({
    trigger: posBanner,
    start: 'top 95%',
    onEnter: () => gsap.to(posBanner, { autoAlpha: 1, scale: 1, duration: 1, ease: 'back.out(1.7)' }),
    onLeaveBack: () => gsap.to(posBanner, { autoAlpha: 0, scale: 0.95, duration: 0.5, ease: 'power2.in' })
  });

  // ── CTA Phone Animation loop ──
  const ctaScreens = gsap.utils.toArray('.cta-screen-img');
  if (ctaScreens.length > 0) {
    gsap.set(ctaScreens[0], { opacity: 1 }); // Start with the first one visible

    const ctaTl = gsap.timeline({ repeat: -1 });
    ctaTl.to(ctaScreens[0], { opacity: 0, duration: 1.5, ease: 'power2.inOut' }, '+=3')
      .to(ctaScreens[1], { opacity: 1, duration: 1.5, ease: 'power2.inOut' }, '<')
      .to(ctaScreens[1], { opacity: 0, duration: 1.5, ease: 'power2.inOut' }, '+=3')
      .to(ctaScreens[0], { opacity: 1, duration: 1.5, ease: 'power2.inOut' }, '<');
  }

  // ── YouTube modal ──
  const modal = document.getElementById('yt-modal');
  const frame = document.getElementById('yt-frame');
  const closeBtn = document.getElementById('yt-close');
  const playBtn = document.getElementById('play-btn');

  function openModal() {
    frame.src = `https://www.youtube-nocookie.com/embed/${YT_ID}?autoplay=1&rel=0&playsinline=1&origin=${encodeURIComponent(location.origin)}`;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    frame.src = '';
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  playBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  // ── Testimonials Show More ──
  (function () {
    const btn = document.getElementById('show-more-testimonials');
    const hiddenCards = document.querySelectorAll('.testi-card.testi-hidden');
    let expanded = false;

    if (btn && hiddenCards.length > 0) {
      btn.addEventListener('click', function () {
        expanded = !expanded;

        if (expanded) {
          // Show cards
          gsap.set(hiddenCards, { display: 'flex' });
          gsap.to(hiddenCards, {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            onComplete: () => ScrollTrigger.refresh()
          });
          btn.textContent = 'Show Less';
        } else {
          // Hide cards
          gsap.to(hiddenCards, {
            autoAlpha: 0,
            y: 20,
            duration: 0.4,
            stagger: { each: 0.05, from: 'end' },
            ease: 'power2.in',
            onComplete: () => {
              gsap.set(hiddenCards, { display: 'none' });
              ScrollTrigger.refresh();
              // Optional: scroll back to testimonials top if they are far down
              btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
          btn.textContent = 'Show More';
        }
      });
    }
  })();
});