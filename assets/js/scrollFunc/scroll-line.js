(function () {
  "use strict";

  var svgEl, pathEl, glowEl, dotEl;
  var totalLength  = 0;
  var isMobile     = false;
  var waypoints    = [];      // { el, progressMin, progressMax } — set at build time, zero DOM reads per tick
  var activeEl     = null;

  // rAF throttle state
  var rafPending   = false;
  var lastProgress = -1;      // skip redraw if progress didn't change
  var lastDotCx    = null;    // skip setAttribute if dot didn't move
  var lastDotCy    = null;

  var HOVER_CLASS = "scroll-line-hover";
  var HOVER_BAND  = 0.04;     // ±4% of total scroll progress = hover window around each waypoint

  var SELECTORS_DESKTOP = [
    ".hero-content h1",
    ".hero-img",
    ".marquee",
    ".service-section .row > div:nth-child(1) .single-service",
    ".service-section .row > div:nth-child(2) .single-service",
    ".service-section .row > div:nth-child(3) .single-service",
    ".service-section .row > div:nth-child(4) .single-service",
    ".service-section .row > div:nth-child(5) .single-service",
    ".service-section .row > div:nth-child(6) .single-service",
    ".delivery-section .delivery-content .section-title",
    ".delivery-section .delivery-img",
    "#about .about-img",
    "#about .about-content",
    "#how .delivery-content",
    "#how .delivery-img",
    "#received .about-img",
    "#received .about-content",
    ".footer .footer-widget:first-child",
    ".footer .footer-social",
  ];

  var SELECTORS_MOBILE = [
    ".hero-content h1",
    ".hero-img",
    ".marquee",
    ".service-section .row > div:nth-child(1) .single-service",
    ".service-section .row > div:nth-child(2) .single-service",
    ".service-section .row > div:nth-child(3) .single-service",
    ".service-section .row > div:nth-child(4) .single-service",
    ".service-section .row > div:nth-child(5) .single-service",
    ".service-section .row > div:nth-child(6) .single-service",
    ".delivery-section .section-title h1",
    ".delivery-section .delivery-img",
    "#about .about-img",
    "#about .section-title h1",
    "#how .section-title h1",
    "#how .delivery-img",
    "#received .about-img",
    "#received .section-title h1",
    ".footer-widget:first-child",
    ".footer-social",
  ];

  var CARD_MAP = {
    ".service-section .row > div:nth-child(1) .single-service": ".service-section .row > div:nth-child(1) .single-service",
    ".service-section .row > div:nth-child(2) .single-service": ".service-section .row > div:nth-child(2) .single-service",
    ".service-section .row > div:nth-child(3) .single-service": ".service-section .row > div:nth-child(3) .single-service",
    ".service-section .row > div:nth-child(4) .single-service": ".service-section .row > div:nth-child(4) .single-service",
    ".service-section .row > div:nth-child(5) .single-service": ".service-section .row > div:nth-child(5) .single-service",
    ".service-section .row > div:nth-child(6) .single-service": ".service-section .row > div:nth-child(6) .single-service",
    ".delivery-section .delivery-content .section-title":        ".delivery-section",
    ".delivery-section .delivery-img":                           ".delivery-section",
    ".delivery-section .section-title h1":                       ".delivery-section",
    "#about .about-img":                                         "#about",
    "#about .about-content":                                     "#about",
    "#about .section-title h1":                                  "#about",
    "#how .delivery-content":                                    "#how",
    "#how .delivery-img":                                        "#how",
    "#how .section-title h1":                                    "#how",
    "#received .about-img":                                      "#received",
    "#received .about-content":                                  "#received",
    "#received .section-title h1":                               "#received",
  };

  function checkMobile() {
    isMobile = window.innerWidth <= 768;
  }

  /* ============================================================
     MEASURE WAYPOINTS
     Stores scroll progress (0-1) for each waypoint at build time.
     No DOM reads needed during scroll — just number comparisons.
     ============================================================ */
  function measureWaypoints() {
    var selectors   = isMobile ? SELECTORS_MOBILE : SELECTORS_DESKTOP;
    var pts         = [];
    var vw          = window.innerWidth;
    var pageScrollY = window.scrollY || window.pageYOffset || 0;
    var maxScroll   = document.documentElement.scrollHeight - window.innerHeight;

    selectors.forEach(function (sel, i) {
      var el = document.querySelector(sel);
      if (!el) return;

      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;

      var cx = r.left + r.width  / 2;
      var cy = r.top  + r.height / 2 + pageScrollY;

      var maxAmp = isMobile ? 55 : 160;
      var amp    = (isMobile ? 30 : 70) + (i % 3) * (isMobile ? 12 : 45);
      amp = Math.min(amp, maxAmp);

      var lean  = (i % 2 === 0 ? -1 : 1) * amp;
      var extra = Math.sin(i * 2.399) * (isMobile ? 20 : 50);
      var x     = cx + lean + extra;
      var pad   = isMobile ? 24 : 60;
      x = Math.max(pad, Math.min(vw - pad, x));

      // Pre-compute scroll progress for this element's vertical center
      // This is the core optimization: progress = pure math, zero DOM reads per tick
      var elProgress = maxScroll > 0 ? Math.min(1, Math.max(0, (cy - window.innerHeight * 0.5) / maxScroll)) : 0;

      var cardSel = CARD_MAP[sel];
      var cardEl  = cardSel ? document.querySelector(cardSel) : el;

      pts.push({
        x:           x,
        y:           cy,
        el:          cardEl,
        progress:    elProgress,
        progressMin: elProgress - HOVER_BAND,
        progressMax: elProgress + HOVER_BAND,
      });
    });

    return pts;
  }

  function buildPathD(pts) {
    if (pts.length < 2) return "";
    var tension = isMobile ? 0.4 : 0.5;
    var d = "M " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(i - 1, 0)];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[Math.min(i + 2, pts.length - 1)];
      d += " C " +
        (p1.x + (p2.x - p0.x) * tension).toFixed(1) + " " +
        (p1.y + (p2.y - p0.y) * tension).toFixed(1) + ", " +
        (p2.x - (p3.x - p1.x) * tension).toFixed(1) + " " +
        (p2.y - (p3.y - p1.y) * tension).toFixed(1) + ", " +
        p2.x.toFixed(1) + " " + p2.y.toFixed(1);
    }
    return d;
  }

  /* ============================================================
     HOVER — pure number comparison, zero DOM reads
     Finds which waypoint's progress window contains current progress
     ============================================================ */
  function clearHover() {
    if (activeEl) { activeEl.classList.remove(HOVER_CLASS); activeEl = null; }
  }

  function updateHover(progress) {
    var matched = null;
    for (var i = 0; i < waypoints.length; i++) {
      var wp = waypoints[i];
      if (!wp.el) continue;
      if (progress >= wp.progressMin && progress <= wp.progressMax) {
        matched = wp.el;
        break;
      }
    }
    if (matched !== activeEl) {
      clearHover();
      if (matched) { matched.classList.add(HOVER_CLASS); activeEl = matched; }
    }
  }

  /* ============================================================
     DRAW — called inside rAF, safe to do layout reads here
     ============================================================ */
  function draw() {
    rafPending = false;
    if (!pathEl || totalLength === 0) return;

    var scrollY   = window.scrollY || window.pageYOffset || 0;
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var progress  = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

    // Skip if progress didn't change enough to matter (saves work on tiny scroll jitter)
    if (Math.abs(progress - lastProgress) < 0.0005) return;
    lastProgress = progress;

    var drawn  = totalLength * progress;
    var offset = totalLength - drawn;

    pathEl.style.strokeDashoffset = offset;
    glowEl.style.strokeDashoffset = offset;

    // Only update dot attributes if position actually changed
    if (drawn > 0) {
      var pt   = pathEl.getPointAtLength(drawn);
      var cx   = pt.x.toFixed(1);
      var cy   = pt.y.toFixed(1);
      var show = progress > 0.006 && progress < 0.996;

      if (cx !== lastDotCx) { dotEl.setAttribute("cx", cx); lastDotCx = cx; }
      if (cy !== lastDotCy) { dotEl.setAttribute("cy", cy); lastDotCy = cy; }
      dotEl.style.opacity = show ? "1" : "0";
    }

    // Hover: pure number comparison — no DOM reads
    updateHover(progress);
  }

  /* ============================================================
     SCROLL HANDLER — schedules a single rAF per frame
     No matter how many scroll events fire between frames,
     draw() only runs once per paint cycle.
     ============================================================ */
  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(draw);
  }

  window.addEventListener("scroll", onScroll, { passive: true });

  /* ============================================================
     BUILD SVG
     ============================================================ */
  function buildSVG() {
    checkMobile();

    var old = document.getElementById("scroll-line-svg");
    if (old) old.remove();

    clearHover();
    pathEl = null; glowEl = null; dotEl = null;
    totalLength = 0; waypoints = [];
    lastProgress = -1; lastDotCx = null; lastDotCy = null;

    var pts = measureWaypoints();
    if (pts.length < 2) return;

    waypoints = pts;

    var W = Math.max(document.documentElement.scrollWidth, window.innerWidth);
    var H = Math.max(document.documentElement.scrollHeight, 1000);
    var d = buildPathD(pts);

    var strokeW     = isMobile ? 2.5 : 4;
    var glowW       = isMobile ? 6   : 10;
    var dotR        = isMobile ? 5   : 7;
    var glowOpacity = isMobile ? 0.14 : 0.18;
    var NS          = "http://www.w3.org/2000/svg";

    svgEl = document.createElementNS(NS, "svg");
    svgEl.id = "scroll-line-svg";
    svgEl.setAttribute("aria-hidden", "true");
    svgEl.setAttribute("viewBox", "0 0 " + W + " " + H);
    svgEl.style.position      = "absolute";
    svgEl.style.top           = "0";
    svgEl.style.left          = "0";
    svgEl.style.width         = W + "px";
    svgEl.style.height        = H + "px";
    svgEl.style.pointerEvents = "none";
    svgEl.style.zIndex        = "0";
    svgEl.style.overflow      = "visible";

    var defs = document.createElementNS(NS, "defs");
    var grad = document.createElementNS(NS, "linearGradient");
    grad.id = "slg";
    grad.setAttribute("gradientUnits", "userSpaceOnUse");
    grad.setAttribute("x1", "0"); grad.setAttribute("x2", "0");
    grad.setAttribute("y1", String(pts[0].y));
    grad.setAttribute("y2", String(pts[pts.length - 1].y));
    [[0,"#d1333a",1],[0.35,"#ff6b35",0.9],[0.7,"#d1333a",0.85],[1,"#a8252b",0.7]]
      .forEach(function (s) {
        var stop = document.createElementNS(NS, "stop");
        stop.setAttribute("offset",       String(s[0]));
        stop.setAttribute("stop-color",   s[1]);
        stop.setAttribute("stop-opacity", String(s[2]));
        grad.appendChild(stop);
      });
    defs.appendChild(grad);
    svgEl.appendChild(defs);

    glowEl = document.createElementNS(NS, "path");
    glowEl.setAttribute("d", d);            glowEl.setAttribute("fill", "none");
    glowEl.setAttribute("stroke", "url(#slg)");
    glowEl.setAttribute("stroke-width", String(glowW));
    glowEl.setAttribute("stroke-linecap", "round");
    glowEl.setAttribute("opacity", String(glowOpacity));
    svgEl.appendChild(glowEl);

    pathEl = document.createElementNS(NS, "path");
    pathEl.setAttribute("d", d);            pathEl.setAttribute("fill", "none");
    pathEl.setAttribute("stroke", "url(#slg)");
    pathEl.setAttribute("stroke-width", String(strokeW));
    pathEl.setAttribute("stroke-linecap", "round");
    pathEl.setAttribute("stroke-linejoin", "round");
    svgEl.appendChild(pathEl);

    dotEl = document.createElementNS(NS, "circle");
    dotEl.setAttribute("r", String(dotR));
    dotEl.setAttribute("fill", "#fff");
    dotEl.setAttribute("stroke", "#d1333a");
    dotEl.setAttribute("stroke-width", "2");
    dotEl.setAttribute("cx", String(pts[0].x));
    dotEl.setAttribute("cy", String(pts[0].y));
    dotEl.style.filter  = "drop-shadow(0 0 " + (isMobile ? 3 : 5) + "px rgba(209,51,58,0.8))";
    dotEl.style.opacity = "0";
    svgEl.appendChild(dotEl);

    if (getComputedStyle(document.body).position === "static") {
      document.body.style.position = "relative";
    }
    document.body.insertBefore(svgEl, document.body.firstChild);

    totalLength = pathEl.getTotalLength();
    pathEl.style.willChange         = "stroke-dashoffset";
    glowEl.style.willChange         = "stroke-dashoffset";
    pathEl.style.strokeDasharray    = totalLength;
    pathEl.style.strokeDashoffset   = totalLength;
    glowEl.style.strokeDasharray    = totalLength;
    glowEl.style.strokeDashoffset   = totalLength;

    // Draw at current scroll immediately
    rafPending = false;
    draw();
  }

  /* ============================================================
     RESIZE — more aggressive debounce on mobile
     ============================================================ */
  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildSVG, isMobile ? 500 : 320);
  });
  window.addEventListener("orientationchange", function () {
    setTimeout(buildSVG, 600);
  });

  /* ============================================================
     BOOT
     ============================================================ */
  window.addEventListener("load", function () {
    checkMobile();
    setTimeout(buildSVG, isMobile ? 650 : 320);
  });

})();