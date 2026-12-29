/*
 * OverPrompter — shared constants and helpers.
 * Loaded by: the service worker (importScripts), extension pages, and content scripts.
 */
(function (root) {
  'use strict';

  const KEYS = Object.freeze({
    script: 'op_script_v1',
    settings: 'op_settings_v1',
    pageGeometry: 'op_page_geometry_v1',
    pipGeometry: 'op_pip_geometry_v1',
    scripts: 'op_scripts_v1',
    cards: 'op_cards_v1',
    license: 'op_license_v1'
  });

  const LIMITS = Object.freeze({
    wpm: [60, 320],
    fontSize: [20, 96],
    bgOpacity: [0, 1],
    guide: [0.2, 0.6],
    pageWidth: [320, 1600],
    pageHeight: [170, 1200],
    pipWidth: [320, 1400],
    pipHeight: [160, 1000],
    voiceSensitivity: [0, 100],
    targetSeconds: [0, 3600],
    cards: 10
  });

  const DEFAULT_SETTINGS = Object.freeze({
    wpm: 150,
    fontSize: 25,
    bgOpacity: 0.3,
    guide: 0.34,
    align: 'center',
    mirrorX: false,
    mirrorY: false,
    autoHide: true,
    voicePause: false,
    voiceSensitivity: 60,
    mode: 'scroll',
    targetSeconds: 0,
    snapMode: false
  });

  const DEFAULT_PAGE_GEOMETRY = Object.freeze({
    x: null,
    y: 64,
    width: 820,
    height: 320
  });

  const DEFAULT_PIP_GEOMETRY = Object.freeze({
    width: 560,
    height: 300
  });

  // Locked, high-contrast strip that sits at the top-centre of the page, right under the webcam.
  const SNAP_PAGE_GEOMETRY = Object.freeze({
    x: null,
    y: 10,
    width: 680,
    height: 196
  });

  const SNAP_SETTINGS_PATCH = Object.freeze({
    snapMode: true,
    bgOpacity: 0.94,
    guide: 0.5,
    align: 'center',
    autoHide: true
  });

  const SNAP_FONT_SIZE = 26;

  const SAMPLE_SCRIPT = [
    'Welcome to OverPrompter.',
    'This transparent overlay floats on top of the page, so you can read naturally while you record, present, or join a call.',
    'Drag the top bar to move me. Drag the bottom-right corner to resize me. Press Space to start or pause. Press R to retake with a three-second countdown.',
    'Adjust the speed in words per minute until the scroll feels comfortable, then replace this text with your own script or load a bundled template.'
  ].join('\n\n');

  const DEFAULT_CARDS = Object.freeze([
    {
      id: 'card_tell_me',
      title: 'Tell me about yourself',
      body: '- Present role + years of experience in [FIELD]\n- Two strengths: [STRENGTH 1] and [STRENGTH 2]\n- A result I am proud of: [METRIC / WIN]\n- Why I am excited about this role'
    },
    {
      id: 'card_why_role',
      title: 'Why this role & company?',
      body: '- What caught my eye about [COMPANY NAME]\n- How my experience in [SKILL] fits the team\n- What I want to learn or own next'
    },
    {
      id: 'card_star_1',
      title: 'STAR Story 1 — [PROJECT]',
      body: '- Situation: the challenge we faced\n- Task: what I was responsible for\n- Action: the steps I took\n- Result: [MEASURABLE OUTCOME]'
    },
    {
      id: 'card_star_2',
      title: 'STAR Story 2 — [PROJECT]',
      body: '- Situation: the challenge we faced\n- Task: what I was responsible for\n- Action: the steps I took\n- Result: [MEASURABLE OUTCOME]'
    },
    {
      id: 'card_challenge',
      title: 'A challenge or failure',
      body: '- What happened\n- How I owned it\n- What I changed afterwards\n- What I do differently today'
    },
    {
      id: 'card_questions',
      title: 'Questions for them',
      body: '- What does success look like in the first 90 days?\n- How does the team measure impact?\n- What is the biggest priority for this role right now?'
    }
  ]);

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function toFinite(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function toBool(value, fallback) {
    return typeof value === 'boolean' ? value : fallback;
  }

  function normalizeSettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const d = DEFAULT_SETTINGS;
    return {
      wpm: Math.round(clamp(toFinite(src.wpm, d.wpm), LIMITS.wpm[0], LIMITS.wpm[1])),
      fontSize: Math.round(clamp(toFinite(src.fontSize, d.fontSize), LIMITS.fontSize[0], LIMITS.fontSize[1])),
      bgOpacity: Math.round(clamp(toFinite(src.bgOpacity, d.bgOpacity), 0, 1) * 100) / 100,
      guide: Math.round(clamp(toFinite(src.guide, d.guide), LIMITS.guide[0], LIMITS.guide[1]) * 100) / 100,
      align: src.align === 'left' ? 'left' : 'center',
      mirrorX: toBool(src.mirrorX, d.mirrorX),
      mirrorY: toBool(src.mirrorY, d.mirrorY),
      autoHide: toBool(src.autoHide, d.autoHide),
      voicePause: toBool(src.voicePause, d.voicePause),
      voiceSensitivity: Math.round(clamp(toFinite(src.voiceSensitivity, d.voiceSensitivity), LIMITS.voiceSensitivity[0], LIMITS.voiceSensitivity[1])),
      mode: src.mode === 'cards' ? 'cards' : 'scroll',
      targetSeconds: Math.round(clamp(toFinite(src.targetSeconds, d.targetSeconds), LIMITS.targetSeconds[0], LIMITS.targetSeconds[1])),
      snapMode: toBool(src.snapMode, d.snapMode)
    };
  }

  // Pro-only settings fall back to their free values when no active license is present.
  function sanitizeProSettings(raw, isPro) {
    const settings = normalizeSettings(raw);
    if (isPro) return settings;
    return Object.assign({}, settings, {
      voicePause: false,
      mode: 'scroll',
      targetSeconds: 0
    });
  }

  function normalizePageGeometry(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const d = DEFAULT_PAGE_GEOMETRY;
    const x = src.x === null || src.x === undefined ? null : toFinite(src.x, d.x);
    return {
      x: x === null || x === undefined ? null : Math.round(x),
      y: Math.round(toFinite(src.y, d.y)),
      width: Math.round(clamp(toFinite(src.width, d.width), LIMITS.pageWidth[0], LIMITS.pageWidth[1])),
      height: Math.round(clamp(toFinite(src.height, d.height), LIMITS.pageHeight[0], LIMITS.pageHeight[1]))
    };
  }

  function normalizePipGeometry(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const d = DEFAULT_PIP_GEOMETRY;
    return {
      width: Math.round(clamp(toFinite(src.width, d.width), LIMITS.pipWidth[0], LIMITS.pipWidth[1])),
      height: Math.round(clamp(toFinite(src.height, d.height), LIMITS.pipHeight[0], LIMITS.pipHeight[1]))
    };
  }

  function makeId(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function normalizeCards(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    raw.forEach((card) => {
      if (!card || typeof card !== 'object' || out.length >= LIMITS.cards) return;
      out.push({
        id: typeof card.id === 'string' && card.id ? card.id : makeId('card'),
        title: String(card.title == null ? '' : card.title).replace(/\s+/g, ' ').trim().slice(0, 80),
        body: String(card.body == null ? '' : card.body).replace(/\r\n/g, '\n').slice(0, 3000)
      });
    });
    return out;
  }

  function normalizeScripts(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    raw.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      let id = typeof item.id === 'string' && item.id ? item.id : makeId('scr');
      if (seen.has(id)) id = makeId('scr');
      seen.add(id);
      out.push({
        id,
        name: String(item.name == null ? '' : item.name).replace(/\s+/g, ' ').trim().slice(0, 80) || 'Untitled script',
        body: typeof item.body === 'string' ? item.body : '',
        updatedAt: Math.round(toFinite(item.updatedAt, 0))
      });
    });
    return out;
  }

  function defaultCards() {
    return DEFAULT_CARDS.map((card) => ({ id: card.id, title: card.title, body: card.body }));
  }

  function countWords(text) {
    if (typeof text !== 'string') return 0;
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function readSeconds(text, wpm) {
    const words = countWords(text);
    const rate = clamp(toFinite(wpm, DEFAULT_SETTINGS.wpm), LIMITS.wpm[0], LIMITS.wpm[1]);
    return (words / rate) * 60;
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.round(toFinite(seconds, 0)));
    if (total < 60) return total + 's';
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return secs === 0 ? mins + 'm' : mins + 'm ' + secs + 's';
  }

  // "2:00" style clock used by the target-time pacer.
  function formatClock(seconds) {
    const total = Math.max(0, Math.round(toFinite(seconds, 0)));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  // Accepts "2:00", "90", "90s", "2m" or a number of seconds.
  function parseDuration(input) {
    if (typeof input === 'number') return Number.isFinite(input) ? Math.max(0, Math.round(input)) : 0;
    const text = String(input == null ? '' : input).trim().toLowerCase();
    if (!text) return 0;
    let m = /^(\d+):([0-5]?\d)$/.exec(text);
    if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    m = /^(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds?)?$/.exec(text);
    if (m) return Math.round(parseFloat(m[1]));
    m = /^(\d+(?:\.\d+)?)\s*(m|min|mins|minutes?)$/.exec(text);
    if (m) return Math.round(parseFloat(m[1]) * 60);
    return 0;
  }

  // Words-per-minute needed to finish a script in a target duration, clamped to the allowed speed range.
  function targetWpm(text, seconds) {
    const words = countWords(text);
    const secs = Math.round(clamp(toFinite(seconds, 0), LIMITS.targetSeconds[0], LIMITS.targetSeconds[1]));
    if (!words || secs <= 0) {
      return { words, seconds: secs, wpm: 0, needed: 0, clamped: false };
    }
    const needed = (words / secs) * 60;
    const wpm = Math.round(clamp(needed, LIMITS.wpm[0], LIMITS.wpm[1]));
    return {
      words,
      seconds: secs,
      wpm,
      needed: Math.round(needed),
      clamped: needed > LIMITS.wpm[1] || needed < LIMITS.wpm[0]
    };
  }

  // Unique [BRACKETED PLACEHOLDERS], preserving first-seen casing and order.
  function extractVariables(text) {
    if (typeof text !== 'string') return [];
    const re = /\[([^\[\]\r\n]{1,80})\]/g;
    const seen = new Set();
    const out = [];
    let m;
    while ((m = re.exec(text))) {
      const label = m[1].replace(/\s+/g, ' ').trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(label);
    }
    return out;
  }

  // Replaces every [PLACEHOLDER] that has a non-empty value; empty values keep the placeholder.
  function fillPlaceholders(text, values) {
    if (typeof text !== 'string') return '';
    const src = values && typeof values === 'object' ? values : {};
    const lookup = new Map();
    Object.keys(src).forEach((key) => {
      const value = src[key];
      if (typeof value === 'string' && value.trim()) {
        lookup.set(key.replace(/\s+/g, ' ').trim().toLowerCase(), value.trim());
      }
    });
    return text.replace(/\[([^\[\]\r\n]{1,80})\]/g, (whole, inner) => {
      const key = inner.replace(/\s+/g, ' ').trim().toLowerCase();
      return lookup.has(key) ? lookup.get(key) : whole;
    });
  }

  root.OPCore = Object.freeze({
    KEYS,
    LIMITS,
    DEFAULT_SETTINGS,
    DEFAULT_PAGE_GEOMETRY,
    DEFAULT_PIP_GEOMETRY,
    SNAP_PAGE_GEOMETRY,
    SNAP_SETTINGS_PATCH,
    SNAP_FONT_SIZE,
    SAMPLE_SCRIPT,
    DEFAULT_CARDS,
    clamp,
    normalizeSettings,
    sanitizeProSettings,
    normalizePageGeometry,
    normalizePipGeometry,
    normalizeCards,
    normalizeScripts,
    defaultCards,
    makeId,
    countWords,
    readSeconds,
    formatTime,
    formatClock,
    parseDuration,
    targetWpm,
    extractVariables,
    fillPlaceholders
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
