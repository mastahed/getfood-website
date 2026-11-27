lucide.createIcons();

// Register ScrollTrigger early
gsap.registerPlugin(ScrollTrigger);

// Mobile Menu Toggle
function toggleMenu() {
    const menu = document.getElementById('mobile-menu');
    const hamburger = document.getElementById('hamburger');
    menu.classList.toggle('open');
    hamburger.classList.toggle('open');
}

// Wire up handlers here (inline onclick attributes are blocked by the CSP)
document.getElementById('hamburger').addEventListener('click', toggleMenu);
document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
    link.addEventListener('click', toggleMenu);
});
document.getElementById('nav-logo').addEventListener('click', function () {
    window.location.href = 'index.html';
});

// Force scroll-to-top on refresh
window.history.scrollRestoration = "manual";
window.scrollTo(0, 0);

// Animate Hero Content
const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1.2 } });

// Hide elements initially to prevent flash of unstyled content
gsap.set('.hero-center-content, .phone-box', { opacity: 0 });

// 1. Reveal hero content header (zoom in then out)
tl.fromTo('.hero-center-content',
    { opacity: 0, scale: 0.8 },
    { opacity: 1, scale: 1.1, duration: 1 }
)
    .to('.hero-center-content', {
        scale: 1,
        duration: 0.8,
        ease: "power2.out"
    })
    // 2. Animate sequential phone scenes (1, 2, 3, 6, 5, 4) altogether during zoom out
    // Phone 1 (screen1): slides up
    .fromTo('.feature-hero [src*="screen1"]', { y: 300, opacity: 0 }, { y: 0, opacity: 1, clearProps: "all" }, "<")
    // Phone 2 (screen2): slides down
    .fromTo('.feature-hero [src*="screen2"]', { y: -100, opacity: 0 }, { y: 0, opacity: 1, clearProps: "all" }, "<")
    // Phone 3 (screen3): slides right
    .fromTo('.feature-hero [src*="screen3"]', { x: -300, opacity: 0 }, { x: 0, opacity: 1, clearProps: "all" }, "<")
    // Phone 6 (screen6): slides down
    .fromTo('.feature-hero [src*="screen6"]', { y: -100, opacity: 0 }, { y: 0, opacity: 1, clearProps: "all" }, "<")
    // Phone 5 (screen5): slides up
    .fromTo('.feature-hero [src*="screen5"]', { y: 300, opacity: 0 }, { y: 0, opacity: 1, clearProps: "all" }, "<")
    // Phone 4 (screen4): slides left
    .fromTo('.feature-hero [src*="screen4"]', { x: 300, opacity: 0 }, { x: 0, opacity: 1, clearProps: "all" }, "<");

// 3. Phone Stack Rotation in Prototype Section
const stackedPhones = gsap.utils.toArray('.stacked-phone');
if (stackedPhones.length > 0) {
    // Initial State Setup
    gsap.set(stackedPhones, { opacity: 0, xPercent: -50, y: 0, zIndex: 1 });
    gsap.set(stackedPhones[0], { opacity: 1, xPercent: -50, y: 0, zIndex: 2 });

    let currentIndex = 0;

    function rotatePhones() {
        const nextIndex = (currentIndex + 1) % stackedPhones.length;

        // Fade out current
        gsap.to(stackedPhones[currentIndex], {
            opacity: 0,
            duration: 0.8,
            ease: "power2.inOut",
            zIndex: 1
        });

        // Ensure next is positioned ready to fade in
        gsap.set(stackedPhones[nextIndex], { zIndex: 2 });

        // Fade in next
        gsap.to(stackedPhones[nextIndex], {
            opacity: 1,
            duration: 0.8,
            ease: "power2.inOut"
        });

        currentIndex = nextIndex;
    }

    // Rotate every 3 seconds
    setInterval(rotatePhones, 3000);
}

// 4. Scroll Animations

// 1. App Overview Text
gsap.from('.prototype-text h2, .prototype-text .highlight-desc, .prototype-text p', {
    scrollTrigger: {
        trigger: '.prototype-text',
        start: 'top 95%',
    },
    y: 50,
    opacity: 0,
    duration: 0.8,
    stagger: 0.15,
    ease: 'power3.out'
});

// 2. Three Column Process
gsap.from('.process-col', {
    scrollTrigger: {
        trigger: '.process-row',
        start: 'top 95%',
    },
    y: 60,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power3.out'
});

// 3. Convenience Header
gsap.from('.convenience-section .section-header > *', {
    scrollTrigger: {
        trigger: '.convenience-section',
        start: 'top 95%',
    },
    y: 40,
    opacity: 0,
    duration: 1,
    stagger: 0.1,
    ease: 'power3.out'
});

// 4. Convenience Grid Items
const convenienceCardsSelectors = [
    '.convenience-left',
    '.convenience-center-top',
    '.convenience-center-bottom',
    '.convenience-right'
];

convenienceCardsSelectors.forEach((card, i) => {
    let xOffset = 0;
    let yOffset = 50;

    if (card === '.convenience-left') {
        xOffset = -50;
        yOffset = 0;
    } else if (card === '.convenience-right') {
        xOffset = 50;
        yOffset = 0;
    }

    gsap.fromTo(card,
        {
            x: xOffset,
            y: yOffset,
            opacity: 0,
            visibility: 'hidden'
        },
        {
            scrollTrigger: {
                trigger: '#convenience-grid',
                start: 'top 95%',
            },
            x: 0,
            y: 0,
            opacity: 1,
            visibility: 'visible',
            duration: 1,
            delay: i * 0.15,
            ease: 'power3.out',
            overwrite: 'auto'
        }
    );
});

// 5. Key Features (Bento Grid)
gsap.fromTo('#key-features-grid .bento-card',
    {
        y: 60,
        opacity: 0,
        visibility: 'hidden'
    },
    {
        scrollTrigger: {
            trigger: '#key-features-grid',
            start: 'top 95%',
        },
        y: 0,
        opacity: 1,
        visibility: 'visible',
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        overwrite: 'auto'
    }
);

// 6. Privacy & Security Banner
gsap.fromTo('#privacy-section',
    {
        scale: 0.95,
        opacity: 0,
        visibility: 'hidden'
    },
    {
        scrollTrigger: {
            trigger: '#privacy-section',
            start: 'top 95%',
        },
        scale: 1,
        opacity: 1,
        visibility: 'visible',
        duration: 1,
        ease: 'power3.out',
        overwrite: 'auto'
    }
);


// 7. CTA Section (Formerly Developer Section)
const ctaTl = gsap.timeline({
    scrollTrigger: {
        trigger: '.dev-section',
        start: 'top 95%',
    }
});

ctaTl.fromTo('.dev-section',
    { opacity: 0, scale: 0.98, visibility: 'hidden' },
    { opacity: 1, scale: 1, visibility: 'visible', duration: 1, ease: 'power3.out', overwrite: 'auto' }
)
    .fromTo('.dev-left h1',
        { x: -30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
        "-=0.6"
    )
    .fromTo('.cta-logo-main',
        { y: 60, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.7)' },
        "-=0.6"
    )
    .fromTo('.cta-btns a',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power2.out' },
        "-=0.8"
    )
    .fromTo('.dev-section .ellipse-left, .dev-section .ellipse-right, .dev-section .ellipse-bottom-left',
        { opacity: 0 },
        { opacity: 0.65, duration: 1.5, stagger: 0.2 },
        "-=1"
    );

// Ensure ScrollTrigger is calculated after images/content load
window.addEventListener('load', () => {
    ScrollTrigger.refresh();
});
