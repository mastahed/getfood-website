    /* ============================================================
       YEAR
       ============================================================ */
       document.getElementById('year').textContent = new Date().getFullYear();

       /* ============================================================
          DETECT MOBILE
          ============================================================ */
       function isMobile() {
         return window.innerWidth <= 768;
       }
   
       /* ============================================================
          ACCORDION — mobile only
          ============================================================ */
       var toggles = document.querySelectorAll('.section-toggle');
   
       toggles.forEach(function (btn) {
         btn.addEventListener('click', function () {
           if (!isMobile()) return; // guard: do nothing on desktop
   
           var bodyId  = btn.getAttribute('aria-controls');
           var body    = document.getElementById(bodyId);
           var isOpen  = btn.getAttribute('aria-expanded') === 'true';
   
           // Close all others
           toggles.forEach(function (other) {
             if (other !== btn) {
               var otherId   = other.getAttribute('aria-controls');
               var otherBody = document.getElementById(otherId);
               other.setAttribute('aria-expanded', 'false');
               other.classList.remove('open');
               if (otherBody) otherBody.classList.remove('open');
             }
           });
   
           // Toggle this one
           btn.setAttribute('aria-expanded', !isOpen);
           btn.classList.toggle('open', !isOpen);
           body.classList.toggle('open', !isOpen);
   
           // Scroll to section after short delay for animation
           if (!isOpen) {
             setTimeout(function () {
               var section = btn.closest('.legal-section');
               if (section) {
                 var navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
                 var top  = section.getBoundingClientRect().top + window.pageYOffset - navH - 8;
                 window.scrollTo({ top: top, behavior: 'smooth' });
               }
             }, 80);
           }
         });
       });
   
       /* ============================================================
          READ PROGRESS + BACK TO TOP + TOC ACTIVE
          ============================================================ */
       var progress  = document.getElementById('readProgress');
       var backTop   = document.getElementById('backTop');
       var tocLinks  = document.querySelectorAll('.toc-list a');
       var sections  = document.querySelectorAll('.legal-section');
   
       window.addEventListener('scroll', function () {
         // Progress bar
         var scrollTop = window.scrollY;
         var docH      = document.documentElement.scrollHeight - window.innerHeight;
         progress.style.width = (docH > 0 ? (scrollTop / docH) * 100 : 0) + '%';
   
         // Back to top
         backTop.classList.toggle('visible', scrollTop > 300);
   
         // TOC active (desktop only)
         if (!isMobile()) {
           var navH    = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
           var current = '';
           sections.forEach(function (sec) {
             if (sec.offsetTop <= scrollTop + navH + 32) {
               current = sec.id;
             }
           });
           tocLinks.forEach(function (link) {
             link.classList.toggle('active', link.getAttribute('href') === '#' + current);
           });
         }
       });
   
       backTop.addEventListener('click', function () {
         window.scrollTo({ top: 0, behavior: 'smooth' });
       });
   
       /* ============================================================
          TOC CLICK — desktop smooth scroll with offset
          ============================================================ */
       tocLinks.forEach(function (link) {
         link.addEventListener('click', function (e) {
           e.preventDefault();
           var target = document.querySelector(link.getAttribute('href'));
           if (!target) return;
           var navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
           window.scrollTo({ top: target.offsetTop - navH - 16, behavior: 'smooth' });
         });
       });
   
       /* ============================================================
          RESET accordion state on resize back to desktop
          ============================================================ */
       window.addEventListener('resize', function () {
         if (!isMobile()) {
           toggles.forEach(function (btn) {
             var bodyId = btn.getAttribute('aria-controls');
             var body   = document.getElementById(bodyId);
             btn.setAttribute('aria-expanded', 'false');
             btn.classList.remove('open');
             if (body) body.classList.remove('open');
           });
         }
       });
/* ============================================================
   CROSS-REFERENCE LINKS — on mobile, open the target section
   ============================================================ */
document.querySelectorAll('a.ref-link, .legal-intro a[href^="#"]').forEach(function (link) {
  link.addEventListener('click', function (e) {
    var target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    var navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
    var btn = target.querySelector('.section-toggle');
    if (window.innerWidth <= 768 && btn && btn.getAttribute('aria-expanded') !== 'true') {
      btn.click(); // opens the section and scrolls to it
      return;
    }
    window.scrollTo({ top: target.offsetTop - navH - 16, behavior: 'smooth' });
  });
});
