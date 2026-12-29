/* OverPrompter popup — script editor, quick settings, and launch controls. */
(function () {
  'use strict';

  const core = window.OPCore;
  const lic = window.OPLicense;
  const KEYS = core.KEYS;
  const $ = (id) => document.getElementById(id);

  const els = {
    notice: $('notice'),
    libraryRoot: $('libraryRoot'),
    licenseRoot: $('licenseRoot'),
    script: $('script'),
    scriptMeta: $('scriptMeta'),
    wpmVal: $('wpmVal'),
    fontVal: $('fontVal'),
    wpmMinus: $('wpmMinus'),
    wpmPlus: $('wpmPlus'),
    fontMinus: $('fontMinus'),
    fontPlus: $('fontPlus'),
    toggleOverlay: $('toggleOverlay'),
    overlayIcon: $('overlayIcon'),
    overlayLabel: $('overlayLabel'),
    openStudio: $('openStudio'),
    openPractice: $('openPractice'),
    openStudioHeader: $('openStudioHeader'),
    openPracticeHeader: $('openPracticeHeader')
  };

  const ICONS = {
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 12s3.4-6.4 9.4-6.4S21.4 12 21.4 12s-3.4 6.4-9.4 6.4S2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.7"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l16 16"/><path d="M9.7 5.9A9.6 9.6 0 0 1 12 5.6c6 0 9.4 6.4 9.4 6.4a17 17 0 0 1-3 3.9M6.4 7.7A17.6 17.6 0 0 0 2.6 12s3.4 6.4 9.4 6.4c1.1 0 2.1-.2 3-.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>'
  };

  let settings = core.normalizeSettings(null);
  let script = '';
  let lastSavedScript = '';
  let saveTimer = null;
  let activeTabId = null;
  let restricted = false;
  let overlayVisible = false;
  let busy = false;
  let ready = false;
  let proActive = false;
  let library = null;
  let licenseUI = null;
  let noticeTimer = null;

  /* ───────────── Storage helpers ───────────── */

  function setStored(key, value) {
    try {
      return Promise.resolve(chrome.storage.local.set({ [key]: value })).catch(() => {});
    } catch (_) {
      return Promise.resolve();
    }
  }

  function renderSettings() {
    els.wpmVal.textContent = String(settings.wpm);
    els.fontVal.textContent = String(settings.fontSize);
  }

  function renderScriptMeta() {
    const words = core.countWords(script);
    if (!words) {
      els.scriptMeta.textContent = '0 words · 0s';
      return;
    }
    const seconds = core.readSeconds(script, settings.wpm);
    els.scriptMeta.textContent = words + (words === 1 ? ' word' : ' words') + ' · ~' + core.formatTime(seconds);
  }

  function renderAll() {
    renderSettings();
    renderScriptMeta();
  }

  function saveScriptNow() {
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (script === lastSavedScript) return Promise.resolve();
    lastSavedScript = script;
    return setStored(KEYS.script, script);
  }

  async function loadState() {
    let data = {};
    try {
      data = await chrome.storage.local.get([KEYS.script, KEYS.settings, KEYS.license]);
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
    lastSavedScript = script;
    els.script.value = script;
    renderAll();
    if (Object.keys(patch).length) setStoredPatch(patch);
  }

  function setStoredPatch(patch) {
    try {
      const result = chrome.storage.local.set(patch);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {
      /* ignore */
    }
  }

  /* ───────────── Notices / button state ───────────── */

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
        els.notice.className = 'notice';
        els.notice.textContent = '';
      }, 6000);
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

  /* ───────────── Pro / library wiring ───────────── */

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
    const changed = JSON.stringify(clean) !== JSON.stringify(settings);
    if (changed) {
      settings = clean;
      renderSettings();
      renderScriptMeta();
      setStored(KEYS.settings, settings);
    }
    if (library) library.refresh();
    if (proActive && !wasPro) {
      showNotice('Pro unlocked on this device — unlimited scripts, Voice-Pause, Cue Cards and Target-Time pacing are ready.', 'notice-info');
    }
  }

  function setScriptFromLibrary(text) {
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    script = String(text == null ? '' : text);
    els.script.value = script;
    renderScriptMeta();
    saveScriptNow();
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

  function setOverlayButtonState() {
    const disabled = busy || !ready || restricted;
    els.toggleOverlay.disabled = disabled;
    els.toggleOverlay.classList.toggle('loading', busy);
    els.toggleOverlay.classList.toggle('btn-primary', !overlayVisible);
    els.toggleOverlay.classList.toggle('btn-live', overlayVisible);

    let label;
    if (!ready) label = 'Checking this page…';
    else if (restricted) label = 'Overlay unavailable on this page';
    else if (busy) label = overlayVisible ? 'Hiding overlay…' : 'Opening overlay…';
    else label = overlayVisible ? 'Hide overlay on this page' : 'Show transparent overlay';

    els.overlayLabel.textContent = label;
    els.overlayIcon.innerHTML = overlayVisible ? ICONS.eyeOff : ICONS.eye;
    els.toggleOverlay.title = restricted
      ? 'Chrome does not allow overlays on this page'
      : (overlayVisible ? 'Hide the teleprompter overlay on this tab' : 'Show a transparent teleprompter overlay on this tab');
  }

  /* ───────────── Page access ───────────── */

  function isRestrictedUrl(url) {
    if (!url) return false;
    if (/^(chrome|chrome-extension|edge|about|devtools|view-source|data|javascript):/i.test(url)) return true;
    if (/^https:\/\/(chrome\.google\.com\/webstore|chromewebstore\.google\.com)/i.test(url)) return true;
    return false;
  }

  function friendlyError(error) {
    const text = String((error && error.message) || error || '');
    if (/file:\/\//i.test(text) || /file access/i.test(text)) {
      return "Chrome blocked access to this local file. On chrome://extensions, open OverPrompter's Details and enable “Allow access to file URLs”, or use a regular website tab.";
    }
    if (/cannot access|missing host permission|chrome:\/\/|extensions gallery|cannot be scripted/i.test(text)) {
      return "Chrome doesn't allow extensions to draw on this page. Open a regular website tab and click OverPrompter again.";
    }
    return "Couldn't show the overlay on this page. Reload the tab and try again.";
  }

  async function queryOverlayState(tabId) {
    try {
      const [res] = await chrome.scripting.executeScript({
        target: { tabId },
        func: () => {
          const op = window.__overprompter;
          if (!op) return { exists: false, visible: false, loading: false };
          const s = op.getState();
          return { exists: true, visible: Boolean(s && s.visible), loading: Boolean(s && s.loading) };
        }
      });
      return (res && res.result) || { exists: false, visible: false, loading: false };
    } catch (error) {
      return { exists: false, visible: false, loading: false, error };
    }
  }

  async function waitForOverlay(tabId, timeoutMs) {
    const started = performance.now();
    while (performance.now() - started < timeoutMs) {
      const result = await queryOverlayState(tabId);
      if (result && result.visible) return true;
      if (result && result.exists && !result.loading && !result.visible) return false;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    return false;
  }

  async function refreshOverlayState() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || typeof tab.id !== 'number') {
        restricted = true;
        overlayVisible = false;
        ready = true;
        showNotice("No active tab found. Open a website tab and click OverPrompter again.", null, false);
        return;
      }
      activeTabId = tab.id;
      if (isRestrictedUrl(tab.url)) {
        restricted = true;
        overlayVisible = false;
        ready = true;
        showNotice("Chrome doesn't allow extensions to draw on this page. Open a regular website tab (not chrome:// or the Web Store) and click OverPrompter again.", null, false);
        return;
      }
      const result = await queryOverlayState(activeTabId);
      overlayVisible = Boolean(result && result.visible);
      restricted = false;
      ready = true;
      hideNotice();
    } catch (error) {
      ready = true;
      restricted = false;
      overlayVisible = false;
      // Leave the button enabled: clicking will surface a specific error message.
    }
  }

  async function toggleOverlay() {
    if (busy || !ready || restricted || activeTabId === null) return;
    await saveScriptNow();
    await setStored(KEYS.settings, settings);

    busy = true;
    hideNotice();
    // The overlay can also be closed from its own × button, Esc, or the keyboard
    // command, so re-check its real state before toggling.
    const current = await queryOverlayState(activeTabId);
    if (current && current.exists) overlayVisible = Boolean(current.visible);
    setOverlayButtonState();

    try {
      if (overlayVisible) {
        await chrome.scripting.executeScript({
          target: { tabId: activeTabId },
          func: () => {
            if (window.__overprompter) window.__overprompter.hide();
          }
        });
        overlayVisible = false;
      } else {
        await chrome.scripting.executeScript({
          target: { tabId: activeTabId },
          files: ['shared.js', 'license.js', 'prompter.js', 'content.js']
        });
        overlayVisible = await waitForOverlay(activeTabId, 1100);
        if (!overlayVisible) {
          overlayVisible = await waitForOverlay(activeTabId, 500);
        }
        if (!overlayVisible) {
          showNotice("The overlay didn't appear. Reload the page and try again — browser PDFs and some protected pages block extensions.", null, false);
        }
      }
    } catch (error) {
      overlayVisible = false;
      showNotice(friendlyError(error), null, false);
    } finally {
      busy = false;
      setOverlayButtonState();
    }
  }

  async function openStudio() {
    if (els.openStudio.disabled) return;
    hideNotice();
    els.openStudio.disabled = true;
    try {
      await Promise.all([saveScriptNow(), setStored(KEYS.settings, settings)]);
      const response = await chrome.runtime.sendMessage({ type: 'OP_OPEN_STUDIO', startPip: true });
      if (response && response.ok) {
        window.close();
      } else {
        showNotice('Could not open Studio' + (response && response.error ? ': ' + response.error : '.'), null, false);
        els.openStudio.disabled = false;
      }
    } catch (error) {
      showNotice("Couldn't open Studio: " + ((error && error.message) || error), null, false);
      els.openStudio.disabled = false;
    }
  }

  /* ───────────── Settings & events ───────────── */

  function changeSetting(key, delta) {
    const next = {};
    next[key] = settings[key] + delta;
    const normalized = core.normalizeSettings(Object.assign({}, settings, next));
    if (normalized[key] === settings[key]) return;
    settings = normalized;
    renderSettings();
    renderScriptMeta();
    setStored(KEYS.settings, settings);
  }

  async function openPractice() {
    await Promise.all([saveScriptNow(), setStored(KEYS.settings, settings)]);
    try {
      chrome.tabs.create({ url: chrome.runtime.getURL('practice.html') });
      window.close();
    } catch (_) {
      window.open(chrome.runtime.getURL('practice.html'), '_blank', 'noopener');
    }
  }

  function bindEvents() {
    els.toggleOverlay.addEventListener('click', toggleOverlay);
    els.openStudio.addEventListener('click', openStudio);
    if (els.openPractice) els.openPractice.addEventListener('click', openPractice);
    if (els.openStudioHeader) els.openStudioHeader.addEventListener('click', openStudio);
    if (els.openPracticeHeader) els.openPracticeHeader.addEventListener('click', openPractice);

    els.wpmMinus.addEventListener('click', () => changeSetting('wpm', -10));
    els.wpmPlus.addEventListener('click', () => changeSetting('wpm', 10));
    els.fontMinus.addEventListener('click', () => changeSetting('fontSize', -2));
    els.fontPlus.addEventListener('click', () => changeSetting('fontSize', 2));

    els.script.addEventListener('input', () => {
      script = els.script.value;
      renderScriptMeta();
      if (library) library.syncScript();
      if (saveTimer !== null) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveTimer = null;
        if (script !== lastSavedScript) {
          lastSavedScript = script;
          setStored(KEYS.script, script);
        }
      }, 140);
    });
    els.script.addEventListener('blur', () => { saveScriptNow(); });
    window.addEventListener('pagehide', () => { saveScriptNow(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveScriptNow();
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local') return;
      if (changes[KEYS.settings]) {
        settings = core.sanitizeProSettings(changes[KEYS.settings].newValue, proActive);
        renderSettings();
        renderScriptMeta();
      }
      if (changes[KEYS.script] && document.activeElement !== els.script) {
        const value = typeof changes[KEYS.script].newValue === 'string' ? changes[KEYS.script].newValue : '';
        if (value !== script) {
          script = value;
          lastSavedScript = value;
          els.script.value = value;
          renderScriptMeta();
          if (library) library.syncScript();
        }
      }
    });
  }

  async function init() {
    bindEvents();
    setOverlayButtonState();
    await loadState();
    mountModules();
    await refreshOverlayState();
    setOverlayButtonState();
  }

  init();
})();
