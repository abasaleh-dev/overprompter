/* OverPrompter Studio — persistent controller window and Document PiP host. */
(function () {
  'use strict';

  const core = window.OPCore;
  const lic = window.OPLicense;
  const KEYS = core.KEYS;
  const $ = (id) => document.getElementById(id);

  const els = {
    notice: $('notice'),
    hero: $('hero'),
    pipToggle: $('pipToggle'),
    pipLabel: $('pipLabel'),
    pipIcon: $('pipIcon'),
    pipDot: $('pipDot'),
    pipStatus: $('pipStatus'),
    openPractice: $('openPractice'),
    planPill: $('planPill'),
    script: $('script'),
    scriptMeta: $('scriptMeta'),
    wpmRange: $('wpmRange'),
    wpmOut: $('wpmOut'),
    fontRange: $('fontRange'),
    fontOut: $('fontOut'),
    bgRange: $('bgRange'),
    bgOut: $('bgOut'),
    guideRange: $('guideRange'),
    guideOut: $('guideOut'),
    mirrorXBtn: $('mirrorXBtn'),
    mirrorYBtn: $('mirrorYBtn'),
    alignBtn: $('alignBtn'),
    alignLabel: $('alignLabel'),
    autoHideBtn: $('autoHideBtn'),
    autoHideLabel: $('autoHideLabel'),
    snapBtn: $('snapBtn'),
    snapLabel: $('snapLabel'),

    modeScrollBtn: $('modeScrollBtn'),
    modeCardsBtn: $('modeCardsBtn'),
    modeHint: $('modeHint'),
    cardsGate: $('cardsGate'),
    cardsUnlockBtn: $('cardsUnlockBtn'),
    cardsEditor: $('cardsEditor'),
    cardsCount: $('cardsCount'),
    addCardBtn: $('addCardBtn'),
    cardsList: $('cardsList'),

    paceCard: $('paceCard'),
    paceProTag: $('paceProTag'),
    paceMeta: $('paceMeta'),
    paceCustom: $('paceCustom'),
    paceApply: $('paceApply'),
    paceOut: $('paceOut'),

    voiceCard: $('voiceCard'),
    voiceProTag: $('voiceProTag'),
    voiceToggle: $('voiceToggle'),
    voiceDot: $('voiceDot'),
    voiceToggleLabel: $('voiceToggleLabel'),
    voiceSensField: $('voiceSensField'),
    voiceSensOut: $('voiceSensOut'),
    voiceSensRange: $('voiceSensRange'),

    libraryRoot: $('libraryRoot'),
    licenseRoot: $('licenseRoot')
  };

  const ICONS = {
    pip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.8" y="4.5" width="18.4" height="13.5" rx="2.6"/><rect x="12.2" y="10.5" width="7" height="5.8" rx="1.3" fill="currentColor" stroke="none"/><path d="M8 21h5"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2.2"/></svg>'
  };

  const SUPPORTED = Boolean(window.OPPip && window.OPPip.isSupported());
  const RANGE_KEYS = {
    wpm: (value) => ({ wpm: value }),
    fontSize: (value) => ({ fontSize: value }),
    bgOpacity: (value) => ({ bgOpacity: value / 100 }),
    guide: (value) => ({ guide: value / 100 })
  };

  let settings = core.normalizeSettings(null);
  let script = '';
  let lastSavedScript = '';
  let pipGeometry = core.normalizePipGeometry(null);
  let pageGeometry = core.normalizePageGeometry(null);
  let snapPrev = null;
  let cards = [];
  let cardsLoaded = false;
  let proActive = false;

  let scriptSaveTimer = null;
  let settingsSaveTimer = null;
  let cardsSaveTimer = null;
  let noticeTimer = null;
  let pipResizeTimer = null;

  let pipWin = null;
  let pipController = null;
  let pipOpening = false;
  let pipHighlight = new URLSearchParams(window.location.search).get('pip') === '1';
  let ready = false;

  let library = null;
  let licenseUI = null;

  /* ───────────── Storage ───────────── */

  function setStored(key, value) {
    try {
      return Promise.resolve(chrome.storage.local.set({ [key]: value })).catch(() => {});
    } catch (_) {
      return Promise.resolve();
    }
  }

  function setStoredPatch(patch) {
    try {
      const result = chrome.storage.local.set(patch);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {
      /* ignore */
    }
  }

  function sameSettings(a, b) {
    return Object.keys(core.DEFAULT_SETTINGS).every((key) => a[key] === b[key]);
  }

  function scheduleSettingsSave() {
    if (settingsSaveTimer !== null) clearTimeout(settingsSaveTimer);
    settingsSaveTimer = setTimeout(() => {
      settingsSaveTimer = null;
      setStored(KEYS.settings, settings);
    }, 80);
  }

  function flushSettings() {
    if (settingsSaveTimer !== null) {
      clearTimeout(settingsSaveTimer);
      settingsSaveTimer = null;
      return setStored(KEYS.settings, settings);
    }
    return Promise.resolve();
  }

  function scheduleScriptSave() {
    if (scriptSaveTimer !== null) clearTimeout(scriptSaveTimer);
    scriptSaveTimer = setTimeout(() => {
      scriptSaveTimer = null;
      flushScript();
    }, 150);
  }

  function flushScript() {
    if (scriptSaveTimer !== null) {
      clearTimeout(scriptSaveTimer);
      scriptSaveTimer = null;
    }
    if (script === lastSavedScript) return Promise.resolve();
    lastSavedScript = script;
    return setStored(KEYS.script, script);
  }

  function scheduleCardsSave() {
    if (cardsSaveTimer !== null) clearTimeout(cardsSaveTimer);
    cardsSaveTimer = setTimeout(() => {
      cardsSaveTimer = null;
      flushCards();
    }, 150);
  }

  function flushCards() {
    if (cardsSaveTimer !== null) {
      clearTimeout(cardsSaveTimer);
      cardsSaveTimer = null;
    }
    if (!cardsLoaded) return Promise.resolve();
    return setStored(KEYS.cards, core.normalizeCards(cards));
  }

  /* ───────────── Rendering ───────────── */

  function updatePlanPill() {
    els.planPill.textContent = proActive ? 'Pro' : 'Free';
    els.planPill.classList.toggle('is-pro', proActive);
    els.planPill.title = proActive ? 'Pro license active on this device' : 'Free plan — unlock Pro features below';
  }

  function renderSettings() {
    els.wpmRange.value = String(settings.wpm);
    els.wpmOut.textContent = settings.wpm + ' wpm';
    els.fontRange.value = String(settings.fontSize);
    els.fontOut.textContent = settings.fontSize + 'px';
    const bgPercent = Math.round(settings.bgOpacity * 100);
    els.bgRange.value = String(bgPercent);
    els.bgOut.textContent = bgPercent + '%';
    const guidePercent = Math.round(settings.guide * 100);
    els.guideRange.value = String(guidePercent);
    els.guideOut.textContent = guidePercent + '%';

    els.mirrorXBtn.classList.toggle('is-active', settings.mirrorX);
    els.mirrorXBtn.setAttribute('aria-pressed', String(settings.mirrorX));
    els.mirrorYBtn.classList.toggle('is-active', settings.mirrorY);
    els.mirrorYBtn.setAttribute('aria-pressed', String(settings.mirrorY));
    els.alignLabel.textContent = settings.align === 'center' ? 'Align: Center' : 'Align: Left';
    els.autoHideBtn.classList.toggle('is-active', settings.autoHide);
    els.autoHideBtn.setAttribute('aria-pressed', String(settings.autoHide));
    els.autoHideLabel.textContent = settings.autoHide ? 'Auto-hide controls' : 'Controls always visible';

    els.snapBtn.classList.toggle('is-active', settings.snapMode);
    els.snapBtn.setAttribute('aria-pressed', String(settings.snapMode));
    els.snapLabel.textContent = settings.snapMode ? 'Webcam-Snap: On' : 'Webcam-Snap';

    renderMode();
    renderPace();
    renderVoice();
  }

  function renderScriptMeta() {
    const words = core.countWords(script);
    if (!words) {
      els.scriptMeta.textContent = '0 words · 0s';
    } else {
      const seconds = core.readSeconds(script, settings.wpm);
      els.scriptMeta.textContent = words + (words === 1 ? ' word' : ' words') + ' · ~' + core.formatTime(seconds);
    }
  }

  function renderPlanGates() {
    updatePlanPill();
    if (els.modeCardsBtn) {
      const tag = els.modeCardsBtn.querySelector('.pro-tag');
      if (tag) tag.hidden = proActive;
    }
    if (els.paceProTag) els.paceProTag.hidden = proActive;
    if (els.voiceProTag) els.voiceProTag.hidden = proActive;
    document.querySelectorAll('.target-chips .chip').forEach((chip) => {
      chip.classList.toggle('is-locked', !proActive);
    });
    els.voiceCard.classList.toggle('is-locked', !proActive);
    els.paceCard.classList.toggle('is-locked', !proActive);
  }

  function renderAll() {
    renderPlanGates();
    renderSettings();
    renderScriptMeta();
  }

  function showNotice(text, kind, autoHide) {
    els.notice.className = 'notice is-visible' + (kind ? ' ' + kind : '');
    els.notice.textContent = text;
    if (noticeTimer !== null) {
      clearTimeout(noticeTimer);
      noticeTimer = null;
    }
    if (autoHide !== false) {
      noticeTimer = setTimeout(() => {
        noticeTimer = null;
        hideNotice();
      }, 7000);
    }
  }

  function hideNotice() {
    if (noticeTimer !== null) {
      clearTimeout(noticeTimer);
      noticeTimer = null;
    }
    els.notice.className = 'notice';
    els.notice.textContent = '';
  }

  function isPipLive() {
    return Boolean(pipController && pipWin && !pipWin.closed);
  }

  function updatePipUI() {
    const live = isPipLive();

    els.pipToggle.disabled = !SUPPORTED || pipOpening;
    els.pipToggle.classList.toggle('loading', pipOpening);
    els.pipToggle.classList.toggle('btn-primary', !live);
    els.pipToggle.classList.toggle('btn-live', live);

    if (!SUPPORTED) {
      els.pipLabel.textContent = 'Always-on-top window not supported';
    } else if (pipOpening) {
      els.pipLabel.textContent = 'Opening floating window…';
    } else if (live) {
      els.pipLabel.textContent = 'Close floating overlay';
    } else {
      els.pipLabel.textContent = 'Start floating overlay';
    }

    els.pipIcon.innerHTML = live ? ICONS.stop : ICONS.pip;
    els.pipDot.className = 'status-dot' + (live ? ' is-live' : (!SUPPORTED ? ' is-warn' : ''));

    if (!SUPPORTED) {
      els.pipStatus.textContent = 'Needs Chrome or Edge 116+ on desktop';
    } else if (live) {
      els.pipStatus.textContent = 'Floating on top — keep Studio open while you record';
    } else if (pipHighlight) {
      els.pipStatus.textContent = 'Click “Start floating overlay” to launch it';
    } else {
      els.pipStatus.textContent = 'Ready — floats above other apps';
    }

    els.hero.classList.toggle('is-live', live);
    els.hero.classList.toggle('is-attention', Boolean(pipHighlight && !live && SUPPORTED && !pipOpening));
  }

  /* ───────────── Plan gates / upgrade prompts ───────────── */

  function promptUpgrade(feature) {
    const what = feature ? feature + ' is a Pro feature.' : 'That is a Pro feature.';
    showNotice(what + ' Paste your Gumroad license key in the Pro license card below to unlock it.');
    if (els.licenseRoot) {
      try { els.licenseRoot.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) { /* ignore */ }
    }
    if (licenseUI && licenseUI.focusKey) {
      setTimeout(() => { try { licenseUI.focusKey(); } catch (_) { /* ignore */ } }, 60);
    }
  }

  function handleProChange(pro) {
    const wasPro = proActive;
    proActive = Boolean(pro);
    const clean = core.sanitizeProSettings(settings, proActive);
    const changed = !sameSettings(clean, settings);
    if (changed) {
      settings = clean;
      if (isPipLive()) pipController.update({ settings });
      scheduleSettingsSave();
    }
    renderAll();
    if (isPipLive()) pipController.update({ pro: proActive });
    if (library) library.refresh();
    if (proActive && !wasPro) {
      showNotice('Pro unlocked on this device. Unlimited scripts, Voice-Pause, Cue Cards and Target-Time pacing are ready.', 'notice-info');
    } else if (!proActive && wasPro) {
      showNotice('Pro features are now locked. Your scripts and cards are kept safely on this device.', 'notice-info');
    }
  }

  function focusLicense() {
    if (els.licenseRoot) {
      try { els.licenseRoot.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) { /* ignore */ }
    }
    if (licenseUI && licenseUI.focusKey) {
      setTimeout(() => { try { licenseUI.focusKey(); } catch (_) { /* ignore */ } }, 60);
    }
  }

  /* ───────────── Mode / pace / voice / snap ───────────── */

  function cardsModeWanted() {
    return proActive && settings.mode === 'cards';
  }

  function renderMode() {
    const cardsOn = cardsModeWanted();
    els.modeScrollBtn.classList.toggle('is-active', !cardsOn);
    els.modeScrollBtn.setAttribute('aria-pressed', String(!cardsOn));
    els.modeCardsBtn.classList.toggle('is-active', cardsOn);
    els.modeCardsBtn.setAttribute('aria-pressed', String(cardsOn));
    els.modeCardsBtn.classList.toggle('is-locked', !proActive);
    els.modeHint.textContent = cardsOn
      ? 'Cue Cards mode shows one talking point at a time in the overlay. Jump between cards with Alt+1–9 or ← →.'
      : 'Scroll mode reads your script top to bottom like a teleprompter.';
    els.cardsGate.hidden = proActive;
    els.cardsEditor.hidden = !proActive;
    if (proActive && cardsLoaded) renderCards();
  }

  function setMode(mode) {
    if (mode === 'cards' && !proActive) {
      promptUpgrade('Cue Cards mode');
      return;
    }
    applyStudioSettings({ mode: mode === 'cards' ? 'cards' : 'scroll' });
  }

  // Grow a cue-card textarea to fit its bullets (capped by CSS max-height) so nothing is hidden while editing.
  function growCardBody(el) {
    if (!el) return;
    el.style.height = 'auto';
    if (!el.scrollHeight) return;
    el.style.height = Math.min(260, el.scrollHeight + 2) + 'px';
  }

  function renderCards(force) {
    if (!cardsLoaded) return;
    const active = document.activeElement;
    const inside = Boolean(active && els.cardsList.contains(active));
    els.cardsCount.textContent = cards.length + ' / ' + core.LIMITS.cards + ' cards';
    els.addCardBtn.disabled = cards.length >= core.LIMITS.cards;
    if (inside && !force) return;
    if (inside && typeof active.blur === 'function') {
      try { active.blur(); } catch (_) { /* ignore */ }
    }

    els.cardsList.textContent = '';
    if (!cards.length) {
      const empty = document.createElement('div');
      empty.className = 'cards-empty';
      empty.textContent = 'No cue cards yet. Add up to 10 talking points — keep each one short and glanceable.';
      els.cardsList.appendChild(empty);
      return;
    }
    cards.forEach((card, index) => {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.dataset.cardRow = String(index);

      const top = document.createElement('div');
      top.className = 'card-row-top';
      const num = document.createElement('span');
      num.className = 'card-num';
      num.textContent = index < 9 ? 'Alt+' + (index + 1) : String(index + 1);
      num.title = index < 9 ? 'Press Alt+' + (index + 1) + ' in Cue Cards mode to show this card' : 'Card ' + (index + 1);
      const titleInput = document.createElement('input');
      titleInput.type = 'text';
      titleInput.className = 'text-input card-title-input';
      titleInput.dataset.field = 'title';
      titleInput.maxLength = 80;
      titleInput.placeholder = 'Card title (e.g. Tell me about yourself)';
      titleInput.setAttribute('aria-label', 'Cue card ' + (index + 1) + ' title');
      titleInput.value = card.title;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'card-remove';
      remove.dataset.act = 'remove-card';
      remove.setAttribute('aria-label', 'Remove cue card ' + (index + 1));
      remove.title = 'Remove this card';
      remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      top.appendChild(num);
      top.appendChild(titleInput);
      top.appendChild(remove);

      const bodyInput = document.createElement('textarea');
      bodyInput.className = 'text-input card-body-input';
      bodyInput.dataset.field = 'body';
      bodyInput.rows = 3;
      bodyInput.spellcheck = true;
      bodyInput.maxLength = 3000;
      bodyInput.placeholder = 'Short bullet points, one per line:\n- Situation…\n- Action…\n- Result…';
      bodyInput.setAttribute('aria-label', 'Cue card ' + (index + 1) + ' talking points');
      bodyInput.value = card.body;

      row.appendChild(top);
      row.appendChild(bodyInput);
      els.cardsList.appendChild(row);
      growCardBody(bodyInput);
    });
  }

  function onCardsInput(e) {
    const target = e.target;
    if (!target || !target.dataset || !target.dataset.field) return;
    const row = target.closest('[data-card-row]');
    if (!row) return;
    const index = Number(row.dataset.cardRow);
    const card = cards[index];
    if (!card) return;
    const field = target.dataset.field;
    if (field === 'title') {
      card.title = target.value.slice(0, 80);
    } else if (field === 'body') {
      card.body = target.value.slice(0, 3000);
      growCardBody(target);
    }
    if (isPipLive()) pipController.update({ cards });
    scheduleCardsSave();
  }

  function addCard() {
    if (!proActive) {
      promptUpgrade('Cue Cards mode');
      return;
    }
    if (cards.length >= core.LIMITS.cards) {
      showNotice('You can have up to ' + core.LIMITS.cards + ' cue cards. Remove or merge one to add another.', 'notice-info');
      return;
    }
    cards.push({ id: core.makeId('card'), title: '', body: '- ' });
    if (isPipLive()) pipController.update({ cards });
    flushCards();
    renderCards(true);
    const rows = els.cardsList.querySelectorAll('[data-card-row]');
    const last = rows[rows.length - 1];
    if (last) {
      const input = last.querySelector('[data-field="title"]');
      if (input) {
        try { input.focus(); input.scrollIntoView({ block: 'nearest' }); } catch (_) { /* ignore */ }
      }
    }
  }

  function removeCard(index) {
    if (index < 0 || index >= cards.length) return;
    cards.splice(index, 1);
    if (isPipLive()) pipController.update({ cards });
    flushCards();
    renderCards(true);
  }

  function renderPace() {
    const target = proActive ? settings.targetSeconds : 0;
    document.querySelectorAll('.target-chips .chip').forEach((chip) => {
      const val = Number(chip.dataset.target);
      const active = val === 0 ? target === 0 : target === val;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    const words = core.countWords(script);
    if (!target) {
      els.paceMeta.textContent = proActive ? 'Off' : 'Pro';
      els.paceOut.textContent = proActive
        ? 'Pick 1:00, 2:00, 3:00 or a custom time — WPM is set automatically so you finish right on time. The overlay progress bar turns yellow for the last 20% and red once you run over.'
        : 'Set a target duration and OverPrompter calculates the exact WPM for your current script. Unlock Pro to use it.';
      return;
    }
    els.paceMeta.textContent = core.formatClock(target);
    if (!words) {
      els.paceOut.textContent = 'Target ' + core.formatClock(target) + ' selected. Add a script and pick the target again to calculate WPM.';
      return;
    }
    const calc = core.targetWpm(script, target);
    let text = 'Finish in ' + core.formatClock(target) + ' → ' + calc.wpm + ' wpm for ' + words + ' words.';
    if (calc.needed > core.LIMITS.wpm[1]) text += ' That needs ' + calc.needed + ' wpm, above the ' + core.LIMITS.wpm[1] + ' wpm max — shorten the script or add time.';
    else if (calc.needed < core.LIMITS.wpm[0]) text += ' That needs ' + calc.needed + ' wpm, below the ' + core.LIMITS.wpm[0] + ' wpm min — add more content or reduce the time.';
    els.paceOut.textContent = text;
  }

  function applyTarget(seconds) {
    if (!proActive) {
      promptUpgrade('Target-time auto-pacer');
      return;
    }
    const value = Math.round(core.clamp(Number(seconds) || 0, core.LIMITS.targetSeconds[0], core.LIMITS.targetSeconds[1]));
    if (value <= 0) {
      applyStudioSettings({ targetSeconds: 0 });
      return;
    }
    if (core.countWords(script) === 0) {
      showNotice('Add a script first — the target pacer sets WPM from your word count.', 'notice-info');
      return;
    }
    const calc = core.targetWpm(script, value);
    applyStudioSettings({ wpm: calc.wpm, targetSeconds: value });
    renderPace();
    if (calc.needed > core.LIMITS.wpm[1]) {
      showNotice('Target ' + core.formatClock(value) + ' needs ' + calc.needed + ' wpm, so speed is capped at ' + calc.wpm + ' wpm. Shorten the script or add time to finish on target.', 'notice-info');
    } else if (calc.needed < core.LIMITS.wpm[0]) {
      showNotice('Target ' + core.formatClock(value) + ' needs only ' + calc.needed + ' wpm, so speed is set to the ' + calc.wpm + ' wpm minimum. Add content or reduce the time.', 'notice-info');
    } else {
      showNotice('Target ' + core.formatClock(value) + ' — reading speed set to ' + calc.wpm + ' wpm.', 'notice-info');
    }
  }

  function setCustomTarget() {
    if (!proActive) {
      promptUpgrade('Target-time auto-pacer');
      return;
    }
    const raw = els.paceCustom.value.trim();
    if (!raw) {
      showNotice('Type a time like 2:30 or 90 first.', 'notice-info');
      return;
    }
    const seconds = core.parseDuration(raw);
    if (!seconds || seconds < 5) {
      showNotice('Use a time like 2:30, 90s or 2m (at least 5 seconds).', 'notice-info');
      return;
    }
    if (seconds > core.LIMITS.targetSeconds[1]) {
      showNotice('Target time can be at most ' + core.formatClock(core.LIMITS.targetSeconds[1]) + ' (60 minutes).', 'notice-info');
      return;
    }
    els.paceCustom.value = core.formatClock(seconds);
    applyTarget(seconds);
  }

  function renderVoice() {
    const on = proActive && settings.voicePause;
    els.voiceToggle.classList.toggle('is-active', on);
    els.voiceToggle.setAttribute('aria-pressed', String(on));
    els.voiceToggleLabel.textContent = on ? 'On' : 'Off';
    els.voiceDot.classList.toggle('is-live', on);
    els.voiceSensRange.value = String(settings.voiceSensitivity);
    els.voiceSensOut.textContent = settings.voiceSensitivity + '%';
    els.voiceSensRange.disabled = !proActive;
    els.voiceSensField.classList.toggle('is-locked', !proActive);
  }

  function toggleVoice() {
    if (!proActive) {
      promptUpgrade('Voice-Pause scrolling');
      return;
    }
    const next = !settings.voicePause;
    applyStudioSettings({ voicePause: next });
    if (next && !isPipLive()) {
      showNotice('Voice-Pause is on. Start the floating overlay (or open the page overlay) and allow microphone access when prompted — audio is analyzed on this device only.', 'notice-info');
    } else if (next) {
      showNotice('Voice-Pause is on. Allow microphone access if your browser asks — audio is analyzed on this device only.', 'notice-info');
    }
  }

  function toggleSnap() {
    if (settings.snapMode) {
      let patch = { snapMode: false };
      if (snapPrev) {
        // Restore the look and page position that were active before Webcam-Snap.
        patch = Object.assign({}, snapPrev.settings, patch);
        pageGeometry = core.normalizePageGeometry(snapPrev.geometry);
        setStored(KEYS.pageGeometry, pageGeometry);
        snapPrev = null;
      }
      applyStudioSettings(patch);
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
      geometry: pageGeometry
    };
    const patch = Object.assign({}, core.SNAP_SETTINGS_PATCH, {
      fontSize: Math.min(settings.fontSize, core.SNAP_FONT_SIZE)
    });
    pageGeometry = core.normalizePageGeometry(core.SNAP_PAGE_GEOMETRY);
    setStored(KEYS.pageGeometry, pageGeometry);
    applyStudioSettings(patch);
    showNotice('Webcam-Snap is on: the page overlay becomes a high-contrast strip locked at the top-centre, right under your webcam.', 'notice-info');
  }

  /* ───────────── State updates ───────────── */

  async function loadState() {
    let data = {};
    try {
      data = await chrome.storage.local.get([KEYS.script, KEYS.settings, KEYS.pipGeometry, KEYS.pageGeometry, KEYS.cards, KEYS.license]);
    } catch (_) {
      data = {};
    }
    const patch = {};
    proActive = Boolean(lic && lic.isActive(data[KEYS.license]));

    if (typeof data[KEYS.script] === 'string') {
      script = data[KEYS.script];
    } else {
      script = core.SAMPLE_SCRIPT;
      patch[KEYS.script] = script;
    }
    if (!data[KEYS.settings]) {
      settings = core.normalizeSettings(null);
      patch[KEYS.settings] = settings;
    } else {
      settings = core.sanitizeProSettings(data[KEYS.settings], proActive);
    }
    pipGeometry = core.normalizePipGeometry(data[KEYS.pipGeometry]);
    pageGeometry = core.normalizePageGeometry(data[KEYS.pageGeometry]);
    if (settings.snapMode && !data[KEYS.pageGeometry]) {
      // A snapshot launched while snapped: remember sensible strip geometry to restore later.
      pageGeometry = core.normalizePageGeometry(core.SNAP_PAGE_GEOMETRY);
      snapPrev = { settings: { bgOpacity: 0.3, guide: 0.34, align: 'center', autoHide: true, fontSize: Math.max(settings.fontSize, 44) }, geometry: core.normalizePageGeometry(core.SNAP_PAGE_GEOMETRY) };
    }

    if (Array.isArray(data[KEYS.cards])) {
      cards = core.normalizeCards(data[KEYS.cards]);
    } else {
      cards = core.defaultCards();
      patch[KEYS.cards] = cards;
    }
    cardsLoaded = true;

    lastSavedScript = script;
    els.script.value = script;
    renderAll();
    if (Object.keys(patch).length) setStoredPatch(patch);
  }

  // Settings changed from Studio's own controls.
  function applyStudioSettings(patch) {
    const next = core.sanitizeProSettings(Object.assign({}, settings, patch), proActive);
    if (sameSettings(next, settings)) {
      renderSettings();
      return;
    }
    settings = next;
    renderSettings();
    renderScriptMeta();
    if (pipController) pipController.update({ settings });
    scheduleSettingsSave();
  }

  // Settings changed inside the PiP window (OPPrompter already applied them there).
  function handlePipSettingsChange(nextSettings) {
    settings = core.sanitizeProSettings(nextSettings, proActive);
    renderSettings();
    renderScriptMeta();
    scheduleSettingsSave();
  }

  /* ───────────── Library & license ───────────── */

  function setScriptFromLibrary(text, options) {
    const opts = options || {};
    if (scriptSaveTimer !== null) {
      clearTimeout(scriptSaveTimer);
      scriptSaveTimer = null;
    }
    script = String(text == null ? '' : text);
    els.script.value = script;
    renderScriptMeta();
    renderPace();
    if (pipController) pipController.update({ script });
    if (opts.deferSave) {
      // Caller persists (e.g. the popup saves, then the overlay picks it up).
      scheduleScriptSave();
    } else {
      flushScript();
    }
  }

  function mountModules() {
    if (window.OPLibrary && els.libraryRoot) {
      library = window.OPLibrary.mount(els.libraryRoot, {
        isPro: () => proActive,
        getScript: () => script,
        setScript: (text) => setScriptFromLibrary(text),
        onUpgrade: (feature) => promptUpgrade(feature),
        onScriptTransformed: () => { library.syncScript(); }
      });
    }
    if (window.OPLicenseUI && els.licenseRoot) {
      licenseUI = window.OPLicenseUI.mount(els.licenseRoot, {
        onProChange: handleProChange
      });
    }
  }

  /* ───────────── Floating PiP window ───────────── */

  function pipErrorMessage(error) {
    const text = String((error && error.message) || error || '');
    if (/gesture|activation/i.test(text)) {
      return 'Chrome needs a direct click to open the floating window. Click “Start floating overlay” again.';
    }
    if (/not allowed|permission|picture-in-picture/i.test(text)) {
      return 'Chrome blocked the floating window. Close any other Picture-in-Picture window, then click “Start floating overlay” again.';
    }
    return "Couldn't open the floating window" + (text ? ': ' + text : '.');
  }

  function cleanupPip(shouldCloseWindow) {
    if (pipResizeTimer !== null) {
      clearTimeout(pipResizeTimer);
      pipResizeTimer = null;
    }
    const win = pipWin;
    const controller = pipController;
    pipWin = null;
    pipController = null;

    if (controller) {
      try { controller.destroy(); } catch (_) { /* ignore */ }
    }
    if (win) {
      try { win.removeEventListener('resize', onPipResize); } catch (_) { /* ignore */ }
      if (shouldCloseWindow) {
        try { if (!win.closed) win.close(); } catch (_) { /* ignore */ }
      }
    }
  }

  function closePip() {
    if (!pipWin && !pipController) return;
    cleanupPip(true);
    updatePipUI();
  }

  function onPipClosed() {
    cleanupPip(false);
    pipOpening = false;
    updatePipUI();
  }

  function onPipResize() {
    if (pipResizeTimer !== null) clearTimeout(pipResizeTimer);
    pipResizeTimer = setTimeout(() => {
      pipResizeTimer = null;
      if (!pipWin || pipWin.closed) return;
      const width = pipWin.innerWidth;
      const height = pipWin.innerHeight;
      if (!width || !height) return;
      pipGeometry = core.normalizePipGeometry({ width, height });
      setStored(KEYS.pipGeometry, pipGeometry);
    }, 180);
  }

  async function startPip() {
    if (pipOpening || !SUPPORTED) return;
    if (isPipLive()) {
      closePip();
      return;
    }

    hideNotice();
    pipHighlight = false;
    pipOpening = true;
    updatePipUI();

    try {
      // Persist pending edits in the background; do not await, so requestWindow()
      // runs immediately while Chrome's click activation is still fresh.
      flushScript();
      flushSettings();
      flushCards();
      const geom = core.normalizePipGeometry(pipGeometry);
      const win = await window.documentPictureInPicture.requestWindow({
        width: geom.width,
        height: geom.height
      });
      pipWin = win;
      win.addEventListener('pagehide', onPipClosed, { once: true });
      win.addEventListener('resize', onPipResize);

      const controller = await window.OPPip.mount(win, {
        getScript: () => script,
        getSettings: () => settings,
        getCards: () => cards,
        isPro: () => proActive,
        onSettingsChange: handlePipSettingsChange,
        onOpenStudio: () => {
          try { window.focus(); } catch (_) { /* ignore */ }
          try {
            els.script.focus();
            els.script.scrollIntoView({ block: 'center', behavior: 'smooth' });
          } catch (_) { /* ignore */ }
        },
        onRequestUpgrade: (feature) => {
          promptUpgrade(feature);
        },
        onRequestClose: () => closePip()
      });

      if (win.closed) throw new Error('The floating window was closed.');
      pipController = controller;

      // Remember the actual window size Chrome settled on.
      const actualWidth = win.innerWidth;
      const actualHeight = win.innerHeight;
      if (actualWidth && actualHeight) {
        pipGeometry = core.normalizePipGeometry({ width: actualWidth, height: actualHeight });
      }
    } catch (error) {
      const failedWin = pipWin;
      pipWin = null;
      pipController = null;
      if (pipResizeTimer !== null) {
        clearTimeout(pipResizeTimer);
        pipResizeTimer = null;
      }
      if (failedWin) {
        try { failedWin.removeEventListener('resize', onPipResize); } catch (_) { /* ignore */ }
        if (!failedWin.closed) {
          try { failedWin.close(); } catch (_) { /* ignore */ }
        }
      }
      if (!/floating window was closed/i.test(String((error && error.message) || ''))) {
        showNotice(pipErrorMessage(error));
      }
    } finally {
      pipOpening = false;
      updatePipUI();
    }
  }

  /* ───────────── Events ───────────── */

  function bindEvents() {
    els.pipToggle.addEventListener('click', startPip);

    els.script.addEventListener('input', () => {
      script = els.script.value;
      renderScriptMeta();
      renderPace();
      if (library) library.syncScript();
      if (pipController) pipController.update({ script });
      scheduleScriptSave();
    });
    els.script.addEventListener('blur', () => { flushScript(); });

    els.wpmRange.addEventListener('input', () => applyStudioSettings(RANGE_KEYS.wpm(Number(els.wpmRange.value))));
    els.fontRange.addEventListener('input', () => applyStudioSettings(RANGE_KEYS.fontSize(Number(els.fontRange.value))));
    els.bgRange.addEventListener('input', () => applyStudioSettings(RANGE_KEYS.bgOpacity(Number(els.bgRange.value))));
    els.guideRange.addEventListener('input', () => applyStudioSettings(RANGE_KEYS.guide(Number(els.guideRange.value))));

    els.mirrorXBtn.addEventListener('click', () => applyStudioSettings({ mirrorX: !settings.mirrorX }));
    els.mirrorYBtn.addEventListener('click', () => applyStudioSettings({ mirrorY: !settings.mirrorY }));
    els.alignBtn.addEventListener('click', () => applyStudioSettings({ align: settings.align === 'center' ? 'left' : 'center' }));
    els.autoHideBtn.addEventListener('click', () => applyStudioSettings({ autoHide: !settings.autoHide }));
    els.snapBtn.addEventListener('click', toggleSnap);

    els.modeScrollBtn.addEventListener('click', () => setMode('scroll'));
    els.modeCardsBtn.addEventListener('click', () => setMode('cards'));
    els.cardsUnlockBtn.addEventListener('click', () => promptUpgrade('Cue Cards mode'));
    els.addCardBtn.addEventListener('click', addCard);
    els.cardsList.addEventListener('input', onCardsInput);
    els.cardsList.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-act="remove-card"]') : null;
      if (!btn) return;
      const row = btn.closest('[data-card-row]');
      if (row) removeCard(Number(row.dataset.cardRow));
    });
    els.cardsList.addEventListener('focusout', () => {
      // Re-sync the card list once editing ends so normalized titles show up.
      setTimeout(() => {
        if (document.activeElement && els.cardsList.contains(document.activeElement)) return;
        const clean = core.normalizeCards(cards);
        if (JSON.stringify(clean) !== JSON.stringify(cards)) {
          cards = clean;
          scheduleCardsSave();
          if (isPipLive()) pipController.update({ cards });
        }
        renderCards();
      }, 0);
    });

    document.querySelectorAll('.target-chips .chip').forEach((chip) => {
      chip.addEventListener('click', () => applyTarget(Number(chip.dataset.target)));
    });
    els.paceApply.addEventListener('click', setCustomTarget);
    els.paceCustom.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        setCustomTarget();
      }
    });

    els.voiceToggle.addEventListener('click', toggleVoice);
    els.voiceSensRange.addEventListener('input', () => {
      if (!proActive) return;
      applyStudioSettings({ voiceSensitivity: Number(els.voiceSensRange.value) });
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local') return;
      if (changes[KEYS.settings]) {
        const incoming = core.sanitizeProSettings(changes[KEYS.settings].newValue, proActive);
        if (!sameSettings(incoming, settings)) {
          if (settingsSaveTimer !== null) {
            clearTimeout(settingsSaveTimer);
            settingsSaveTimer = null;
          }
          settings = incoming;
          renderSettings();
          renderScriptMeta();
          if (pipController) pipController.update({ settings });
        }
      }
      if (changes[KEYS.script]) {
        const value = typeof changes[KEYS.script].newValue === 'string' ? changes[KEYS.script].newValue : '';
        if (value !== script && document.activeElement !== els.script) {
          if (scriptSaveTimer !== null) {
            clearTimeout(scriptSaveTimer);
            scriptSaveTimer = null;
          }
          script = value;
          lastSavedScript = value;
          els.script.value = value;
          renderScriptMeta();
          renderPace();
          if (library) library.syncScript();
          if (pipController) pipController.update({ script });
        }
      }
      if (changes[KEYS.cards]) {
        const incoming = core.normalizeCards(changes[KEYS.cards].newValue);
        if (cardsLoaded && JSON.stringify(incoming) !== JSON.stringify(core.normalizeCards(cards))) {
          const active = document.activeElement;
          if (!(active && els.cardsList.contains(active))) {
            cards = incoming;
            renderCards();
            if (pipController) pipController.update({ cards });
          }
        }
      }
      if (changes[KEYS.pipGeometry]) {
        pipGeometry = core.normalizePipGeometry(changes[KEYS.pipGeometry].newValue);
      }
      if (changes[KEYS.pageGeometry]) {
        pageGeometry = core.normalizePageGeometry(changes[KEYS.pageGeometry].newValue);
      }
    });

    chrome.runtime.onMessage.addListener((message) => {
      if (!message || message.type !== 'OP_STUDIO_FOCUS_PIP') return;
      if (isPipLive() || pipOpening) return;
      pipHighlight = true;
      updatePipUI();
      try { els.pipToggle.focus(); } catch (_) { /* ignore */ }
    });

    window.addEventListener('pagehide', () => {
      flushScript();
      flushSettings();
      flushCards();
      if (pipWin && !pipWin.closed) {
        try { pipWin.close(); } catch (_) { /* ignore */ }
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushScript();
        flushSettings();
        flushCards();
      }
    });
  }

  async function init() {
    bindEvents();
    if (els.openPractice) {
      els.openPractice.addEventListener('click', () => {
        flushScript();
        flushSettings();
        flushCards();
        chrome.tabs.create({ url: chrome.runtime.getURL('practice.html') });
      });
    }
    updatePipUI();
    await loadState();
    mountModules();
    ready = true;
    updatePipUI();

    if (!SUPPORTED) {
      showNotice('The always-on-top floating window needs Chrome or Edge 116+ on desktop. The transparent in-page overlay still works from the toolbar popup.', 'notice-warn', false);
    } else if (pipHighlight) {
      try { els.pipToggle.focus(); } catch (_) { /* ignore */ }
    }
  }

  init();
})();
