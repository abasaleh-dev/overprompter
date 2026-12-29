/* OverPrompter Practice Stage — built-in offline sandbox for testing Free & Pro features. */
(function () {
  'use strict';

  const core = window.OPCore;
  const ui = window.OPPrompter;
  const lic = window.OPLicense;
  if (!core || !ui) return;

  const $ = (id) => document.getElementById(id);
  const sceneTabs = Array.from(document.querySelectorAll('.scene-tab'));
  const scenes = {
    deck: $('sceneDeck'),
    interview: $('sceneInterview'),
    intro: $('sceneIntro')
  };

  const camBtn = $('camBtn');
  const camNotice = $('camNotice');
  const togglePrompterBtn = $('togglePrompterBtn');
  const openStudioBtn = $('openStudioBtn');
  const interviewVideo = $('interviewVideo');
  const interviewAvatar = $('interviewAvatar');
  const interviewCamState = $('interviewCamState');
  const introVideo = $('introVideo');
  const introPlaceholder = $('introPlaceholder');

  /* ───────────── Scene Switching ───────────── */

  function setScene(name) {
    const target = scenes[name] ? name : 'deck';
    Object.keys(scenes).forEach((key) => {
      scenes[key].classList.toggle('is-active', key === target);
    });
    sceneTabs.forEach((btn) => {
      const active = btn.dataset.scene === target;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  sceneTabs.forEach((btn) => {
    btn.addEventListener('click', () => setScene(btn.dataset.scene));
  });

  const initialScene = new URLSearchParams(window.location.search).get('scene');
  if (initialScene && scenes[initialScene]) setScene(initialScene);

  /* ───────────── Optional Local Camera Mirror ───────────── */

  let camStream = null;

  function showCamNotice(text) {
    camNotice.textContent = text;
    camNotice.hidden = !text;
  }

  function stopCamera() {
    if (camStream) {
      camStream.getTracks().forEach((t) => {
        try { t.stop(); } catch (_) { /* ignore */ }
      });
      camStream = null;
    }
    [interviewVideo, introVideo].forEach((vid) => {
      if (!vid) return;
      vid.srcObject = null;
      vid.hidden = true;
    });
    if (interviewAvatar) interviewAvatar.hidden = false;
    if (introPlaceholder) introPlaceholder.hidden = false;
    if (interviewCamState) interviewCamState.textContent = 'Camera preview off';
    camBtn.classList.remove('is-active');
    camBtn.setAttribute('aria-pressed', 'false');
    camBtn.textContent = 'Camera mirror';
  }

  async function toggleCamera() {
    showCamNotice('');
    if (camStream) {
      stopCamera();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showCamNotice('Camera preview is not available in this browser.');
      return;
    }
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      [interviewVideo, introVideo].forEach((vid) => {
        if (!vid) return;
        vid.srcObject = camStream;
        vid.hidden = false;
      });
      if (interviewAvatar) interviewAvatar.hidden = true;
      if (introPlaceholder) introPlaceholder.hidden = true;
      if (interviewCamState) interviewCamState.textContent = 'Local mirror active';
      camBtn.classList.add('is-active');
      camBtn.setAttribute('aria-pressed', 'true');
      camBtn.textContent = 'Stop camera';
      // Switch to Live Interview or Intro if user enabled camera on Deck
      if (scenes.deck.classList.contains('is-active')) setScene('intro');
    } catch (err) {
      showCamNotice('Camera access was blocked or no webcam was found. You can still practice without a camera.');
      stopCamera();
    }
  }

  camBtn.addEventListener('click', toggleCamera);
  window.addEventListener('pagehide', stopCamera);

  /* ───────────── Embedded Teleprompter Overlay ───────────── */

  const host = document.createElement('div');
  host.id = 'overprompter-host';
  host.setAttribute('data-overprompter', '');
  [
    ['all', 'initial'],
    ['position', 'fixed'],
    ['top', '0'],
    ['left', '0'],
    ['width', '0'],
    ['height', '0'],
    ['display', 'block'],
    ['z-index', '2147483647'],
    ['pointer-events', 'none']
  ].forEach((pair) => {
    host.style.setProperty(pair[0], pair[1], 'important');
  });

  const shadow = host.attachShadow({ mode: 'open' });

  const state = {
    script: '',
    settings: core.normalizeSettings(null),
    geometry: core.normalizePageGeometry(null),
    cards: [],
    license: null
  };

  let prompter = null;
  let settingsSaveTimer = null;

  function isPro() {
    return Boolean(lic && lic.isActive(state.license));
  }

  function setStored(key, value) {
    try {
      const res = chrome.storage.local.set({ [key]: value });
      if (res && typeof res.catch === 'function') res.catch(() => {});
    } catch (_) { /* ignore */ }
  }

  function scheduleSettingsSave() {
    if (settingsSaveTimer !== null) clearTimeout(settingsSaveTimer);
    settingsSaveTimer = setTimeout(() => {
      settingsSaveTimer = null;
      setStored(core.KEYS.settings, state.settings);
    }, 90);
  }

  function updateToggleLabel() {
    const vis = Boolean(prompter && prompter.getState().visible && host.isConnected);
    togglePrompterBtn.textContent = vis ? 'Hide prompter' : 'Show prompter';
  }

  togglePrompterBtn.addEventListener('click', () => {
    if (!prompter) return;
    if (prompter.getState().visible && host.isConnected) {
      prompter.hide();
    } else {
      prompter.show();
    }
    updateToggleLabel();
  });

  openStudioBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'OP_OPEN_STUDIO', startPip: false }).catch(() => {});
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !prompter) return;
    if (changes[core.KEYS.script]) {
      state.script = typeof changes[core.KEYS.script].newValue === 'string' ? changes[core.KEYS.script].newValue : '';
      prompter.update({ script: state.script });
    }
    if (changes[core.KEYS.settings]) {
      state.settings = core.sanitizeProSettings(changes[core.KEYS.settings].newValue, isPro());
      prompter.update({ settings: state.settings });
    }
    if (changes[core.KEYS.pageGeometry]) {
      state.geometry = core.normalizePageGeometry(changes[core.KEYS.pageGeometry].newValue);
      prompter.update({ geometry: state.geometry });
    }
    if (changes[core.KEYS.cards]) {
      state.cards = core.normalizeCards(changes[core.KEYS.cards].newValue);
      prompter.update({ cards: state.cards });
    }
    if (changes[core.KEYS.license]) {
      state.license = changes[core.KEYS.license].newValue || null;
      prompter.update({ pro: isPro() });
    }
  });

  async function initPrompter() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = chrome.runtime.getURL('overlay.css');
    const cssReady = new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      link.addEventListener('load', finish, { once: true });
      link.addEventListener('error', finish, { once: true });
      setTimeout(finish, 800);
    });
    shadow.appendChild(link);

    const loaded = await chrome.storage.local.get([
      core.KEYS.script,
      core.KEYS.settings,
      core.KEYS.pageGeometry,
      core.KEYS.cards,
      core.KEYS.license
    ]);

    state.license = loaded[core.KEYS.license] || null;
    state.script = typeof loaded[core.KEYS.script] === 'string' ? loaded[core.KEYS.script] : core.SAMPLE_SCRIPT;
    state.settings = core.sanitizeProSettings(loaded[core.KEYS.settings], isPro());
    state.geometry = core.normalizePageGeometry(loaded[core.KEYS.pageGeometry]);
    state.cards = core.normalizeCards(loaded[core.KEYS.cards]);

    await cssReady;

    prompter = ui.create({
      doc: document,
      container: shadow,
      mode: 'page',
      adapters: {
        getScript: () => state.script,
        getSettings: () => state.settings,
        getGeometry: () => state.geometry,
        getCards: () => state.cards,
        isPro,
        attach: () => {
          if (!host.isConnected) document.documentElement.appendChild(host);
          updateToggleLabel();
        },
        detach: () => {
          if (host.isConnected) host.remove();
          updateToggleLabel();
        },
        onSettingsChange: (nextSettings) => {
          state.settings = nextSettings;
          scheduleSettingsSave();
        },
        onGeometryChange: (nextGeometry) => {
          state.geometry = core.normalizePageGeometry(nextGeometry);
          setStored(core.KEYS.pageGeometry, state.geometry);
        },
        onOpenStudio: () => chrome.runtime.sendMessage({ type: 'OP_OPEN_STUDIO' }).catch(() => {}),
        onRequestUpgrade: () => chrome.runtime.sendMessage({ type: 'OP_OPEN_STUDIO' }).catch(() => {})
      }
    });

    prompter.show();
    updateToggleLabel();
  }

  initPrompter();
})();
