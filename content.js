/*
 * OverPrompter — in-page transparent overlay.
 * Injected on demand with chrome.scripting.executeScript({ files: ['shared.js', 'license.js', 'prompter.js', 'content.js'] }).
 */
(function () {
  'use strict';

  const core = globalThis.OPCore;
  const ui = globalThis.OPPrompter;
  if (!core || !ui) return;

  // Re-invoking content.js simply shows the existing overlay.
  if (window.__overprompter) {
    window.__overprompter.show();
    return;
  }

  const HOST_ID = 'overprompter-host';
  const oldHost = document.getElementById(HOST_ID);
  if (oldHost) oldHost.remove();

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.setAttribute('data-overprompter', '');
  // Set host styles through CSSOM (not a style attribute), which keeps strict
  // Content-Security-Policy pages from logging inline-style violations.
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
  let wantedVisible = true;
  let disposed = false;
  let settingsSaveTimer = null;

  function isPro() {
    const license = globalThis.OPLicense;
    return Boolean(license && license.isActive(state.license));
  }

  function setStored(key, value) {
    try {
      const result = chrome.storage.local.set({ [key]: value });
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {
      /* extension context invalidated */
    }
  }

  function scheduleSettingsSave() {
    if (settingsSaveTimer !== null) clearTimeout(settingsSaveTimer);
    settingsSaveTimer = setTimeout(() => {
      settingsSaveTimer = null;
      setStored(core.KEYS.settings, state.settings);
    }, 90);
  }

  function sendMessage(message) {
    try {
      const result = chrome.runtime.sendMessage(message);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {
      /* extension context invalidated */
    }
  }

  function applyLicenseChange() {
    if (!prompter) return;
    prompter.update({ pro: isPro() });
    if (!isPro()) {
      const clean = core.sanitizeProSettings(state.settings, false);
      if (JSON.stringify(clean) !== JSON.stringify(state.settings)) {
        state.settings = clean;
        prompter.update({ settings: clean });
        scheduleSettingsSave();
      }
    }
  }

  function onStorageChanged(changes, areaName) {
    if (areaName !== 'local' || disposed) return;

    if (changes[core.KEYS.script]) {
      const value = changes[core.KEYS.script].newValue;
      state.script = typeof value === 'string' ? value : '';
      if (prompter) prompter.update({ script: state.script });
    }
    if (changes[core.KEYS.settings]) {
      state.settings = core.sanitizeProSettings(changes[core.KEYS.settings].newValue, isPro());
      if (prompter) prompter.update({ settings: state.settings });
    }
    if (changes[core.KEYS.pageGeometry]) {
      state.geometry = core.normalizePageGeometry(changes[core.KEYS.pageGeometry].newValue);
      if (prompter) prompter.update({ geometry: state.geometry });
    }
    if (changes[core.KEYS.cards]) {
      state.cards = core.normalizeCards(changes[core.KEYS.cards].newValue);
      if (prompter) prompter.update({ cards: state.cards });
    }
    if (changes[core.KEYS.license]) {
      state.license = changes[core.KEYS.license].newValue || null;
      applyLicenseChange();
    }
  }

  // Expose a small synchronous control surface for the popup, background commands and tests.
  window.__overprompter = {
    show() {
      wantedVisible = true;
      if (!prompter) return;
      if (prompter.getState().visible && !host.isConnected) prompter.hide();
      prompter.show();
    },
    hide() {
      wantedVisible = false;
      if (prompter) prompter.hide();
    },
    toggle() {
      if (prompter && prompter.getState().visible) this.hide();
      else this.show();
    },
    update(next) {
      if (prompter) prompter.update(next);
    },
    getState() {
      if (!prompter) return { visible: false, loading: true, mode: 'page' };
      const current = prompter.getState();
      current.visible = Boolean(current.visible && host.isConnected);
      return current;
    }
  };

  async function init() {
    try {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = chrome.runtime.getURL('overlay.css');

      const cssReady = new Promise((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        link.addEventListener('load', done, { once: true });
        link.addEventListener('error', done, { once: true });
        setTimeout(done, 800);
      });
      shadow.appendChild(link);

      const loaded = await chrome.storage.local.get([
        core.KEYS.script,
        core.KEYS.settings,
        core.KEYS.pageGeometry,
        core.KEYS.cards,
        core.KEYS.license
      ]);
      if (disposed) return;

      state.script = typeof loaded[core.KEYS.script] === 'string' ? loaded[core.KEYS.script] : '';
      state.settings = core.sanitizeProSettings(loaded[core.KEYS.settings], isProFrom(loaded[core.KEYS.license]));
      state.geometry = core.normalizePageGeometry(loaded[core.KEYS.pageGeometry]);
      state.cards = core.normalizeCards(loaded[core.KEYS.cards]);
      state.license = loaded[core.KEYS.license] || null;

      await cssReady;
      if (disposed) return;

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
            if (!host.isConnected) {
              (document.documentElement || document.body).appendChild(host);
            }
          },
          detach: () => {
            if (host.isConnected) host.remove();
          },
          onSettingsChange: (nextSettings) => {
            state.settings = nextSettings;
            scheduleSettingsSave();
          },
          onGeometryChange: (nextGeometry) => {
            state.geometry = core.normalizePageGeometry(nextGeometry);
            setStored(core.KEYS.pageGeometry, state.geometry);
          },
          onOpenStudio: () => sendMessage({ type: 'OP_OPEN_STUDIO' }),
          onRequestUpgrade: () => sendMessage({ type: 'OP_OPEN_STUDIO' })
        }
      });

      try {
        chrome.storage.onChanged.addListener(onStorageChanged);
      } catch (_) {
        /* ignore */
      }

      if (wantedVisible) prompter.show();
    } catch (error) {
      disposed = true;
      try { host.remove(); } catch (_) { /* ignore */ }
      console.warn('[OverPrompter] Could not start the overlay:', error);
    }
  }

  function isProFrom(rawLicense) {
    const license = globalThis.OPLicense;
    return Boolean(license && license.isActive(rawLicense));
  }

  init();
})();
