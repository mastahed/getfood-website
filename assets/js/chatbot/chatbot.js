(function () {
    "use strict";
  
    /* ============================================================
       ICONS
       ============================================================ */
    var ICONS = {
      chat:  '<svg viewBox="0 0 24 24"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-2 10H6V10h12v2zm0-4H6V6h12v2z"/></svg>',
      bot:   '<svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7H3a7 7 0 0 1 7-7h1V5.73A2 2 0 0 1 10 4a2 2 0 0 1 2-2M7.5 14a1.5 1.5 0 0 0-1.5 1.5A1.5 1.5 0 0 0 7.5 17a1.5 1.5 0 0 0 1.5-1.5A1.5 1.5 0 0 0 7.5 14m9 0a1.5 1.5 0 0 0-1.5 1.5a1.5 1.5 0 0 0 1.5 1.5a1.5 1.5 0 0 0 1.5-1.5a1.5 1.5 0 0 0-1.5-1.5M3 21v-1a7 7 0 0 0 7-7h4a7 7 0 0 0 7 7v1H3z"/></svg>',
      user:  '<svg viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5.33 0-8 2.67-8 4v2h16v-2c0-1.33-2.67-4-8-4z"/></svg>',
      send:  '<svg viewBox="0 0 24 24"><path d="M2 21L23 12 2 3v7l15 2-15 2v7z"/></svg>',
      close: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
    };
  
    /* ============================================================
       BOT RULES
       ============================================================ */
    var BOT_RULES = [
      { pattern: /track|where.*order|status/i,
        replies: ["You can track your order in real-time inside the GetFood app! Tap **Orders → Track** to see your rider's live location. 🛵"],
        chips: ["Open the app", "Talk to support"] },
      { pattern: /deliver.*time|how long|eta|30 min/i,
        replies: ["Most orders arrive within **30 minutes**! ⚡ Delivery time depends on your distance and the restaurant's prep time."],
        chips: ["Check my ETA", "Order now"] },
      { pattern: /cancel/i,
        replies: ["Orders can be cancelled within **2 minutes** of placing them. After that, contact our support team and we'll do our best to help! 🙏"],
        chips: ["Contact support", "Track my order"] },
      { pattern: /payment|pay|gcash|cod|cash|card/i,
        replies: ["We accept **Cash on Delivery**, **GCash**, **Maya**, and major **credit/debit cards**. 💳 Set your preferred payment in app settings."],
        chips: ["Learn more", "Download app"] },
      { pattern: /rider|courier|delivery.*person/i,
        replies: ["Our riders are background-checked and trained for **contactless, safe delivery**. Rate your rider after each delivery! ⭐"],
        chips: ["Rate a rider", "Report an issue"] },
      { pattern: /promo|discount|voucher|coupon|deal/i,
        replies: ["Check the **Promos** tab in the app for today's deals! 🎉 New users also get a discount on their first order."],
        chips: ["See promos", "Download app"] },
      { pattern: /nationwide|pabili|send.*province|outside/i,
        replies: ["Yes! Our **Nationwide Pabili** service lets you shop from anywhere in the Philippines and deliver to your loved ones. 🇵🇭"],
        chips: ["Learn more", "Order nationwide"] },
      { pattern: /wholesale|bulk|business/i,
        replies: ["We offer **Wholesale Delivery** for businesses and resellers! 📦 Get in touch via the app or email us for bulk pricing."],
        chips: ["Contact sales", "Learn more"] },
      { pattern: /hello|hi|hey|good morning|good afternoon|good evening|musta|kumusta/i,
        replies: ["Hi there! 👋 I'm GetFood's assistant. How can I help you today?",
                  "Hello! 😊 Welcome to GetFood — what can I help you with?"],
        chips: ["Track order", "Find restaurants", "Promos", "Help"] },
      { pattern: /thank|salamat|thanks/i,
        replies: ["You're welcome! 😊 Is there anything else I can help you with?",
                  "Happy to help! Let me know if you need anything else. 🍔"],
        chips: ["Track order", "Promos"] },
      { pattern: /restaurant|food|menu|eat|order/i,
        replies: ["Browse hundreds of restaurants on GetFood! 🍽️ From local favorites to fast food chains — all delivered fresh to your door."],
        chips: ["Browse restaurants", "Download app"] },
      { pattern: /download|app|install/i,
        replies: ["Get GetFood on **App Store**, **Google Play**, or **Huawei AppGallery**! 📱 Search for *GetFood* or tap Download on this page."],
        chips: ["App Store", "Play Store"] },
    ];
    var FALLBACK = [
      "I'm not sure about that, but our support team can help! 😊 Reach us via the app or Facebook @getfoodph.",
      "Great question! For detailed help, contact our support team through the GetFood app. 🙏",
      "Hmm, I didn't catch that. Try asking about **orders**, **delivery**, **payment**, or **promos**!",
    ];
    var WELCOME_CHIPS = ["Track my order", "Delivery time", "Promos & deals", "Payment options"];
  
    function getBotReply(text) {
      for (var i = 0; i < BOT_RULES.length; i++) {
        if (BOT_RULES[i].pattern.test(text)) {
          var r = BOT_RULES[i];
          return { text: r.replies[r.replies.length > 1 ? Math.floor(Math.random() * r.replies.length) : 0], chips: r.chips || [] };
        }
      }
      return { text: FALLBACK[Math.floor(Math.random() * FALLBACK.length)], chips: ["Track order", "Contact support"] };
    }
  
    /* ============================================================
       HELPERS
       ============================================================ */
    function el(tag, attrs) {
      var node = document.createElement(tag);
      if (attrs) Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
      return node;
    }
  
    function isMobileView() { return window.innerWidth <= 768; }
  
    /* ============================================================
       DOM INJECTION
       ============================================================ */
    function injectChatbot() {
      /* Overlay */
      document.body.appendChild(el('div', { id: 'cb-overlay' }));
  
      /* Pill */
      var pill = el('button', { id: 'cb-pill', 'aria-label': 'Open GetFood chat', 'aria-expanded': 'false' });
      pill.innerHTML = '<span class="cb-pill-icon">' + ICONS.chat + '</span><span class="cb-pill-label">Chat with us</span>';
      document.body.appendChild(pill);
  
      /* Sidebar */
      var sidebar = el('div', { id: 'cb-sidebar', role: 'dialog', 'aria-label': 'GetFood Chat Assistant', 'aria-modal': 'true' });
      sidebar.innerHTML =
        /* Drag handle — mobile only (hidden via CSS on desktop) */
        '<div id="cb-drag-handle" aria-hidden="true"></div>' +
        /* Header */
        '<div id="cb-header">' +
          '<div id="cb-avatar">' + ICONS.bot + '</div>' +
          '<div id="cb-header-info">' +
            '<div class="cb-name">GetFood Assistant</div>' +
            '<div class="cb-status">Online · replies instantly</div>' +
          '</div>' +
          '<button id="cb-close" aria-label="Close chat">' + ICONS.close + '</button>' +
        '</div>' +
        /* Messages */
        '<div id="cb-messages" role="log" aria-live="polite"></div>' +
        /* Input */
        '<div id="cb-input-area">' +
          '<div id="cb-input-row">' +
            '<textarea id="cb-input" rows="1" placeholder="Ask about orders, delivery…" aria-label="Type a message"></textarea>' +
            '<button id="cb-send" aria-label="Send">' + ICONS.send + '</button>' +
          '</div>' +
          '<p id="cb-input-hint">Enter to send · Shift+Enter for new line</p>' +
        '</div>';
      document.body.appendChild(sidebar);
    }
  
    /* ============================================================
       STATE
       ============================================================ */
    var messagesEl;
    var isOpen = false;
  
    /* ============================================================
       OPEN / CLOSE
       ============================================================ */
    function openChat() {
      isOpen = true;
      document.body.classList.add('cb-open');
      document.getElementById('cb-pill').setAttribute('aria-expanded', 'true');
      /* Focus input after animation */
      setTimeout(function () {
        var inp = document.getElementById('cb-input');
        if (inp && !isMobileView()) inp.focus();
      }, 380);
    }
  
    function closeChat() {
      isOpen = false;
      document.body.classList.remove('cb-open');
      var pill = document.getElementById('cb-pill');
      if (pill) pill.setAttribute('aria-expanded', 'false');
      /* Re-enable sidebar transition after any drag */
      var sidebar = document.getElementById('cb-sidebar');
      if (sidebar) {
        sidebar.style.transition = '';
        sidebar.style.transform  = '';
        sidebar.style.willChange = '';
      }
    }
  
    /* ============================================================
       MESSAGES
       ============================================================ */
    function formatText(s) { return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  
    function getTime() {
      var d = new Date(), h = d.getHours(), m = d.getMinutes();
      return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'AM' : 'PM');
    }
  
    function appendMsg(role, text, chips) {
      var wrap   = el('div', { class: 'cb-msg ' + role });
      var avatar = el('div', { class: 'cb-msg-avatar' });
      avatar.innerHTML = role === 'bot' ? ICONS.bot : ICONS.user;
      var bubble = el('div', { class: 'cb-bubble' });
      bubble.innerHTML = formatText(text) + '<span class="cb-time">' + getTime() + '</span>';
  
      if (chips && chips.length) {
        var cw = el('div', { class: 'cb-chips' });
        chips.forEach(function (lbl) {
          var c = el('button', { class: 'cb-chip', type: 'button' });
          c.textContent = lbl;
          c.addEventListener('click', function () { sendMsg(lbl); });
          cw.appendChild(c);
        });
        bubble.appendChild(cw);
      }
      wrap.appendChild(avatar);
      wrap.appendChild(bubble);
      messagesEl.appendChild(wrap);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return wrap;
    }
  
    function showTyping() {
      var wrap = el('div', { class: 'cb-msg bot' });
      var av   = el('div', { class: 'cb-msg-avatar' });
      av.innerHTML = ICONS.bot;
      var t = el('div', { class: 'cb-typing' });
      t.innerHTML = '<span></span><span></span><span></span>';
      wrap.appendChild(av);
      wrap.appendChild(t);
      messagesEl.appendChild(wrap);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return wrap;
    }
  
    function sendMsg(text) {
      text = (text || '').trim();
      if (!text) return;
      appendMsg('user', text);
      var inp = document.getElementById('cb-input');
      if (inp) { inp.value = ''; autoResize(inp); }
      var typingEl = showTyping();
      setTimeout(function () {
        typingEl.remove();
        var r = getBotReply(text);
        appendMsg('bot', r.text, r.chips);
      }, 640 + Math.random() * 600);
    }
  
    function autoResize(ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 90) + 'px';
    }
  
    /* ============================================================
       MOBILE — SHEET DRAG-TO-DISMISS
       Attach to the drag handle + header for natural feel.
       Uses pointer events for universal support (touch + stylus).
       ============================================================ */
    function initSheetDrag() {
      var sidebar   = document.getElementById('cb-sidebar');
      var handle    = document.getElementById('cb-drag-handle');
      var header    = document.getElementById('cb-header');
      if (!sidebar || !handle) return;
  
      var dragTargets = [handle, header];
      var dragging  = false;
      var startY    = 0;
      var currentY  = 0;
      var lastY     = 0;
      var velocity  = 0;
      var lastTime  = 0;
      var sheetH    = 0;
  
      /* Dismiss if dragged > 35% of sheet height OR velocity > 0.5px/ms */
      var DISMISS_RATIO    = 0.35;
      var DISMISS_VELOCITY = 0.5;
  
      function onPointerDown(e) {
        if (!isOpen || !isMobileView()) return;
        /* Only primary pointer (finger / left click) */
        if (e.pointerType === 'mouse' && e.button !== 0) return;
  
        dragging  = true;
        startY    = e.clientY;
        currentY  = 0;
        velocity  = 0;
        lastY     = e.clientY;
        lastTime  = Date.now();
        sheetH    = sidebar.offsetHeight;
  
        /* Kill CSS transition during drag for direct 1:1 feel */
        sidebar.style.transition  = 'none';
        sidebar.style.willChange  = 'transform';
  
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
      }
  
      function onPointerMove(e) {
        if (!dragging) return;
        var dy = e.clientY - startY;
        /* Only allow downward drag */
        currentY = Math.max(0, dy);
  
        /* Velocity tracking (px/ms) */
        var now  = Date.now();
        var dt   = now - lastTime;
        if (dt > 0) velocity = (e.clientY - lastY) / dt;
        lastY    = e.clientY;
        lastTime = now;
  
        /* Apply drag transform */
        sidebar.style.transform = 'translateY(' + currentY + 'px)';
      }
  
      function onPointerUp(e) {
        if (!dragging) return;
        dragging = false;
        e.currentTarget.releasePointerCapture(e.pointerId);
  
        var shouldDismiss = currentY > sheetH * DISMISS_RATIO || velocity > DISMISS_VELOCITY;
  
        /* Re-enable transition */
        sidebar.style.transition  = '';
        sidebar.style.willChange  = '';
  
        if (shouldDismiss) {
          /* Animate to bottom then close */
          sidebar.style.transition = 'transform 0.28s cubic-bezier(0.4, 0, 1, 1)';
          sidebar.style.transform  = 'translateY(100%)';
          setTimeout(function () {
            closeChat();
            sidebar.style.transform = '';
            sidebar.style.transition = '';
          }, 290);
        } else {
          /* Snap back */
          sidebar.style.transition = 'transform 0.34s cubic-bezier(0.34, 1.28, 0.64, 1)';
          sidebar.style.transform  = 'translateY(0)';
          setTimeout(function () {
            sidebar.style.transition = '';
            sidebar.style.transform  = '';
          }, 350);
        }
        currentY = 0;
      }
  
      dragTargets.forEach(function (target) {
        target.addEventListener('pointerdown', onPointerDown);
        target.addEventListener('pointermove', onPointerMove);
        target.addEventListener('pointerup',   onPointerUp);
        target.addEventListener('pointercancel', onPointerUp);
      });
    }
  
    /* ============================================================
       MOBILE — PILL SWIPE-FROM-EDGE REVEAL
       Uses a document-level pointer listener.
       Tracks swipes starting within EDGE_ZONE px of the right edge.
       ============================================================ */
    function initPillReveal() {
      var pill = document.getElementById('cb-pill');
      if (!pill) return;
  
      var EDGE_ZONE       = 44;   /* px from right edge to begin tracking */
      var SWIPE_MIN_DX    = 28;   /* px swipe-left to trigger reveal */
      var HIDE_AFTER_MS   = 3200; /* auto-hide ms after reveal */
  
      var tracking  = false;
      var startX    = 0;
      var startY    = 0;
      var hideTimer = null;
  
      function revealPill() {
        clearTimeout(hideTimer);
        pill.classList.add('cb-pill-revealed');
        hideTimer = setTimeout(hidePill, HIDE_AFTER_MS);
      }
  
      function hidePill() {
        if (!isOpen) pill.classList.remove('cb-pill-revealed');
      }
  
      document.addEventListener('touchstart', function (e) {
        if (!isMobileView() || isOpen) return;
        var t = e.touches[0];
        /* Only track if starting near the right edge */
        if (window.innerWidth - t.clientX <= EDGE_ZONE) {
          tracking = true;
          startX   = t.clientX;
          startY   = t.clientY;
        }
      }, { passive: true });
  
      document.addEventListener('touchmove', function (e) {
        if (!tracking || isOpen) return;
        var t  = e.touches[0];
        var dx = startX - t.clientX;           /* positive = moved left */
        var dy = Math.abs(t.clientY - startY);
  
        /* Must be mostly horizontal */
        if (dy > dx * 1.4) { tracking = false; return; }
  
        if (dx >= SWIPE_MIN_DX) {
          tracking = false;
          revealPill();
        }
      }, { passive: true });
  
      document.addEventListener('touchend', function () {
        tracking = false;
      }, { passive: true });
  
      /* Tapping pill when revealed → open chat */
      pill.addEventListener('click', function () {
        clearTimeout(hideTimer);
        pill.classList.remove('cb-pill-revealed');
        openChat();
      });
  
      /* Auto-peek on load to hint presence — brief, then retract */
      setTimeout(function () {
        if (isMobileView() && !isOpen) {
          revealPill();
          /* Override the long timer with a short one for the hint */
          clearTimeout(hideTimer);
          hideTimer = setTimeout(hidePill, 2000);
        }
      }, 1600);
    }
  
    /* ============================================================
       DESKTOP — PILL CLICK
       ============================================================ */
    function initDesktopPill() {
      var pill = document.getElementById('cb-pill');
      if (!pill) return;
      /* On desktop the pill click is straightforward — no swipe needed */
      pill.addEventListener('click', function () {
        if (!isMobileView()) openChat();
      });
    }
  
    /* ============================================================
       INIT
       ============================================================ */
    function init() {
      injectChatbot();
      messagesEl = document.getElementById('cb-messages');
  
      /* Welcome message */
      setTimeout(function () {
        appendMsg('bot', '👋 Hi! I\'m the **GetFood Assistant**. How can I help you today?', WELCOME_CHIPS);
      }, 500);
  
      /* Close button */
      document.getElementById('cb-close').addEventListener('click', closeChat);
  
      /* Overlay tap → close */
      document.getElementById('cb-overlay').addEventListener('click', closeChat);
  
      /* Send */
      document.getElementById('cb-send').addEventListener('click', function () {
        sendMsg(document.getElementById('cb-input').value);
      });
  
      /* Textarea */
      var inp = document.getElementById('cb-input');
      inp.addEventListener('input', function () { autoResize(this); });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(this.value); }
      });
  
      /* Keyboard close */
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isOpen) closeChat();
      });
  
      /* Mobile systems */
      initSheetDrag();
      initPillReveal();
  
      /* Desktop pill */
      initDesktopPill();
  
      /* Resize: re-check mobile/desktop and reset states */
      window.addEventListener('resize', function () {
        if (!isMobileView() && isOpen) {
          /* Ensure sidebar is in correct position for desktop if window resized */
          var sidebar = document.getElementById('cb-sidebar');
          if (sidebar) { sidebar.style.transform = ''; sidebar.style.transition = ''; }
        }
      });
    }
  
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  
  })();