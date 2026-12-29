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
  const recordBtn = $('recordBtn');
  const recordBtnLabel = $('recordBtnLabel');
  const recordProTag = $('recordProTag');
  const reviewBtn = $('reviewBtn');
  const reviewModal = $('reviewModal');
  const reviewVideo = $('reviewVideo');
  const reviewMeta = $('reviewMeta');
  const downloadTakeBtn = $('downloadTakeBtn');
  const closeReviewBtn = $('closeReviewBtn');
  const retakeFromReviewBtn = $('retakeFromReviewBtn');
  const discardTakeBtn = $('discardTakeBtn');
  const proToast = $('proToast');
  const proToastUpgradeBtn = $('proToastUpgradeBtn');
  const proToastCloseBtn = $('proToastCloseBtn');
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
  window.addEventListener('pagehide', () => {
    stopRecording(false);
    discardTake();
    stopCamera();
  });

  /* ───────────── Local Record & Instant Playback (Pro) ───────────── */

  let mediaRecorder = null;
  let recStream = null;
  let recChunks = [];
  let recStartedAt = 0;
  let recTimer = null;
  let lastTakeUrl = '';
  let lastTakeSec = 0;

  function formatRecTime(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateProControls() {
    const pro = isPro();
    if (recordProTag) recordProTag.hidden = pro;
    if (pro && proToast) proToast.hidden = true;
  }

  function showProToast() {
    if (proToast) proToast.hidden = false;
  }

  function hideProToast() {
    if (proToast) proToast.hidden = true;
  }

  function discardTake() {
    if (reviewVideo) {
      reviewVideo.pause();
      reviewVideo.removeAttribute('src');
      reviewVideo.load();
    }
    if (lastTakeUrl) {
      try { URL.revokeObjectURL(lastTakeUrl); } catch (_) { /* ignore */ }
      lastTakeUrl = '';
    }
    lastTakeSec = 0;
    if (reviewBtn) reviewBtn.hidden = true;
    if (reviewModal) reviewModal.hidden = true;
  }

  function openReviewModal() {
    if (!lastTakeUrl || !reviewModal || !reviewVideo) return;
    if (prompter && prompter.getState().visible) {
      prompter.hide();
      updateToggleLabel();
    }
    reviewVideo.src = lastTakeUrl;
    if (downloadTakeBtn) downloadTakeBtn.href = lastTakeUrl;
    if (reviewMeta) {
      reviewMeta.textContent = 'Take duration: ' + formatRecTime(lastTakeSec * 1000) + ' · Stored locally in browser memory — nothing is uploaded.';
    }
    reviewModal.hidden = false;
    reviewVideo.play().catch(() => {});
  }

  function closeReviewModal() {
    if (reviewVideo) reviewVideo.pause();
    if (reviewModal) reviewModal.hidden = true;
  }

  function releaseRecStream() {
    if (recStream) {
      recStream.getTracks().forEach((t) => {
        try { t.stop(); } catch (_) { /* ignore */ }
      });
      recStream = null;
    }
  }

  function stopRecording(openPlayback) {
    if (recTimer !== null) {
      clearInterval(recTimer);
      recTimer = null;
    }
    if (recordBtn) {
      recordBtn.classList.remove('is-recording');
      recordBtn.setAttribute('aria-pressed', 'false');
    }
    if (recordBtnLabel) recordBtnLabel.textContent = 'Record take';

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      const wantReview = Boolean(openPlayback);
      mediaRecorder.onstop = () => {
        const mime = (mediaRecorder && mediaRecorder.mimeType) || 'video/webm';
        const blob = new Blob(recChunks, { type: mime });
        recChunks = [];
        releaseRecStream();
        mediaRecorder = null;
        if (!wantReview || blob.size === 0) return;
        discardTake();
        lastTakeUrl = URL.createObjectURL(blob);
        lastTakeSec = Math.max(1, Math.round((Date.now() - recStartedAt) / 1000));
        if (reviewBtn) reviewBtn.hidden = false;
        openReviewModal();
      };
      try { mediaRecorder.stop(); } catch (_) { releaseRecStream(); mediaRecorder = null; }
    } else {
      releaseRecStream();
      mediaRecorder = null;
    }
  }

  async function startRecording() {
    showCamNotice('');
    if (!isPro()) {
      showProToast();
      return;
    }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      stopRecording(true);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      showCamNotice('Local video recording is not supported in this browser.');
      return;
    }
    try {
      recStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      // Also mirror live video into the stage preview tiles while recording
      [interviewVideo, introVideo].forEach((vid) => {
        if (!vid) return;
        vid.srcObject = recStream;
        vid.hidden = false;
      });
      if (interviewAvatar) interviewAvatar.hidden = true;
      if (introPlaceholder) introPlaceholder.hidden = true;
      if (interviewCamState) interviewCamState.textContent = 'Recording locally…';
      if (scenes.deck.classList.contains('is-active')) setScene('intro');

      const preferred = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      const mimeType = preferred.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      recChunks = [];
      mediaRecorder = mimeType ? new MediaRecorder(recStream, { mimeType }) : new MediaRecorder(recStream);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
      };
      recStartedAt = Date.now();
      mediaRecorder.start(250);

      recordBtn.classList.add('is-recording');
      recordBtn.setAttribute('aria-pressed', 'true');
      recordBtnLabel.textContent = 'Stop (0:00)';
      recTimer = setInterval(() => {
        if (recordBtnLabel) recordBtnLabel.textContent = 'Stop (' + formatRecTime(Date.now() - recStartedAt) + ')';
      }, 250);
    } catch (_) {
      showCamNotice('Camera or microphone permission was denied. Allow access to record a practice take.');
      releaseRecStream();
    }
  }

  if (recordBtn) recordBtn.addEventListener('click', startRecording);
  if (reviewBtn) reviewBtn.addEventListener('click', openReviewModal);
  if (closeReviewBtn) closeReviewBtn.addEventListener('click', closeReviewModal);
  if (discardTakeBtn) discardTakeBtn.addEventListener('click', discardTake);
  if (retakeFromReviewBtn) {
    retakeFromReviewBtn.addEventListener('click', () => {
      closeReviewModal();
      if (prompter && !prompter.getState().visible) {
        prompter.show();
        updateToggleLabel();
      }
      startRecording();
    });
  }
  if (proToastUpgradeBtn) {
    proToastUpgradeBtn.addEventListener('click', () => {
      hideProToast();
      chrome.runtime.sendMessage({ type: 'OP_OPEN_STUDIO', startPip: false }).catch(() => {});
    });
  }
  if (proToastCloseBtn) proToastCloseBtn.addEventListener('click', hideProToast);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && reviewModal && !reviewModal.hidden) closeReviewModal();
  });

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
      updateProControls();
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
    updateProControls();
  }

  initPrompter();
})();
