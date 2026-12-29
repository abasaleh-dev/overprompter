/*
 * OverPrompter — shared teleprompter UI engine.
 * Used by the in-page overlay (Shadow DOM) and the floating PiP window.
 */
(function (root) {
  'use strict';

  const core = root.OPCore;
  if (!core) return;

  const ICONS = {
    restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.8-6.5"/><path d="M3 4.5V9h4.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
    tune: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M18 7h2M4 17h2M11 17h9M4 12h5M14 12h6"/><circle cx="15.5" cy="7" r="2.2"/><circle cx="8.5" cy="17" r="2.2"/><circle cx="11.5" cy="12" r="2.2"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="6" width="12.4" height="12" rx="2.4"/><path d="M15.2 10.4l4.6-2.6v8.4l-4.6-2.6z"/></svg>'
  };

  const COUNTDOWN_MS = 3000;
  const SILENCE_MS = 500;
  const PRO_TAG = '<span class="op-pro-tag" data-ref="__TAG__">Pro</span>';

  function tag(ref) {
    return PRO_TAG.replace('__TAG__', ref);
  }

  const TEMPLATE = `
    <div class="op-layer">
      <section class="op-panel" role="region" aria-label="OverPrompter teleprompter">
        <header class="op-bar">
          <div class="op-grip" data-ref="grip" title="Drag to move">
            <span class="op-grip-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
            <span class="op-brand">Over<b>Prompter</b></span>
          </div>
          <div class="op-actions">
            <button class="op-btn" type="button" data-act="restart" aria-label="Retake from top" title="Retake from top with 3-second countdown (R)">${ICONS.restart}</button>
            <button class="op-btn op-btn-play" type="button" data-act="play" aria-label="Play" title="Play / pause (Space)">${ICONS.play}</button>
            <div class="op-stepper" role="group" aria-label="Reading speed">
              <button class="op-step" type="button" data-act="slower" aria-label="Slow down" title="Slow down (↓)">−</button>
              <span class="op-step-val"><b data-ref="wpmVal">150</b><small>wpm</small></span>
              <button class="op-step" type="button" data-act="faster" aria-label="Speed up" title="Speed up (↑)">+</button>
            </div>
            <button class="op-btn op-btn-voice" type="button" data-act="voice" data-ref="voiceBtn" aria-pressed="false" aria-label="Toggle Voice-Pause" title="Voice-Pause: scroll only while you speak (Pro)">${ICONS.mic}<span class="op-mic-dot" data-ref="micDot"></span></button>
            <button class="op-btn op-btn-snap" type="button" data-act="snap" data-ref="snapBtn" aria-pressed="false" aria-label="Toggle Webcam-Snap preset" title="Webcam-Snap: locked strip under your webcam">${ICONS.camera}</button>
            <button class="op-btn" type="button" data-act="tune" data-ref="tuneBtn" aria-label="Tune overlay" aria-expanded="false" title="Tune (T)">${ICONS.tune}</button>
            <button class="op-btn op-btn-close" type="button" data-act="close" aria-label="Close teleprompter" title="Close (Esc)">${ICONS.close}</button>
          </div>
        </header>

        <div class="op-tabs" data-ref="tabs" role="tablist" aria-label="Cue cards" hidden></div>

        <div class="op-tune" data-ref="tune" hidden>
          <div class="op-tune-grid">
            <label class="op-field">
              <span class="op-field-top"><span>Background</span><output data-ref="bgOut">30%</output></span>
              <input type="range" data-set="bgOpacity" data-ref="bgRange" min="0" max="100" step="1" aria-label="Background opacity">
            </label>
            <label class="op-field">
              <span class="op-field-top"><span>Text size</span><output data-ref="fontOut">44px</output></span>
              <input type="range" data-set="fontSize" data-ref="fontRange" min="20" max="96" step="1" aria-label="Text size in pixels">
            </label>
            <label class="op-field">
              <span class="op-field-top"><span>Reading speed</span><output data-ref="wpmOut">150 wpm</output></span>
              <input type="range" data-set="wpm" data-ref="wpmRange" min="60" max="320" step="5" aria-label="Reading speed in words per minute">
            </label>
            <label class="op-field">
              <span class="op-field-top"><span>Read line</span><output data-ref="guideOut">34%</output></span>
              <input type="range" data-set="guide" data-ref="guideRange" min="20" max="60" step="1" aria-label="Reading line height">
            </label>

            <div class="op-voice-field">
              <button type="button" class="op-chip" data-toggle="voicePause" data-ref="voiceToggle" aria-pressed="false"><span class="op-mic-dot" data-ref="micDot2"></span><span data-ref="voiceLabel">Voice-pause</span>${tag('voiceProTag')}</button>
              <label class="op-field op-sens-field">
                <span class="op-field-top"><span>Sensitivity</span><output data-ref="sensOut">60%</output></span>
                <input type="range" data-set="voiceSensitivity" data-ref="sensRange" min="0" max="100" step="1" aria-label="Voice sensitivity">
              </label>
            </div>

            <div class="op-target">
              <span class="op-target-label">Target time ${tag('targetProTag')}</span>
              <div class="op-target-btns" role="group" aria-label="Target time">
                <button type="button" class="op-chip" data-act="target" data-target="60">1:00</button>
                <button type="button" class="op-chip" data-act="target" data-target="120">2:00</button>
                <button type="button" class="op-chip" data-act="target" data-target="180">3:00</button>
                <button type="button" class="op-chip" data-act="target" data-target="0" data-ref="targetOff">Off</button>
              </div>
            </div>

            <div class="op-chips">
              <button type="button" class="op-chip" data-toggle="mode" data-ref="modeBtn" aria-pressed="false"><span data-ref="modeLabel">Mode: Scroll</span>${tag('modeProTag')}</button>
              <button type="button" class="op-chip" data-toggle="mirrorX" data-ref="mirrorXBtn" aria-pressed="false"><span class="op-chip-dot"></span>Mirror ↔</button>
              <button type="button" class="op-chip" data-toggle="mirrorY" data-ref="mirrorYBtn" aria-pressed="false"><span class="op-chip-dot"></span>Mirror ↕</button>
              <button type="button" class="op-chip" data-toggle="align" data-ref="alignBtn"><span data-ref="alignLabel">Align: Center</span></button>
              <button type="button" class="op-chip" data-toggle="autoHide" data-ref="autoHideBtn"><span class="op-chip-dot"></span><span data-ref="autoHideLabel">Auto-hide controls</span></button>
            </div>
          </div>
          <p class="op-tune-hint">Space play/pause · R retake (3s countdown) · ↑ ↓ speed · + − text size · M mirror · T tune · Alt+1–9 cue cards · Esc close</p>
        </div>

        <div class="op-stage">
          <div class="op-viewport" data-ref="viewport">
            <div class="op-track" data-ref="track">
              <div class="op-text" data-ref="text"></div>
            </div>
          </div>
          <div class="op-cards" data-ref="cardsPane" hidden>
            <div class="op-cards-inner" data-ref="cardsInner"></div>
          </div>
          <div class="op-guide" aria-hidden="true"></div>
          <button class="op-bigplay" type="button" data-act="play" aria-label="Start teleprompter">${ICONS.play}</button>
          <div class="op-empty" data-ref="empty" hidden>
            <div class="op-empty-title">No script yet</div>
            <div class="op-empty-text">Open OverPrompter Studio and paste your script to start scrolling.</div>
            <button class="op-empty-btn" type="button" data-act="studio">Open editor</button>
          </div>
          <div class="op-countdown" data-ref="countdown" hidden aria-live="assertive">
            <span class="op-countdown-num" data-ref="countdownNum">3</span>
            <small>Get ready…</small>
          </div>
        </div>

        <div class="op-progress" data-ref="progressBar" aria-hidden="true"><span data-ref="progress"></span></div>
        <div class="op-resize" data-ref="resize" title="Drag to resize"></div>
        <div class="op-toast" data-ref="toast" role="status" aria-live="polite"></div>
      </section>
    </div>
  `;

  function isEditable(el) {
    if (!el || !el.tagName) return false;
    const tagName = el.tagName.toLowerCase();
    if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') return true;
    return Boolean(el.isContentEditable);
  }

  function voiceFailureMessage(error) {
    const name = String((error && error.name) || '');
    const text = String((error && error.message) || error || '');
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || /denied|permission/i.test(text)) {
      return 'Microphone permission denied — allow mic access and toggle Voice-Pause again';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'No microphone found';
    if (name === 'NotReadableError' || name === 'TrackStartError') return 'Microphone is busy in another app';
    if (/unsupported|AudioContext/i.test(text) || name === 'SecurityError') {
      return 'Microphone is blocked on this page — try Voice-Pause in the floating window';
    }
    return "Couldn't start Voice-Pause" + (text ? ': ' + text : '');
  }

  function createPrompter(options) {
    const opts = options || {};
    const doc = opts.doc;
    const container = opts.container;
    const mode = opts.mode === 'pip' ? 'pip' : 'page';
    const isPage = mode === 'page';
    const adapters = opts.adapters || {};
    const win = doc.defaultView;
    const now = () => (win.performance && typeof win.performance.now === 'function' ? win.performance.now() : Date.now());

    const wrap = doc.createElement('div');
    wrap.className = 'op-root';
    wrap.innerHTML = TEMPLATE;
    container.appendChild(wrap);

    const $ = (selector) => wrap.querySelector(selector);
    const $$ = (selector) => Array.prototype.slice.call(wrap.querySelectorAll(selector));

    const panel = $('.op-panel');
    const stage = $('.op-stage');
    const viewportEl = $('[data-ref="viewport"]');
    const trackEl = $('[data-ref="track"]');
    const textEl = $('[data-ref="text"]');
    const emptyEl = $('[data-ref="empty"]');
    const tuneEl = $('[data-ref="tune"]');
    const tuneBtn = $('[data-ref="tuneBtn"]');
    const gripEl = $('[data-ref="grip"]');
    const resizeEl = $('[data-ref="resize"]');
    const progressBar = $('[data-ref="progressBar"]');
    const progressEl = $('[data-ref="progress"]');
    const toastEl = $('[data-ref="toast"]');
    const tabsEl = $('[data-ref="tabs"]');
    const cardsPane = $('[data-ref="cardsPane"]');
    const cardsInner = $('[data-ref="cardsInner"]');
    const countdownEl = $('[data-ref="countdown"]');
    const countdownNum = $('[data-ref="countdownNum"]');
    const wpmVal = $('[data-ref="wpmVal"]');
    const bgRange = $('[data-ref="bgRange"]');
    const fontRange = $('[data-ref="fontRange"]');
    const wpmRange = $('[data-ref="wpmRange"]');
    const guideRange = $('[data-ref="guideRange"]');
    const bgOut = $('[data-ref="bgOut"]');
    const fontOut = $('[data-ref="fontOut"]');
    const wpmOut = $('[data-ref="wpmOut"]');
    const guideOut = $('[data-ref="guideOut"]');
    const mirrorXBtn = $('[data-ref="mirrorXBtn"]');
    const mirrorYBtn = $('[data-ref="mirrorYBtn"]');
    const alignBtn = $('[data-ref="alignBtn"]');
    const alignLabel = $('[data-ref="alignLabel"]');
    const autoHideBtn = $('[data-ref="autoHideBtn"]');
    const autoHideLabel = $('[data-ref="autoHideLabel"]');
    const voiceBtn = $('[data-ref="voiceBtn"]');
    const snapBtn = $('[data-ref="snapBtn"]');
    const voiceToggle = $('[data-ref="voiceToggle"]');
    const voiceLabel = $('[data-ref="voiceLabel"]');
    const sensRange = $('[data-ref="sensRange"]');
    const sensOut = $('[data-ref="sensOut"]');
    const modeBtn = $('[data-ref="modeBtn"]');
    const modeLabel = $('[data-ref="modeLabel"]');
    const proTags = [voiceLabel.parentNode.querySelector('.op-pro-tag'), $('[data-ref="targetProTag"]'), $('[data-ref="modeProTag"]')].filter(Boolean);
    const targetBtns = $$('[data-act="target"]');
    const micDots = [$('[data-ref="micDot"]'), $('[data-ref="micDot2"]')].filter(Boolean);
    const playBtns = $$('[data-act="play"]');
    const barPlayBtn = $('.op-btn-play');

    let settings = core.normalizeSettings(adapters.getSettings ? adapters.getSettings() : null);
    let geometry = core.normalizePageGeometry(adapters.getGeometry ? adapters.getGeometry() : null);
    let cards = core.normalizeCards(adapters.getCards ? adapters.getCards() : []);
    let activeCard = 0;
    let script = '';
    let words = 0;
    let offset = 0;
    let maxOffset = 0;
    let pxPerSec = 0;
    let playing = false;
    let ended = false;
    let visible = false;
    let destroyed = false;
    let rafId = null;
    let lastTs = 0;
    let elapsed = 0;
    let tuneOpen = false;
    let idleTimer = null;
    let toastTimer = null;
    let dragState = null;
    let resizeState = null;
    let currentRect = null;
    let resizeObserver = null;
    let snapPrev = null;

    let countdownActive = false;
    let countdownEnds = 0;
    let countdownShown = 3;

    let modeSignature = '';

    const voice = {
      active: false,
      starting: false,
      token: 0,
      stream: null,
      ctx: null,
      source: null,
      analyser: null,
      data: null,
      level: 0,
      lastLoud: -Infinity
    };

    const initialScript = adapters.getScript ? adapters.getScript() : '';
    script = typeof initialScript === 'string' ? initialScript : '';

    /* ───────────── Pro helpers ───────────── */

    function isPro() {
      try {
        return Boolean(adapters.isPro && adapters.isPro());
      } catch (_) {
        return false;
      }
    }

    function cardsMode() {
      return isPro() && settings.mode === 'cards';
    }

    function targetSeconds() {
      return isPro() ? settings.targetSeconds : 0;
    }

    function voiceWanted() {
      // Voice-Pause gates the scrolling engine, so it rests while Cue Cards mode is showing.
      return isPro() && settings.voicePause && !cardsMode();
    }

    function proToast(feature) {
      showToast(feature + ' is a Pro feature — unlock in Studio', 1900);
      wake(true);
      try {
        if (adapters.onRequestUpgrade) adapters.onRequestUpgrade(feature);
      } catch (_) { /* ignore */ }
    }

    /* ───────────── Settings ───────────── */

    function applySettings() {
      const bgAlpha = isPage ? settings.bgOpacity : 0.25 + settings.bgOpacity * 0.75;
      panel.style.setProperty('--bg-alpha', bgAlpha.toFixed(3));
      panel.style.setProperty('--guide', String(settings.guide));
      panel.style.setProperty('--font-size', settings.fontSize + 'px');
      panel.style.setProperty('--align', settings.align);
      viewportEl.style.setProperty('--mx', settings.mirrorX ? '-1' : '1');
      viewportEl.style.setProperty('--my', settings.mirrorY ? '-1' : '1');
      panel.classList.toggle('is-snap', settings.snapMode);

      const pro = isPro();
      wpmVal.textContent = String(settings.wpm);
      bgRange.value = String(Math.round(settings.bgOpacity * 100));
      fontRange.value = String(settings.fontSize);
      wpmRange.value = String(settings.wpm);
      guideRange.value = String(Math.round(settings.guide * 100));
      bgOut.textContent = Math.round(settings.bgOpacity * 100) + '%';
      fontOut.textContent = settings.fontSize + 'px';
      wpmOut.textContent = settings.wpm + ' wpm';
      guideOut.textContent = Math.round(settings.guide * 100) + '%';

      mirrorXBtn.classList.toggle('is-active', settings.mirrorX);
      mirrorXBtn.setAttribute('aria-pressed', String(settings.mirrorX));
      mirrorYBtn.classList.toggle('is-active', settings.mirrorY);
      mirrorYBtn.setAttribute('aria-pressed', String(settings.mirrorY));
      alignLabel.textContent = settings.align === 'center' ? 'Align: Center' : 'Align: Left';
      autoHideBtn.classList.toggle('is-active', settings.autoHide);
      autoHideBtn.setAttribute('aria-pressed', String(settings.autoHide));
      autoHideLabel.textContent = settings.autoHide ? 'Auto-hide controls' : 'Controls always visible';

      snapBtn.classList.toggle('is-active', settings.snapMode);
      snapBtn.setAttribute('aria-pressed', String(settings.snapMode));

      proTags.forEach((tagEl) => { tagEl.hidden = pro; });

      if (pro) {
        targetBtns.forEach((btn) => {
          const val = Number(btn.dataset.target);
          const active = val === 0 ? settings.targetSeconds === 0 : settings.targetSeconds === val;
          btn.classList.toggle('is-active', active);
        });
      } else {
        targetBtns.forEach((btn) => {
          btn.classList.toggle('is-active', Number(btn.dataset.target) === 0);
        });
      }

      const cardsOn = cardsMode();
      modeBtn.classList.toggle('is-active', cardsOn);
      modeBtn.setAttribute('aria-pressed', String(cardsOn));
      modeLabel.textContent = 'Mode: ' + (cardsOn ? 'Cue Cards' : 'Scroll');

      sensRange.value = String(settings.voiceSensitivity);
      sensOut.textContent = settings.voiceSensitivity + '%';
      sensRange.disabled = !pro;
      sensRange.closest('.op-sens-field').classList.toggle('is-locked', !pro);

      syncModeUI(false);
      updateVoiceUI();
      syncVoice();
    }

    function commitSettings(patch) {
      const prev = settings;
      const next = core.normalizeSettings(Object.assign({}, settings, patch));
      let changed = false;
      Object.keys(next).forEach((key) => {
        if (next[key] !== prev[key]) changed = true;
      });
      if (!changed) return next;
      settings = next;
      applySettings();
      if (visible) {
        if (isPage) applyGeometry();
        if (cardsMode()) applyOffset();
        else recalc();
      }
      if (adapters.onSettingsChange) adapters.onSettingsChange(next, patch);
      return next;
    }

    /* ───────────── Script & playback ───────────── */

    function renderScript() {
      words = core.countWords(script);
      const isEmpty = words === 0;
      textEl.textContent = '';
      if (!isEmpty) {
        const paras = script.replace(/\r\n/g, '\n').trim().split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean);
        paras.forEach((para) => {
          const p = doc.createElement('p');
          p.textContent = para;
          textEl.appendChild(p);
        });
      }
      panel.classList.toggle('is-empty', isEmpty);
      emptyEl.hidden = !isEmpty;
      playBtns.forEach((btn) => { btn.disabled = isEmpty; });
      offset = 0;
      ended = false;
      elapsed = 0;
      pauseInternal();
      updatePlayUI();
      applyOffset();
      if (visible) recalc();
    }

    function progressRatio() {
      if (cardsMode()) return cards.length ? (activeCard + 1) / cards.length : 0;
      return maxOffset > 0 ? offset / maxOffset : 0;
    }

    function updatePacingUI() {
      const target = targetSeconds();
      const inScroll = !cardsMode();
      let state = '';
      if (target > 0 && inScroll) {
        const ratio = elapsed / target;
        state = ratio >= 1 ? 'over' : (ratio >= 0.8 ? 'last' : 'good');
      }
      progressBar.classList.toggle('is-pacing', Boolean(target > 0 && inScroll));
      progressBar.classList.toggle('is-good', state === 'good');
      progressBar.classList.toggle('is-last', state === 'last');
      progressBar.classList.toggle('is-over', state === 'over');
      panel.dataset.pace = state;
    }

    function applyOffset() {
      if (!cardsMode()) {
        trackEl.style.transform = 'translate3d(0,' + (-offset).toFixed(2) + 'px,0)';
      }
      const ratio = progressRatio();
      progressEl.style.transform = 'scaleX(' + core.clamp(ratio, 0, 1).toFixed(4) + ')';
      updatePacingUI();
    }

    function recalc() {
      if (!visible) return;
      const viewportHeight = viewportEl.clientHeight;
      if (!viewportHeight) return;
      const padTop = Math.round(viewportHeight * settings.guide);
      const padBottom = Math.max(8, viewportHeight - padTop);
      textEl.style.paddingTop = padTop + 'px';
      textEl.style.paddingBottom = padBottom + 'px';
      const contentHeight = textEl.scrollHeight;
      maxOffset = Math.max(0, contentHeight - viewportHeight);
      const duration = words > 0 ? (words / settings.wpm) * 60 : 0;
      pxPerSec = duration > 0 ? maxOffset / duration : 0;
      offset = core.clamp(offset, 0, maxOffset);
      applyOffset();
    }

    function stopRaf() {
      if (rafId !== null) {
        try { win.cancelAnimationFrame(rafId); } catch (_) { /* ignore */ }
        rafId = null;
      }
      lastTs = 0;
    }

    /* ───────────── Voice-Pause (local Web Audio analysis) ───────────── */

    function voiceThreshold() {
      return 0.01 + ((100 - settings.voiceSensitivity) / 100) * 0.07;
    }

    function updateVoiceUI() {
      const on = voiceWanted();
      voiceBtn.classList.toggle('is-active', on);
      voiceBtn.setAttribute('aria-pressed', String(on));
      voiceToggle.classList.toggle('is-active', on);
      voiceToggle.setAttribute('aria-pressed', String(on));
      voiceLabel.textContent = on ? (voice.starting ? 'Voice-pause: starting…' : 'Voice-pause: On') : 'Voice-pause';
      micDots.forEach((dot) => {
        dot.classList.toggle('is-live', on && voice.active);
        dot.classList.toggle('is-starting', on && voice.starting);
      });
      if (!voice.active) {
        panel.style.setProperty('--mic-level', '0');
        micDots.forEach((dot) => dot.classList.remove('is-hot'));
      }
    }

    function setMicHot(hot) {
      micDots.forEach((dot) => dot.classList.toggle('is-hot', Boolean(hot)));
    }

    function syncVoice() {
      if (!visible || destroyed) {
        if (voice.active || voice.starting) stopVoice();
        return;
      }
      if (voiceWanted()) {
        if (!voice.active && !voice.starting) startVoice();
      } else if (voice.active || voice.starting) {
        stopVoice();
      }
    }

    async function startVoice() {
      if (voice.active || voice.starting) return;
      const nav = (win && win.navigator) || root.navigator;
      const md = nav && nav.mediaDevices;
      if (!md || typeof md.getUserMedia !== 'function') {
        voiceFail({ name: 'SecurityError', message: 'unsupported' });
        return;
      }
      voice.starting = true;
      const token = ++voice.token;
      updateVoiceUI();
      try {
        const stream = await md.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        if (token !== voice.token || !voiceWanted() || !visible || destroyed) {
          try { stream.getTracks().forEach((track) => track.stop()); } catch (_) { /* ignore */ }
          if (token === voice.token) {
            voice.starting = false;
            updateVoiceUI();
          }
          return;
        }
        const AC = win.AudioContext || win.webkitAudioContext || root.AudioContext || root.webkitAudioContext;
        if (!AC) {
          try { stream.getTracks().forEach((track) => track.stop()); } catch (_) { /* ignore */ }
          throw new Error('AudioContext unavailable');
        }
        const ctx = new AC();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.45;
        source.connect(analyser);
        voice.stream = stream;
        voice.ctx = ctx;
        voice.source = source;
        voice.analyser = analyser;
        voice.data = new Uint8Array(analyser.fftSize);
        voice.active = true;
        voice.starting = false;
        voice.level = 0;
        voice.lastLoud = -Infinity;
        if (ctx.state === 'suspended') {
          try { await ctx.resume(); } catch (_) { /* ignore */ }
        }
        updateVoiceUI();
        showToast('Voice-pause on · start talking to scroll', 1700);
        wake();
      } catch (error) {
        if (token !== voice.token) return;
        voice.starting = false;
        voiceFail(error);
      }
    }

    function voiceFail(error) {
      if (voiceWanted()) commitSettings({ voicePause: false });
      updateVoiceUI();
      showToast(voiceFailureMessage(error), 2400);
      wake(true);
    }

    function stopVoice() {
      voice.token++;
      voice.starting = false;
      if (voice.stream) {
        try { voice.stream.getTracks().forEach((track) => track.stop()); } catch (_) { /* ignore */ }
      }
      if (voice.source) {
        try { voice.source.disconnect(); } catch (_) { /* ignore */ }
      }
      if (voice.ctx) {
        try {
          const closing = voice.ctx.close();
          if (closing && typeof closing.catch === 'function') closing.catch(() => {});
        } catch (_) { /* ignore */ }
      }
      voice.active = false;
      voice.stream = null;
      voice.ctx = null;
      voice.source = null;
      voice.analyser = null;
      voice.data = null;
      voice.level = 0;
      voice.lastLoud = -Infinity;
      panel.style.setProperty('--mic-level', '0');
      updateVoiceUI();
    }

    function readVoiceLevel() {
      if (!voice.active || !voice.analyser || !voice.data) return -1;
      voice.analyser.getByteTimeDomainData(voice.data);
      const data = voice.data;
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      return Math.sqrt(sum / data.length);
    }

    /* ───────────── Countdown / retake ───────────── */

    function restartCountdownAnim() {
      countdownNum.classList.remove('is-pop');
      void countdownNum.offsetWidth;
      countdownNum.classList.add('is-pop');
    }

    function startCountdown() {
      countdownActive = true;
      countdownShown = 3;
      countdownEnds = now() + COUNTDOWN_MS;
      countdownNum.textContent = '3';
      countdownEl.hidden = false;
      panel.classList.add('is-counting');
      restartCountdownAnim();
    }

    function cancelCountdown() {
      countdownActive = false;
      countdownEl.hidden = true;
      panel.classList.remove('is-counting');
    }

    /* ───────────── Playback loop ───────────── */

    function frame(ts) {
      rafId = null;
      if (!playing || !visible) return;

      if (countdownActive) {
        const remaining = countdownEnds - ts;
        const num = Math.max(1, Math.ceil(remaining / 1000));
        if (num !== countdownShown) {
          countdownShown = num;
          countdownNum.textContent = String(num);
          restartCountdownAnim();
        }
        if (remaining <= 0) {
          cancelCountdown();
          lastTs = 0;
          updatePlayUI();
          wake();
        }
        rafId = win.requestAnimationFrame(frame);
        return;
      }

      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      let gateOpen = true;
      if (voiceWanted()) {
        if (voice.active) {
          const rms = readVoiceLevel();
          const loud = rms >= voiceThreshold();
          if (loud) voice.lastLoud = ts;
          gateOpen = loud || (ts - voice.lastLoud) <= SILENCE_MS;
          voice.level = rms;
          panel.style.setProperty('--mic-level', Math.max(0, Math.min(1, rms * 9)).toFixed(3));
          setMicHot(loud);
        } else {
          // Wait for the mic permission / analyser rather than scrolling ungated.
          gateOpen = false;
          setMicHot(false);
        }
      } else if (voice.active) {
        setMicHot(false);
      }

      if (!gateOpen) {
        rafId = win.requestAnimationFrame(frame);
        return;
      }

      elapsed += dt;
      offset = Math.min(maxOffset, offset + pxPerSec * dt);
      applyOffset();
      if (offset >= maxOffset - 0.01) {
        playing = false;
        ended = true;
        updatePlayUI();
        wake(true);
        showToast('Finished · press R to retake', 1900);
        return;
      }
      rafId = win.requestAnimationFrame(frame);
    }

    function pauseInternal() {
      playing = false;
      cancelCountdown();
      stopRaf();
    }

    function updatePlayUI() {
      panel.classList.toggle('is-playing', playing);
      panel.classList.toggle('is-ended', ended);
      panel.classList.toggle('is-counting', countdownActive);
      if (barPlayBtn) {
        barPlayBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
        const label = playing ? (countdownActive ? 'Pause countdown' : 'Pause') : (ended ? 'Replay' : 'Play');
        barPlayBtn.setAttribute('aria-label', label);
        barPlayBtn.title = label + ' (Space)';
      }
      const bigPlay = $('.op-bigplay');
      if (bigPlay) bigPlay.setAttribute('aria-label', ended ? 'Replay teleprompter' : 'Start teleprompter');
    }

    function togglePlay() {
      if (cardsMode()) {
        showToast('Cue Cards mode — press Alt+1–9 to switch cards');
        return;
      }
      if (words === 0) {
        showToast('Add a script in OverPrompter Studio first');
        return;
      }
      if (countdownActive) {
        pauseInternal();
        updatePlayUI();
        wake(true);
        return;
      }
      if (playing) {
        pauseInternal();
        updatePlayUI();
        wake(true);
        return;
      }
      if (ended || offset >= maxOffset - 0.5) {
        offset = 0;
        ended = false;
        elapsed = 0;
        applyOffset();
      }
      recalc();
      playing = true;
      lastTs = 0;
      updatePlayUI();
      if (rafId === null) rafId = win.requestAnimationFrame(frame);
      wake();
    }

    // "R" — retake: back to the top, a clean 3-2-1 countdown, then scroll.
    function retake() {
      if (cardsMode()) {
        showToast('Cue Cards mode is on — switch to Scroll mode to retake');
        return;
      }
      if (words === 0) {
        showToast('Add a script in OverPrompter Studio first');
        return;
      }
      stopRaf();
      cancelCountdown();
      offset = 0;
      ended = false;
      elapsed = 0;
      applyOffset();
      recalc();
      playing = true;
      lastTs = 0;
      startCountdown();
      updatePlayUI();
      rafId = win.requestAnimationFrame(frame);
      wake(true);
    }

    function nudge(key, delta, label, unit) {
      const nextValue = core.clamp(settings[key] + delta, core.LIMITS[key][0], core.LIMITS[key][1]);
      if (nextValue === settings[key]) return;
      const patch = {};
      patch[key] = nextValue;
      commitSettings(patch);
      const suffix = unit === 'px' ? 'px' : ' ' + unit;
      showToast(label + ' ' + settings[key] + suffix, 900);
    }

    /* ───────────── Pro controls: voice, target time, mode, snap ───────────── */

    function toggleVoice() {
      if (!isPro()) {
        proToast('Voice-Pause');
        return;
      }
      const next = !settings.voicePause;
      commitSettings({ voicePause: next });
      if (!next) showToast('Voice-pause off', 900);
      wake();
    }

    function setTarget(sec) {
      if (!isPro()) {
        proToast('Target-time auto-pacer');
        return;
      }
      const value = Math.round(core.clamp(Number(sec) || 0, 0, 3600));
      if (value <= 0) {
        commitSettings({ targetSeconds: 0 });
        showToast('Target time off', 1000);
        return;
      }
      if (words === 0) {
        showToast('Add a script in OverPrompter Studio first');
        return;
      }
      const calc = core.targetWpm(script, value);
      commitSettings({ wpm: calc.wpm, targetSeconds: value });
      let message = 'Target ' + core.formatClock(value) + ' → ' + calc.wpm + ' wpm';
      if (calc.needed > core.LIMITS.wpm[1]) message += ' (max speed)';
      else if (calc.needed < core.LIMITS.wpm[0]) message += ' (min speed)';
      showToast(message, 2000);
      wake();
    }

    function toggleMode() {
      if (!isPro()) {
        proToast('Cue Cards mode');
        return;
      }
      commitSettings({ mode: settings.mode === 'cards' ? 'scroll' : 'cards' });
      showToast(cardsMode() ? 'Cue Cards mode on · Alt+1–9 to switch cards' : 'Scroll mode on', 1600);
      wake(true);
    }

    function toggleSnap() {
      if (settings.snapMode) {
        let patch = { snapMode: false };
        let geom = null;
        if (snapPrev) {
          // Restore only what the snap preset overrode; keep speed/target/voice changes made while snapped.
          patch = Object.assign({}, snapPrev.settings, { snapMode: false });
          geom = snapPrev.geometry;
          snapPrev = null;
        }
        if (isPage && geom) {
          geometry = core.normalizePageGeometry(geom);
          if (adapters.onGeometryChange) adapters.onGeometryChange(Object.assign({}, geometry));
        }
        commitSettings(patch);
        if (visible) {
          if (isPage) applyGeometry();
          if (cardsMode()) applyOffset();
          else recalc();
        }
        showToast('Webcam-Snap off', 1100);
        wake(true);
        return;
      }

      snapPrev = {
        settings: {
          bgOpacity: settings.bgOpacity,
          guide: settings.guide,
          align: settings.align,
          autoHide: settings.autoHide,
          fontSize: settings.fontSize
        },
        geometry: Object.assign({}, geometry)
      };
      const patch = Object.assign({}, core.SNAP_SETTINGS_PATCH, {
        fontSize: Math.min(settings.fontSize, core.SNAP_FONT_SIZE)
      });
      if (isPage) {
        const vw = win.innerWidth || doc.documentElement.clientWidth || 0;
        const width = Math.round(core.clamp(Math.min(core.SNAP_PAGE_GEOMETRY.width, Math.max(320, vw - 24)), core.LIMITS.pageWidth[0], core.LIMITS.pageWidth[1]));
        geometry = core.normalizePageGeometry({
          x: null,
          y: core.SNAP_PAGE_GEOMETRY.y,
          width,
          height: core.SNAP_PAGE_GEOMETRY.height
        });
        if (adapters.onGeometryChange) adapters.onGeometryChange(Object.assign({}, geometry));
      }
      commitSettings(patch);
      if (visible) {
        if (isPage) applyGeometry();
        if (cardsMode()) applyOffset();
        else recalc();
      }
      showToast(isPage ? 'Webcam-Snap on — locked under your webcam' : 'Webcam-Snap on — drag this window under your webcam', 1800);
      wake(true);
    }

    /* ───────────── Cue cards mode ───────────── */

    function renderCardBody(containerEl, body) {
      const lines = String(body || '').replace(/\r\n/g, '\n').split('\n');
      let list = null;
      lines.forEach((raw) => {
        const line = raw.trim();
        if (!line) {
          list = null;
          return;
        }
        const bullet = /^[-*•]\s+/.exec(line);
        if (bullet) {
          if (!list) {
            list = doc.createElement('ul');
            containerEl.appendChild(list);
          }
          const li = doc.createElement('li');
          li.textContent = line.slice(bullet[0].length);
          list.appendChild(li);
        } else {
          list = null;
          const p = doc.createElement('p');
          p.textContent = line;
          containerEl.appendChild(p);
        }
      });
    }

    function renderCardsUI() {
      tabsEl.textContent = '';
      cardsInner.textContent = '';
      if (!cardsMode()) return;

      if (activeCard >= cards.length) activeCard = Math.max(0, cards.length - 1);

      cards.forEach((card, index) => {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'op-tab' + (index === activeCard ? ' is-active' : '');
        btn.dataset.cardIndex = String(index);
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(index === activeCard));
        btn.title = index < 9 ? 'Alt+' + (index + 1) : 'Click to show this card';
        const num = doc.createElement('span');
        num.className = 'op-tab-num';
        num.textContent = index < 9 ? String(index + 1) : '•';
        const label = doc.createElement('span');
        label.className = 'op-tab-label';
        label.textContent = card.title || 'Card ' + (index + 1);
        btn.appendChild(num);
        btn.appendChild(label);
        tabsEl.appendChild(btn);
      });

      if (!cards.length) {
        const empty = doc.createElement('div');
        empty.className = 'op-cards-empty';
        const title = doc.createElement('div');
        title.className = 'op-empty-title';
        title.textContent = 'No cue cards yet';
        const text = doc.createElement('div');
        text.className = 'op-empty-text';
        text.textContent = 'Add 5–10 talking points in OverPrompter Studio, then press Alt+1–9 to jump between them.';
        const openBtn = doc.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'op-empty-btn';
        openBtn.dataset.act = 'studio';
        openBtn.textContent = 'Open editor';
        empty.appendChild(title);
        empty.appendChild(text);
        empty.appendChild(openBtn);
        cardsInner.appendChild(empty);
        return;
      }

      const card = cards[activeCard] || { title: '', body: '' };
      const meta = doc.createElement('div');
      meta.className = 'op-card-meta';
      meta.textContent = 'Card ' + (activeCard + 1) + ' of ' + cards.length;
      const title = doc.createElement('h3');
      title.className = 'op-card-title';
      title.textContent = card.title || 'Untitled card';
      const body = doc.createElement('div');
      body.className = 'op-card-body';
      renderCardBody(body, card.body);
      cardsInner.appendChild(meta);
      cardsInner.appendChild(title);
      cardsInner.appendChild(body);
    }

    function applyModeClasses() {
      const on = cardsMode();
      panel.classList.toggle('is-cards', on);
      tabsEl.hidden = !on;
      cardsPane.hidden = !on;
      if (on) {
        panel.classList.remove('is-idle');
        clearIdle();
      }
    }

    function syncModeUI(force) {
      const on = cardsMode();
      const signature = JSON.stringify([on, activeCard, cards]);
      if (!force && signature === modeSignature) {
        updatePacingUI();
        return;
      }
      modeSignature = signature;
      if (on) {
        if (activeCard >= cards.length) activeCard = Math.max(0, cards.length - 1);
        if (activeCard < 0) activeCard = 0;
        if (playing || countdownActive) {
          pauseInternal();
          updatePlayUI();
        }
      }
      applyModeClasses();
      renderCardsUI();
      applyOffset();
    }

    function selectCard(index, announce) {
      if (!cardsMode() || !cards.length) return;
      const next = core.clamp(index, 0, cards.length - 1);
      if (next === activeCard) return;
      activeCard = next;
      syncModeUI(true);
      applyOffset();
      wake();
      if (announce) showToast('Card ' + (next + 1) + ' · ' + (cards[next].title || 'Untitled'), 1000);
    }

    /* ───────────── Controls visibility / toast / tune ───────────── */

    function clearIdle() {
      if (idleTimer !== null) {
        win.clearTimeout(idleTimer);
        idleTimer = null;
      }
    }

    function wake(force) {
      if (!visible) return;
      clearIdle();
      panel.classList.remove('is-idle');
      if (playing && !cardsMode() && settings.autoHide && !tuneOpen && !force) {
        idleTimer = win.setTimeout(() => {
          idleTimer = null;
          if (visible && playing && !cardsMode() && settings.autoHide && !tuneOpen) {
            panel.classList.add('is-idle');
          }
        }, 2000);
      }
    }

    function showToast(message, duration) {
      if (!visible) return;
      wake();
      toastEl.textContent = message;
      toastEl.classList.add('is-visible');
      if (toastTimer !== null) win.clearTimeout(toastTimer);
      toastTimer = win.setTimeout(() => {
        toastTimer = null;
        toastEl.classList.remove('is-visible');
      }, duration || 1300);
    }

    function setTune(open) {
      tuneOpen = Boolean(open);
      tuneEl.hidden = !tuneOpen;
      tuneBtn.classList.toggle('is-active', tuneOpen);
      tuneBtn.setAttribute('aria-expanded', String(tuneOpen));
      panel.classList.toggle('is-tuning', tuneOpen);
      if (tuneOpen) {
        clearIdle();
        panel.classList.remove('is-idle');
      } else {
        wake();
      }
    }

    function closeFromUser() {
      if (isPage) {
        hide();
      } else {
        pauseInternal();
        updatePlayUI();
        if (adapters.onRequestClose) adapters.onRequestClose();
      }
    }

    /* ───────────── Geometry (page overlay only) ───────────── */

    function applyGeometry() {
      if (!isPage || !visible) return;
      const vw = win.innerWidth || doc.documentElement.clientWidth || 0;
      const vh = win.innerHeight || doc.documentElement.clientHeight || 0;
      if (vw < 80 || vh < 80) return;
      const margin = 8;
      const maxW = Math.max(120, vw - margin * 2);
      const maxH = Math.max(120, vh - margin * 2);
      const width = Math.round(Math.min(core.clamp(geometry.width, core.LIMITS.pageWidth[0], core.LIMITS.pageWidth[1]), maxW));
      const height = Math.round(Math.min(core.clamp(geometry.height, core.LIMITS.pageHeight[0], core.LIMITS.pageHeight[1]), maxH));
      let left;
      let top;
      if (settings.snapMode) {
        // Locked at top-centre, directly beneath the webcam lens.
        left = Math.round((vw - width) / 2);
        top = Math.round(core.clamp(core.SNAP_PAGE_GEOMETRY.y, margin, Math.max(margin, vh - height - margin)));
      } else {
        left = geometry.x === null ? Math.round((vw - width) / 2) : geometry.x;
        left = Math.round(core.clamp(left, margin, Math.max(margin, vw - width - margin)));
        top = Math.round(core.clamp(geometry.y, margin, Math.max(margin, vh - height - margin)));
      }
      panel.style.left = left + 'px';
      panel.style.top = top + 'px';
      panel.style.width = width + 'px';
      panel.style.height = height + 'px';
      currentRect = { x: left, y: top, width, height };
    }

    /* ───────────── Event handlers ───────────── */

    function onClick(e) {
      if (!visible || destroyed) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      const start = path[0] || e.target;
      if (!start || !start.closest) return;
      const actionEl = start.closest('[data-act]');
      const toggleEl = start.closest('[data-toggle]');
      const tabEl = start.closest('[data-card-index]');

      if (tabEl && wrap.contains(tabEl)) {
        selectCard(Number(tabEl.dataset.cardIndex), false);
        if (tabEl.blur) tabEl.blur();
        return;
      }

      if (actionEl && wrap.contains(actionEl)) {
        const act = actionEl.dataset.act;
        if (act === 'play') {
          togglePlay();
        } else if (act === 'restart') {
          retake();
        } else if (act === 'slower') {
          nudge('wpm', -10, 'Speed', 'WPM');
        } else if (act === 'faster') {
          nudge('wpm', 10, 'Speed', 'WPM');
        } else if (act === 'tune') {
          setTune(!tuneOpen);
        } else if (act === 'close') {
          closeFromUser();
        } else if (act === 'studio') {
          if (adapters.onOpenStudio) adapters.onOpenStudio();
        } else if (act === 'voice') {
          toggleVoice();
        } else if (act === 'snap') {
          toggleSnap();
        } else if (act === 'target') {
          setTarget(Number(actionEl.dataset.target));
        }
        if (actionEl.blur) actionEl.blur();
        return;
      }

      if (toggleEl && wrap.contains(toggleEl)) {
        const toggle = toggleEl.dataset.toggle;
        if (toggle === 'mirrorX') {
          const next = commitSettings({ mirrorX: !settings.mirrorX });
          showToast(next.mirrorX ? 'Horizontal mirror on' : 'Horizontal mirror off', 900);
        } else if (toggle === 'mirrorY') {
          const next = commitSettings({ mirrorY: !settings.mirrorY });
          showToast(next.mirrorY ? 'Vertical mirror on' : 'Vertical mirror off', 900);
        } else if (toggle === 'align') {
          const next = commitSettings({ align: settings.align === 'center' ? 'left' : 'center' });
          showToast('Text aligned ' + next.align, 900);
        } else if (toggle === 'autoHide') {
          const next = commitSettings({ autoHide: !settings.autoHide });
          showToast(next.autoHide ? 'Controls auto-hide while playing' : 'Controls stay visible', 1100);
          wake();
        } else if (toggle === 'voicePause') {
          toggleVoice();
        } else if (toggle === 'mode') {
          toggleMode();
        }
        if (toggleEl.blur) toggleEl.blur();
        return;
      }

      const onStage = start.closest('.op-stage');
      if (onStage && wrap.contains(onStage) && !start.closest('button') && !tuneOpen && !cardsMode()) {
        togglePlay();
      }
    }

    function onInput(e) {
      const target = e.target;
      if (!target || !target.matches || !target.matches('input[type="range"][data-set]')) return;
      if (!visible) return;
      const key = target.dataset.set;
      const raw = Number(target.value);
      if (!Number.isFinite(raw)) return;
      const patch = {};
      if (key === 'bgOpacity') patch.bgOpacity = raw / 100;
      else if (key === 'fontSize') patch.fontSize = raw;
      else if (key === 'wpm') patch.wpm = raw;
      else if (key === 'guide') patch.guide = raw / 100;
      else if (key === 'voiceSensitivity') {
        if (!isPro()) return;
        patch.voiceSensitivity = raw;
      } else return;
      commitSettings(patch);
      wake();
    }

    function onGripDown(e) {
      if (!isPage || !visible || e.button !== 0) return;
      if (settings.snapMode) {
        showToast('Webcam-Snap is locked — turn it off to move freely', 1600);
        return;
      }
      const rect = panel.getBoundingClientRect();
      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      };
      currentRect = { x: Math.round(rect.left), y: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) };
      try { gripEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      wake(true);
      e.preventDefault();
    }

    function onResizeDown(e) {
      if (!isPage || !visible || e.button !== 0) return;
      const rect = panel.getBoundingClientRect();
      resizeState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      };
      currentRect = { x: Math.round(rect.left), y: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) };
      try { resizeEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      wake(true);
      e.preventDefault();
    }

    function onDragMove(e) {
      if (!dragState && !resizeState) return;
      const vw = win.innerWidth;
      const vh = win.innerHeight;
      const margin = 8;

      if (dragState && e.pointerId === dragState.pointerId) {
        const left = core.clamp(dragState.left + (e.clientX - dragState.startX), margin, Math.max(margin, vw - dragState.width - margin));
        const top = core.clamp(dragState.top + (e.clientY - dragState.startY), margin, Math.max(margin, vh - dragState.height - margin));
        const rLeft = Math.round(left);
        const rTop = Math.round(top);
        panel.style.left = rLeft + 'px';
        panel.style.top = rTop + 'px';
        currentRect = { x: rLeft, y: rTop, width: Math.round(dragState.width), height: Math.round(dragState.height) };
        e.preventDefault();
        return;
      }

      if (resizeState && e.pointerId === resizeState.pointerId) {
        const maxWidth = Math.min(core.LIMITS.pageWidth[1], Math.max(240, vw - resizeState.left - margin));
        const maxHeight = Math.min(core.LIMITS.pageHeight[1], Math.max(150, vh - resizeState.top - margin));
        const width = core.clamp(resizeState.width + (e.clientX - resizeState.startX), core.LIMITS.pageWidth[0], maxWidth);
        const height = core.clamp(resizeState.height + (e.clientY - resizeState.startY), core.LIMITS.pageHeight[0], maxHeight);
        const rWidth = Math.round(width);
        const rHeight = Math.round(height);
        let rLeft = Math.round(resizeState.left);
        if (settings.snapMode) {
          rLeft = Math.round((vw - rWidth) / 2);
          panel.style.left = rLeft + 'px';
        }
        panel.style.width = rWidth + 'px';
        panel.style.height = rHeight + 'px';
        currentRect = { x: rLeft, y: Math.round(resizeState.top), width: rWidth, height: rHeight };
        recalc();
        e.preventDefault();
      }
    }

    function onDragEnd(e) {
      let finished = false;
      if (dragState && e.pointerId === dragState.pointerId) {
        dragState = null;
        finished = true;
      }
      if (resizeState && e.pointerId === resizeState.pointerId) {
        resizeState = null;
        finished = true;
        recalc();
      }
      if (finished) {
        if (currentRect && adapters.onGeometryChange) adapters.onGeometryChange(Object.assign({}, currentRect));
        wake();
      }
    }

    function onOwnPointerMove() {
      if (visible) wake();
    }

    function onOwnPointerDown() {
      if (visible) wake();
    }

    function onKeyDown(e) {
      if (!visible || destroyed || e.defaultPrevented) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      const origin = path[0] || e.target;
      if (isEditable(origin) || isEditable(doc.activeElement)) return;

      // Alt+1 … Alt+9 jump straight to a cue card (Cue Cards mode).
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (cardsMode()) {
          const digitMatch = /^Digit([1-9])$/.exec(e.code || '') || /^([1-9])$/.exec(e.key || '');
          if (digitMatch) {
            const idx = parseInt(digitMatch[1], 10) - 1;
            if (idx < cards.length) {
              selectCard(idx, true);
              e.preventDefault();
              e.stopPropagation();
            }
          }
        }
        return;
      }
      if (e.ctrlKey || e.metaKey) return;

      const originTag = origin && origin.tagName ? origin.tagName.toLowerCase() : '';
      const isButton = originTag === 'button' || originTag === 'a';
      const key = e.key;

      if (isButton && (key === ' ' || key === 'Enter')) return;

      if (cardsMode()) {
        let handled = true;
        if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'PageDown') {
          selectCard(activeCard + 1, true);
        } else if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp') {
          selectCard(activeCard - 1, true);
        } else if (key === 't' || key === 'T') {
          setTune(!tuneOpen);
        } else if (key === 'Escape') {
          if (tuneOpen) setTune(false);
          else closeFromUser();
        } else if (key === ' ' || e.code === 'Space') {
          showToast('Cue Cards mode — press Alt+1–9 or ← → to switch cards', 1400);
        } else {
          handled = false;
        }
        if (handled) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }

      let handled = true;
      if (key === ' ' || e.code === 'Space') {
        togglePlay();
      } else if (key === 'ArrowUp') {
        nudge('wpm', 10, 'Speed', 'WPM');
      } else if (key === 'ArrowDown') {
        nudge('wpm', -10, 'Speed', 'WPM');
      } else if (key === '+' || key === '=') {
        nudge('fontSize', 2, 'Text size', 'px');
      } else if (key === '-' || key === '_') {
        nudge('fontSize', -2, 'Text size', 'px');
      } else if (key === 'r' || key === 'R') {
        retake();
      } else if (key === 'm' || key === 'M') {
        const next = commitSettings({ mirrorX: !settings.mirrorX });
        showToast(next.mirrorX ? 'Horizontal mirror on' : 'Horizontal mirror off', 900);
      } else if (key === 't' || key === 'T') {
        setTune(!tuneOpen);
      } else if (key === 'Escape') {
        if (tuneOpen) setTune(false);
        else closeFromUser();
      } else {
        handled = false;
      }
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    }

    function onWindowResize() {
      if (!visible) return;
      if (isPage) applyGeometry();
      recalc();
    }

    /* ───────────── Lifecycle ───────────── */

    function show() {
      if (destroyed || visible) return;
      visible = true;
      if (isPage) {
        if (adapters.attach) adapters.attach();
      }
      const latestSettings = adapters.getSettings ? core.normalizeSettings(adapters.getSettings()) : settings;
      settings = latestSettings;
      const latestCards = adapters.getCards ? core.normalizeCards(adapters.getCards()) : cards;
      cards = latestCards;
      applySettings();
      const latestScript = adapters.getScript ? adapters.getScript() : script;
      if (typeof latestScript === 'string' && latestScript !== script) {
        script = latestScript;
        renderScript();
      }
      applyGeometry();
      syncModeUI(true);
      updatePlayUI();
      panel.classList.remove('is-idle');
      tuneOpen = false;
      tuneEl.hidden = true;
      tuneBtn.classList.remove('is-active');
      tuneBtn.setAttribute('aria-expanded', 'false');
      panel.classList.remove('is-tuning');

      doc.addEventListener('keydown', onKeyDown, true);
      if (resizeObserver) resizeObserver.observe(viewportEl);
      win.requestAnimationFrame(() => {
        if (!visible) return;
        applyGeometry();
        recalc();
        wake();
      });
    }

    function hide() {
      if (!visible) return;
      pauseInternal();
      stopVoice();
      clearIdle();
      if (toastTimer !== null) {
        win.clearTimeout(toastTimer);
        toastTimer = null;
      }
      toastEl.classList.remove('is-visible');
      doc.removeEventListener('keydown', onKeyDown, true);
      if (resizeObserver) {
        try { resizeObserver.unobserve(viewportEl); } catch (_) { /* ignore */ }
      }
      panel.classList.remove('is-playing', 'is-idle');
      visible = false;
      updatePlayUI();
      if (isPage && adapters.detach) adapters.detach();
    }

    function destroy() {
      if (destroyed) return;
      if (visible) hide();
      destroyed = true;
      stopVoice();
      cancelCountdown();
      wrap.removeEventListener('click', onClick);
      wrap.removeEventListener('input', onInput);
      wrap.removeEventListener('pointermove', onOwnPointerMove);
      wrap.removeEventListener('pointerenter', onOwnPointerMove);
      wrap.removeEventListener('pointerdown', onOwnPointerDown, true);
      gripEl.removeEventListener('pointerdown', onGripDown);
      resizeEl.removeEventListener('pointerdown', onResizeDown);
      doc.removeEventListener('pointermove', onDragMove, true);
      doc.removeEventListener('pointerup', onDragEnd, true);
      doc.removeEventListener('pointercancel', onDragEnd, true);
      win.removeEventListener('resize', onWindowResize);
      if (resizeObserver) {
        try { resizeObserver.disconnect(); } catch (_) { /* ignore */ }
        resizeObserver = null;
      }
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }

    function update(next) {
      if (destroyed || !next) return;
      if (typeof next.script === 'string' && next.script !== script) {
        script = next.script;
        renderScript();
      }
      if (next.cards) {
        cards = core.normalizeCards(next.cards);
        if (activeCard >= cards.length) activeCard = Math.max(0, cards.length - 1);
        syncModeUI(true);
        applyOffset();
      }
      if (next.settings) {
        settings = core.normalizeSettings(next.settings);
        applySettings();
        if (visible) {
          if (isPage) applyGeometry();
          if (cardsMode()) applyOffset();
          else recalc();
        }
      }
      if (typeof next.pro === 'boolean') {
        applySettings();
        if (visible) {
          if (cardsMode()) applyOffset();
          else recalc();
        }
      }
      if (next.geometry && isPage && !dragState && !resizeState) {
        geometry = core.normalizePageGeometry(next.geometry);
        if (visible) {
          applyGeometry();
          recalc();
        }
      }
    }

    function getState() {
      return {
        visible,
        playing,
        ended,
        words,
        offset,
        maxOffset,
        progress: maxOffset > 0 ? offset / maxOffset : 0,
        mode,
        view: cardsMode() ? 'cards' : 'scroll',
        cardsMode: cardsMode(),
        activeCard,
        cardCount: cards.length,
        countdown: countdownActive,
        countdownValue: countdownShown,
        elapsed,
        voiceActive: voice.active,
        voiceLevel: voice.level,
        snapMode: settings.snapMode,
        targetSeconds: targetSeconds(),
        wpm: settings.wpm,
        pro: isPro()
      };
    }

    /* ───────────── Init ───────────── */

    wrap.addEventListener('click', onClick);
    wrap.addEventListener('input', onInput);
    wrap.addEventListener('pointermove', onOwnPointerMove, { passive: true });
    wrap.addEventListener('pointerenter', onOwnPointerMove, { passive: true });
    wrap.addEventListener('pointerdown', onOwnPointerDown, true);
    gripEl.addEventListener('pointerdown', onGripDown);
    resizeEl.addEventListener('pointerdown', onResizeDown);
    doc.addEventListener('pointermove', onDragMove, true);
    doc.addEventListener('pointerup', onDragEnd, true);
    doc.addEventListener('pointercancel', onDragEnd, true);
    win.addEventListener('resize', onWindowResize);

    const RO = win.ResizeObserver || root.ResizeObserver;
    if (RO) {
      resizeObserver = new RO(() => {
        if (visible) recalc();
      });
    }

    applySettings();
    renderScript();

    return {
      mode,
      show,
      hide,
      destroy,
      update,
      getState,
      panel,
      element: wrap
    };
  }

  root.OPPrompter = Object.freeze({ create: createPrompter });
})(typeof globalThis !== 'undefined' ? globalThis : self);
