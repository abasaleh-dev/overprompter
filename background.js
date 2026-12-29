/* OverPrompter service worker: first-run defaults, Studio launcher, keyboard commands, license refresh. */
importScripts('shared.js', 'license.js');

const core = self.OPCore;
const STUDIO_WINDOW_KEY = 'studioWindowId';

function refreshLicenseQuietly() {
  try {
    if (self.OPLicense) self.OPLicense.refreshIfStale().catch(() => {});
  } catch (_) {
    /* ignore */
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get([core.KEYS.script, core.KEYS.settings, core.KEYS.cards]);
  const patch = {};
  if (typeof stored[core.KEYS.script] !== 'string') {
    patch[core.KEYS.script] = core.SAMPLE_SCRIPT;
  }
  if (!stored[core.KEYS.settings]) {
    patch[core.KEYS.settings] = core.DEFAULT_SETTINGS;
  }
  if (!Array.isArray(stored[core.KEYS.cards])) {
    patch[core.KEYS.cards] = core.defaultCards();
  }
  if (Object.keys(patch).length) {
    await chrome.storage.local.set(patch);
  }
  refreshLicenseQuietly();
});

chrome.runtime.onStartup.addListener(() => {
  refreshLicenseQuietly();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') return;
  if (message.type === 'OP_OPEN_STUDIO') {
    openStudio(Boolean(message.startPip))
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error && error.message || error) }));
    return true;
  }
  return undefined;
});

chrome.windows.onRemoved.addListener(async (windowId) => {
  try {
    const stored = await chrome.storage.session.get(STUDIO_WINDOW_KEY);
    if (stored[STUDIO_WINDOW_KEY] === windowId) {
      await chrome.storage.session.remove(STUDIO_WINDOW_KEY);
    }
  } catch (_) {
    /* session storage unavailable: nothing to clean up */
  }
});

chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-overlay') {
    toggleOverlayOnActiveTab().catch(() => {});
  } else if (command === 'open-studio') {
    openStudio(false).catch(() => {});
  }
});

async function getStudioWindowId() {
  try {
    const stored = await chrome.storage.session.get(STUDIO_WINDOW_KEY);
    return typeof stored[STUDIO_WINDOW_KEY] === 'number' ? stored[STUDIO_WINDOW_KEY] : null;
  } catch (_) {
    return null;
  }
}

async function openStudio(startPip) {
  const existingId = await getStudioWindowId();
  if (existingId !== null) {
    try {
      await chrome.windows.update(existingId, { focused: true, drawAttention: true });
      if (startPip) {
        chrome.runtime.sendMessage({ type: 'OP_STUDIO_FOCUS_PIP' }).catch(() => {});
      }
      return;
    } catch (_) {
      try { await chrome.storage.session.remove(STUDIO_WINDOW_KEY); } catch (_e) { /* ignore */ }
    }
  }

  const url = chrome.runtime.getURL('studio.html') + (startPip ? '?pip=1' : '');
  const win = await chrome.windows.create({
    url,
    type: 'popup',
    width: 482,
    height: 860,
    focused: true
  });
  if (win && typeof win.id === 'number') {
    try { await chrome.storage.session.set({ [STUDIO_WINDOW_KEY]: win.id }); } catch (_) { /* ignore */ }
  }
}

async function toggleOverlayOnActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || typeof tab.id !== 'number') return;

  let probe;
  try {
    [probe] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const op = window.__overprompter;
        if (!op) return 'none';
        if (op.getState().visible) {
          op.hide();
          return 'hidden';
        }
        op.show();
        return 'shown';
      }
    });
  } catch (_) {
    return; // restricted page (chrome://, Web Store, etc.)
  }

  if (probe && probe.result === 'none') {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['shared.js', 'license.js', 'prompter.js', 'content.js']
      });
    } catch (_) {
      /* restricted page: ignore */
    }
  }
}
