/* ═══════════════════════════════════════════════════════════
   CONFIG  — edit everything here, never touch anything below
   ═══════════════════════════════════════════════════════════ */
var CONFIG = {

  /* ── Couple & families ── */
  brideNameUr:   'سدرہ',
  groomNameUr:   'محمد',
  brideFatherUr: 'ندیم',
  brideMotherUr: 'عظمیٰ',
  groomFatherUr: 'باقر',
  groomMotherUr: 'جبین',

  /* ── Date & venue ── */
  dateUr:    'ہفتہ، ۲۳ جنوری ۲۰۲۷',
  dateEn:    'Saturday, 23 January 2027',
  timeText:  'سہ پہر ۳ بجے  ·  3:00 PM',
  venueName: '',           // fill in later
  mapsUrl:   '',           // Google Maps / Apple Maps link
  whatsappNumber: '',      // e.g. '923001234567' (no + or spaces)

  /* ── Dress code swatches ── */
  DRESS_SWATCHES: [
    { color: '#D4B0C8', label: 'گلابی' },
    { color: '#B8D4C0', label: 'سبز' },
    { color: '#D4C0A0', label: 'کریم' },
    { color: '#C0B8D4', label: 'جامنی' }
  ],

  /* ── TV hotspots (percentage of image) ── */
  HOTSPOTS: {
    tvBody: { left: '5%',  top: '3%',  w: '90%', h: '85%' },
    knob:   { left: '76%', top: '76%', w: '14%', h: '16%' }
  },

  /* ── TV screen rect (percentage, for overlay positioning) ── */
  SCREEN_RECT: { left: '10%', top: '8%', w: '80%', h: '72%' },

  /* ── Sign / banner rect inside nikah photo ── */
  SIGN_RECT: { left: '30%', top: '20%', w: '40%', h: '15%' },

  /* ── Overlay options ── */
  overlayTvText:   false,  // show 'نکاح مبارک' text over TV screen
  overlaySignText: false,  // show text over sign area in scene 3

  /* ── Camera pan positions (0 = left edge, 1 = right edge) ── */
  GROOM_X:   0.08,
  BRIDE_X:   0.92,

  /* ── Camera timings (ms) ── */
  PAN_ENTER_DELAY:    200,   // pause before first pan
  PAN_GROOM_HOLD:    800,    // hold on left side (~1s total before moving)
  PAN_TO_BRIDE:      3200,   // pan all the way left → right
  PAN_BRIDE_HOLD:    1600,   // hold on right
  PAN_ZOOM_OUT_DUR:  1800,   // pan back to centre
  PAN_ZOOM_OUT_HOLD: 800,    // pause before button appears

  /* ── Static flicker ── */
  STATIC_INTERVAL: 180,      // ms between static frame swaps

  /* ── TV frame flicker (scene 2) ── */
  TV_ON_INTERVAL: 400,       // ms between tv-on frame swaps

  /* ── Audio ── */
  AUDIO: {
    music:   'music.mp3',
    click:   'click.mp3',
    static:  'preclick.mp3'
  },
  MUSIC_VOLUME:  0.55,
  STATIC_VOLUME: 1.0,
  CLICK_VOLUME:  0.9,

  /* ── Transitions ── */
  SCENE_FADE: 500,           // scene cross-fade ms (must match CSS)

  /* ── RSVP ── */
  // Set to a Formspree/Netlify-forms URL to actually submit,
  // or leave empty for local WhatsApp-open fallback
  RSVP_ENDPOINT: ''
};
/* ═══════════════════════════════════════════════════════════
   END CONFIG
   ═══════════════════════════════════════════════════════════ */


/* ─── State ─── */
var state = {
  currentScene: 1,
  audioUnlocked: false,
  staticFlickerTimer: null,
  tvOnFlickerTimer: null,
  camX: 0,                 // current camera fraction 0-1
  panInProgress: false,
  assetsReady: false
};

/* ─── Audio ─── */
var audio = {
  music:  null,
  click:  null,
  static: null
};

/* ─── Helpers ─── */
function qs(sel)    { return document.querySelector(sel); }
function qsa(sel)   { return document.querySelectorAll(sel); }
function show(el)   { el && el.classList.remove('hidden'); }
function hide(el)   { el && el.classList.add('hidden'); }

/* ─── Debug mode ─── */
var isDebug = new URLSearchParams(location.search).has('debug');
var DEBUG = {
  goto: function(n) { goToScene(n); },
  nudgeCam: function(delta) {
    state.camX = Math.max(0, Math.min(1, state.camX + delta));
    applyCam(state.camX);
    qs('#dbg-cam-x').textContent = state.camX.toFixed(2);
  },
  toggleHotspots: function(on) {
    document.body.classList.toggle('debug-mode', on);
  }
};

if (isDebug) {
  document.body.classList.add('debug-mode');
  show(qs('#debug-panel'));
}

/* ─── Populate CONFIG into DOM ─── */
function applyConfig() {
  // Names
  qs('#card-bride-name').textContent  = CONFIG.brideNameUr;
  qs('#card-groom-name').textContent  = CONFIG.groomNameUr;
  qs('#card-bride-father').textContent = CONFIG.brideFatherUr;
  qs('#card-bride-mother').textContent = CONFIG.brideMotherUr;
  qs('#card-groom-father').textContent = CONFIG.groomFatherUr;
  qs('#card-groom-mother').textContent = CONFIG.groomMotherUr;

  // Date / time
  qs('#card-date-ur').textContent  = CONFIG.dateUr;
  qs('#card-date-en').textContent  = CONFIG.dateEn;
  qs('#card-time-text').textContent = CONFIG.timeText;

  // Venue
  if (CONFIG.venueName) {
    qs('#card-venue-name').textContent = CONFIG.venueName;
  }
  if (CONFIG.mapsUrl) {
    var mapsLink = qs('#card-maps-link');
    mapsLink.href = CONFIG.mapsUrl;
    show(mapsLink);
  }

  // Dress swatches
  var swatchContainer = qs('#dress-swatches');
  if (swatchContainer) CONFIG.DRESS_SWATCHES.forEach(function(s) {
    var item  = document.createElement('div');
    item.className = 'swatch-item';
    item.setAttribute('role', 'listitem');
    var dot   = document.createElement('div');
    dot.className = 'swatch-dot';
    dot.style.background = s.color;
    dot.setAttribute('aria-label', s.label);
    var label = document.createElement('div');
    label.className = 'swatch-label';
    label.textContent = s.label;
    item.appendChild(dot);
    item.appendChild(label);
    swatchContainer.appendChild(item);
  });

  // WhatsApp
  if (CONFIG.whatsappNumber) {
    var waEl = qs('#card-whatsapp-link');
    var waA  = document.createElement('a');
    waA.href = 'https://wa.me/' + CONFIG.whatsappNumber;
    waA.className = 'whatsapp-link-btn';
    waA.textContent = 'واٹس ایپ ↗';
    waA.target = '_blank';
    waA.rel = 'noopener noreferrer';
    waEl.appendChild(waA);
    show(waEl);
  }

  // TV screen overlay rect
  var tvOverlay = qs('#tv-text-overlay');
  if (tvOverlay) {
    tvOverlay.style.left   = CONFIG.SCREEN_RECT.left;
    tvOverlay.style.top    = CONFIG.SCREEN_RECT.top;
    tvOverlay.style.width  = CONFIG.SCREEN_RECT.w;
    tvOverlay.style.height = CONFIG.SCREEN_RECT.h;
    if (CONFIG.overlayTvText) show(tvOverlay);
  }

  // Scene 3 names line
  var s3names = qs('#s3-names');
  if (s3names) {
    s3names.textContent = CONFIG.brideNameUr + ' و ' + CONFIG.groomNameUr;
  }

  // Apply hotspot positions
  applyHotspot(qs('#hs-tv-body'), CONFIG.HOTSPOTS.tvBody);
  applyHotspot(qs('#hs-knob'),    CONFIG.HOTSPOTS.knob);
}

function applyHotspot(el, cfg) {
  if (!el || !cfg) return;
  el.style.setProperty('--hs-left', cfg.left);
  el.style.setProperty('--hs-top',  cfg.top);
  el.style.setProperty('--hs-w',    cfg.w);
  el.style.setProperty('--hs-h',    cfg.h);
}

/* ─── Audio init ─── */
function initAudio() {
  if (state.audioUnlocked) return;
  state.audioUnlocked = true;

  audio.click = new Audio(CONFIG.AUDIO.click);
  audio.click.volume = CONFIG.CLICK_VOLUME;

  if (!audio.music) {
    audio.music = new Audio(CONFIG.AUDIO.music);
    audio.music.volume = CONFIG.MUSIC_VOLUME;
    audio.music.loop = true;
  }

  // Silence on tab switch (never stop music permanently)
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      if (audio.music  && !audio.music.paused)  audio.music.pause();
      if (audio.static && !audio.static.paused) audio.static.pause();
    } else {
      if (state.currentScene === 1 && audio.static) audio.static.play().catch(function(){});
      if (state.currentScene > 1  && audio.music)  audio.music.play().catch(function(){});
    }
  });
}

function playAudio(which) {
  if (!audio[which]) return;
  audio[which].currentTime = 0;
  audio[which].play().catch(function() {});
}
function pauseAudio(which) {
  if (!audio[which]) return;
  audio[which].pause();
}

/* ─── Static frame flickering ─── */
var staticIdx = 0;
var tvOnIdx   = 0;

function startStaticFlicker() {
  state.staticFlickerTimer = setInterval(function() {
    var a = qs('#tv-static-a'), b = qs('#tv-static-b');
    if (staticIdx === 0) {
      a.classList.remove('active-static');
      b.classList.add('active-static');
      staticIdx = 1;
    } else {
      b.classList.remove('active-static');
      a.classList.add('active-static');
      staticIdx = 0;
    }
  }, CONFIG.STATIC_INTERVAL);
}
function stopStaticFlicker() {
  clearInterval(state.staticFlickerTimer);
}

function startTvOnFlicker() {
  state.tvOnFlickerTimer = setInterval(function() {
    tvOnIdx = 1 - tvOnIdx;
    qs('#tv-on-img').src = tvOnIdx === 0 ? 'tv-on-a.jpeg' : 'tv-on-b.jpeg';
  }, CONFIG.TV_ON_INTERVAL);
}
function stopTvOnFlicker() {
  clearInterval(state.tvOnFlickerTimer);
}

/* ─── Scene management ─── */
function goToScene(n) {
  var current = qs('#scene-' + state.currentScene);
  var next    = qs('#scene-' + n);
  if (!next || state.currentScene === n) return;

  current.classList.remove('active');
  current.setAttribute('aria-hidden', 'true');
  next.classList.add('active');
  next.removeAttribute('aria-hidden');
  state.currentScene = n;

  // Cleanup previous scene timers — never stop music
  if (n !== 1) stopStaticFlicker();
  if (n !== 2) stopTvOnFlicker();
  // Ensure music keeps playing through all scenes
  if (audio.music && audio.music.paused && state.audioUnlocked) {
    audio.music.play().catch(function() {});
  }

  // Setup new scene
  if (n === 2) onEnterScene2();
  if (n === 3) onEnterScene3();
  if (n === 4) onEnterScene4();

  // Debug label
  if (isDebug) qs('#debug-label').textContent = 'scene-' + n;
}

/* ─── Scene 1 → 2 transition ─── */
function stopPreclick() {
  var s = audio.static;
  if (!s) return;
  var doStop = function() { s.pause(); s.currentTime = 0; };
  var p = s.play();
  if (p && typeof p.then === 'function') { p.then(doStop).catch(doStop); }
  else { doStop(); }
}

function onTapTV() {
  initAudio();
  stopStaticFlicker();
  stopPreclick();
  playAudio('click');
  setTimeout(function() { goToScene(2); }, 150);
}

/* ─── Scene 2 ─── */
function onEnterScene2() {
  stopPreclick(); // belt-and-suspenders in case onTapTV didn't fire

  // CRT turn-on animation
  var reveal = qs('#crt-reveal');
  reveal.classList.remove('reveal-anim');
  void reveal.offsetWidth; // reflow
  reveal.classList.add('reveal-anim');

  // Start flicker
  setTimeout(function() {
    startTvOnFlicker();
  }, 450);

  // Play TV static sound once as the TV warms up
  var tvStaticOnce = new Audio('static.mp3');
  tvStaticOnce.volume = CONFIG.STATIC_VOLUME;
  tvStaticOnce.loop = false;
  tvStaticOnce.play().catch(function() {});

  // Start music after the TV "click"
  setTimeout(function() {
    if (audio.music) {
      audio.music.play().catch(function() {});
    }
  }, 500);
}

function onTapScreen() {
  goToScene(3);
}

/* ─── Scene 3: camera pan ─── */
function onEnterScene3() {
  state.camX = CONFIG.GROOM_X;
  state.panInProgress = true;
  applyCam(CONFIG.GROOM_X, 0); // instant to left edge

  // Hold ~1s on left, then pan straight across to right edge
  var t = CONFIG.PAN_ENTER_DELAY + CONFIG.PAN_GROOM_HOLD;

  (function(delay, targetX, dur) {
    setTimeout(function() {
      applyCam(targetX, dur);
    }, delay);
  })(t, CONFIG.BRIDE_X, CONFIG.PAN_TO_BRIDE);

  // After holding right, pan back to centre
  t += CONFIG.PAN_TO_BRIDE + CONFIG.PAN_BRIDE_HOLD;
  (function(delay, dur) {
    setTimeout(function() { applyCam(0.5, dur); }, delay);
  })(t, CONFIG.PAN_ZOOM_OUT_DUR);

  // Show button after full sequence
  t += CONFIG.PAN_ZOOM_OUT_DUR + CONFIG.PAN_ZOOM_OUT_HOLD;
  setTimeout(function() {
    state.panInProgress = false;
    var btn = qs('#btn-skip-to-card');
    show(btn);
    requestAnimationFrame(function() {
      requestAnimationFrame(function() { btn.classList.add('visible'); });
    });
  }, t);
}

function applyCam(x, durationMs) {
  // Pan via transform: scale(1.6) translateX() — works on any aspect ratio image.
  // x=0 → show left, x=0.5 → centre, x=1 → show right
  // At scale 1.6 the image is 60% wider than the container;
  // max translateX to reach each edge = 60% / 2 / 1.6 ≈ 18.75% (pre-scale units)
  var SCALE = 1.2;
  var MAX_TX = ((SCALE - 1) / 2 / SCALE) * 100; // ≈ 18.75
  var targetTx = (0.5 - x) * 2 * MAX_TX;        // +18.75 (left) → 0 → -18.75 (right)

  var imgs = qsa('.nikah-frame');
  imgs.forEach(function(img) {
    if (durationMs && durationMs > 0) {
      var startTx = parseFloat(img.dataset.camTx !== undefined ? img.dataset.camTx : (0.5 - 0.5) * 2 * MAX_TX);
      var endTx   = targetTx;
      var startTime = null;
      var dur = durationMs;
      function step(ts) {
        if (!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / dur, 1);
        var ease = progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        var current = startTx + (endTx - startTx) * ease;
        img.style.transform = 'scale(' + SCALE + ') translateX(' + current.toFixed(2) + '%)';
        if (progress < 1) requestAnimationFrame(step);
        else img.dataset.camTx = endTx;
      }
      requestAnimationFrame(step);
    } else {
      img.style.transform = 'scale(' + SCALE + ') translateX(' + targetTx.toFixed(2) + '%)';
      img.dataset.camTx = targetTx;
    }
  });

  state.camX = x;
  if (isDebug) qs('#dbg-cam-x').textContent = x.toFixed(2);
}

function swapNikahFrame() {
  var a = qs('#nikah-a-img');
  var b = qs('#nikah-b-img');
  if (a.classList.contains('active-frame')) {
    a.classList.remove('active-frame');
    b.classList.add('active-frame');
    b.removeAttribute('aria-hidden');
    a.setAttribute('aria-hidden', 'true');
  } else {
    b.classList.remove('active-frame');
    a.classList.add('active-frame');
    a.removeAttribute('aria-hidden');
    b.setAttribute('aria-hidden', 'true');
  }
}

/* ─── Scene 4 ─── */
function onEnterScene4() {
  revealCardItems();
}

function revealCardItems() {
  var items = qsa('.reveal-item');
  if (!items.length) return;
  // Staggered reveal — no IntersectionObserver needed
  items.forEach(function(el, i) {
    setTimeout(function() {
      el.classList.add('revealed');
    }, 120 + i * 90);
  });
}

/* ─── RSVP form ─── */
function setupRsvpForm() {
  var form    = qs('#rsvp-form');
  var confirm = qs('#rsvp-confirmation');
  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var name      = qs('#rsvp-name').value.trim();
    var attending = form.querySelector('input[name="attending"]:checked');

    if (!name) {
      qs('#rsvp-name').focus();
      return;
    }
    if (!attending) {
      return;
    }

    var isYes = attending.value === 'yes';
    var submitBtn = qs('#rsvp-submit');
    submitBtn.disabled = true;
    submitBtn.textContent = '...';

    if (CONFIG.RSVP_ENDPOINT) {
      // POST to Formspree/Netlify
      fetch(CONFIG.RSVP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name: name, attending: attending.value })
      })
        .then(function(r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function() {
          showRsvpConfirm(name, isYes, confirm, form);
        })
        .catch(function() {
          // Fallback to WhatsApp
          openWhatsAppRsvp(name, isYes);
          showRsvpConfirm(name, isYes, confirm, form);
        });
    } else if (CONFIG.whatsappNumber) {
      openWhatsAppRsvp(name, isYes);
      showRsvpConfirm(name, isYes, confirm, form);
    } else {
      showRsvpConfirm(name, isYes, confirm, form);
    }
  });
}

function openWhatsAppRsvp(name, isYes) {
  var msg = isYes
    ? 'السلام علیکم! ' + name + ' — ان شاء اللہ حاضر ہوں گے 🤲'
    : 'السلام علیکم! ' + name + ' — افسوس، شرکت نہیں کر پائیں گے 🙏';
  var url = 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
  window.open(url, '_blank', 'noopener,noreferrer');
}

function showRsvpConfirm(name, isYes, confirmEl, formEl) {
  hide(formEl);
  confirmEl.textContent = isYes
    ? 'شکریہ، ' + name + '! ان شاء اللہ آپ کا انتظار رہے گا 🌸'
    : 'شکریہ، ' + name + '! دعاؤں میں یاد رکھیں 🤲';
  show(confirmEl);
}


/* ─── Init ─── */
function init() {
  applyConfig();
  startStaticFlicker();

  // Preload preclick so it's ready to play the moment the splash is tapped
  audio.static = new Audio(CONFIG.AUDIO.static);
  audio.static.volume = CONFIG.STATIC_VOLUME;
  audio.static.loop = true;

  // Try autoplay immediately (works on Android / desktop Chrome)
  audio.static.play().catch(function() {
    // Blocked (iOS/Safari) — splash handles it
  });

  // Splash overlay: first tap anywhere unlocks audio and starts preclick
  var splash = qs('#splash-overlay');
  function dismissSplash() {
    // Start preclick (audio now unlocked by the gesture)
    if (audio.static.paused) {
      audio.static.play().catch(function() {});
    }
    splash.classList.add('hiding');
    setTimeout(function() { splash.style.display = 'none'; }, 520);
  }

  // If autoplay succeeded, dismiss splash after a short beat
  audio.static.play().then(function() {
    // Audio playing — fade splash quickly so they still know the experience started
    setTimeout(dismissSplash, 400);
  }).catch(function() {
    // Needs gesture — wait for tap
    splash.addEventListener('click', dismissSplash, { once: true });
    splash.addEventListener('touchend', dismissSplash, { once: true, passive: true });
  });

  // Bind hotspots for scene 1
  qs('#hs-tv-body').addEventListener('click', function() {
    if (state.currentScene === 1) onTapTV();
  });
  qs('#hs-knob').addEventListener('click', function() {
    if (state.currentScene === 1) onTapTV();
  });

  // Scene 2: tap screen to advance
  qs('#hs-screen').addEventListener('click', function() {
    if (state.currentScene === 2) onTapScreen();
  });

  // Scene 3: skip button
  qs('#btn-skip-to-card').addEventListener('click', function() {
    goToScene(4);
  });
}

document.addEventListener('DOMContentLoaded', init);
