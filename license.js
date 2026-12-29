/*
 * OverPrompter — Gumroad Pro licensing.
 * No backend and no accounts: the license key is verified directly against
 * Gumroad's public license API and the result is cached in chrome.storage.local.
 *
 * Loaded by the service worker (importScripts), extension pages and content scripts.
 * Never embed a Gumroad access token here — license verification does not need one.
 */
(function (root) {
  'use strict';

  const core = root.OPCore;

  /* ───────────────────────── Configuration ─────────────────────────
   * Paste the two values from your Gumroad product before publishing:
   *   - Product ID:  Gumroad product → Content → License key block (also in the product URL settings)
   *   - Product URL: the public checkout link shown on your "Buy Pro" buttons
   */
  const GUMROAD_PRODUCT_ID = 'm0H28deIqoBqbFQ8ZV8xyg==';
  const GUMROAD_PRODUCT_URL = 'https://technojet.gumroad.com/l/OverPrompterPro';
  const PRO_PRICE = '$14.99';

  const VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';
  // Gumroad only tracks a "uses" counter (it has no per-device list). A key whose counter would
  // exceed this many activations is rejected; raise it if you want more headroom for lifetime buyers.
  const MAX_ACTIVATIONS = 3;
  const RECHECK_MS = 24 * 60 * 60 * 1000; // re-verify with Gumroad at most once a day
  const GRACE_MS = 14 * 24 * 60 * 60 * 1000; // keep Pro while offline for up to 14 days after the last good check

  function hasStorage() {
    return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  }

  function storageKey() {
    return core ? core.KEYS.license : 'op_license_v1';
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.key !== 'string' || !raw.key.trim()) return null;
    const checkedAt = Number(raw.checkedAt);
    const uses = Number(raw.uses);
    return {
      key: raw.key.trim(),
      active: raw.active === true,
      checkedAt: Number.isFinite(checkedAt) && checkedAt > 0 ? checkedAt : 0,
      uses: Number.isFinite(uses) && uses >= 0 ? Math.floor(uses) : 0,
      email: typeof raw.email === 'string' ? raw.email : '',
      productName: typeof raw.productName === 'string' ? raw.productName : '',
      reason: typeof raw.reason === 'string' ? raw.reason : ''
    };
  }

  // Pure: is this stored license state entitled to Pro right now?
  function isActive(state) {
    const s = normalizeState(state);
    return Boolean(s && s.active);
  }

  async function getState() {
    if (!hasStorage()) return null;
    try {
      const stored = await chrome.storage.local.get(storageKey());
      return normalizeState(stored[storageKey()]);
    } catch (_) {
      return null;
    }
  }

  async function writeState(next) {
    if (!hasStorage()) return;
    const current = await getState();
    if (current && next && JSON.stringify(current) === JSON.stringify(next)) return;
    if (!current && !next) return;
    if (next) {
      await chrome.storage.local.set({ [storageKey()]: next });
    } else {
      await chrome.storage.local.remove(storageKey());
    }
  }

  function isConfigured() {
    return typeof GUMROAD_PRODUCT_ID === 'string' && GUMROAD_PRODUCT_ID.trim().length > 0;
  }

  function getPurchaseUrl() {
    return typeof GUMROAD_PRODUCT_URL === 'string' ? GUMROAD_PRODUCT_URL.trim() : '';
  }

  async function verifyRequest(key, increment) {
    const body = new URLSearchParams();
    body.set('product_id', GUMROAD_PRODUCT_ID.trim());
    body.set('license_key', key);
    body.set('increment_uses_count', increment ? 'true' : 'false');

    let response;
    try {
      response = await fetch(VERIFY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });
    } catch (_) {
      return { ok: false, code: 'network' };
    }

    if (response.status === 404) return { ok: false, code: 'invalid' };
    if (!response.ok) return { ok: false, code: 'http', status: response.status };

    let data = null;
    try {
      data = await response.json();
    } catch (_) {
      return { ok: false, code: 'bad_response' };
    }
    if (!data || data.success !== true) return { ok: false, code: 'invalid' };

    const purchase = data.purchase && typeof data.purchase === 'object' ? data.purchase : {};
    if (purchase.refunded === true) return { ok: false, code: 'refunded' };
    if (purchase.chargebacked === true || purchase.disputed === true) return { ok: false, code: 'chargebacked' };
    if (purchase.subscription_ended_at) {
      const endedAt = Date.parse(purchase.subscription_ended_at);
      if (Number.isFinite(endedAt) && endedAt < Date.now()) return { ok: false, code: 'expired' };
    }

    const uses = Number(data.uses);
    return {
      ok: true,
      uses: Number.isFinite(uses) && uses >= 0 ? Math.floor(uses) : 0,
      email: typeof purchase.email === 'string' ? purchase.email : '',
      productName: typeof purchase.product_name === 'string' ? purchase.product_name : ''
    };
  }

  function errorResult(code) {
    switch (code) {
      case 'empty':
        return { ok: false, code, message: 'Paste your Gumroad license key first.' };
      case 'not_configured':
        return { ok: false, code, message: 'Licensing is not configured yet — add your Gumroad product ID in license.js.' };
      case 'network':
        return { ok: false, code, message: "Couldn't reach Gumroad. Check your connection and try again." };
      case 'invalid':
        return { ok: false, code, message: "That license key wasn't recognized. Check for typos and paste the key from your Gumroad receipt." };
      case 'refunded':
        return { ok: false, code, message: 'This license was refunded and is no longer active.' };
      case 'chargebacked':
        return { ok: false, code, message: 'This license was charged back or disputed and is no longer active.' };
      case 'expired':
        return { ok: false, code, message: 'This license has expired.' };
      case 'http':
        return { ok: false, code, message: 'Gumroad could not verify the key right now. Try again in a moment.' };
      case 'bad_response':
        return { ok: false, code, message: 'Gumroad returned an unexpected response. Try again in a moment.' };
      default:
        return { ok: false, code, message: "Couldn't verify that license key." };
    }
  }

  // Activate a key on this browser. Increments Gumroad's "uses" counter.
  async function activate(rawKey) {
    const key = String(rawKey == null ? '' : rawKey).trim();
    if (!key) return errorResult('empty');
    if (!isConfigured()) return errorResult('not_configured');

    const result = await verifyRequest(key, true);
    if (!result.ok) return errorResult(result.code);
    if (result.uses > MAX_ACTIVATIONS) {
      return {
        ok: false,
        code: 'limit',
        uses: result.uses,
        message: 'This key has reached its activation limit (' + MAX_ACTIVATIONS + ' browsers). Contact support and we will reset it for you.'
      };
    }

    const state = {
      key,
      active: true,
      checkedAt: Date.now(),
      uses: result.uses,
      email: result.email,
      productName: result.productName,
      reason: ''
    };
    await writeState(state);
    return { ok: true, code: 'activated', state };
  }

  // Forget the key on this browser. Does not touch Gumroad's uses counter.
  async function deactivate() {
    if (!hasStorage()) return { ok: true };
    try {
      await chrome.storage.local.remove(storageKey());
    } catch (_) { /* ignore */ }
    return { ok: true };
  }

  // Re-verify the stored key with Gumroad. `force` skips the once-a-day throttle.
  async function refresh(options) {
    const force = Boolean(options && options.force);
    const state = await getState();
    if (!state) return { ok: false, code: 'none', state: null };
    if (!isConfigured()) return { ok: true, code: 'not_configured', state, skipped: true };

    const now = Date.now();
    if (!force && state.checkedAt && now - state.checkedAt < RECHECK_MS) {
      return { ok: true, code: 'fresh', state, skipped: true };
    }

    const result = await verifyRequest(state.key, false);

    if (result.ok) {
      const next = Object.assign({}, state, {
        active: true,
        checkedAt: now,
        uses: result.uses,
        email: result.email || state.email,
        productName: result.productName || state.productName,
        reason: ''
      });
      await writeState(next);
      return { ok: true, code: 'verified', state: next };
    }

    if (result.code === 'invalid' || result.code === 'refunded' || result.code === 'chargebacked' || result.code === 'expired') {
      const next = Object.assign({}, state, {
        active: false,
        checkedAt: now,
        reason: result.code
      });
      await writeState(next);
      return { ok: false, code: result.code, state: next };
    }

    // Network / Gumroad hiccups: keep Pro during the grace window after the last good check.
    const lastGood = state.checkedAt || 0;
    if (now - lastGood > GRACE_MS) {
      const next = Object.assign({}, state, { active: false, reason: 'offline_expired' });
      await writeState(next);
      return { ok: false, code: 'offline_expired', state: next };
    }
    return { ok: true, code: 'offline_grace', state, skipped: true };
  }

  function refreshIfStale() {
    return refresh({ force: false }).catch(() => ({ ok: false, code: 'error' }));
  }

  function maskEmail(email) {
    const text = String(email || '').trim();
    if (!text || text.indexOf('@') < 1) return '';
    const parts = text.split('@');
    const name = parts[0];
    const domain = parts.slice(1).join('@');
    if (name.length <= 2) return name[0] + '***@' + domain;
    return name.slice(0, 2) + '***@' + domain;
  }

  function maskKey(key) {
    const text = String(key || '').trim();
    if (!text) return '';
    if (text.length <= 8) return '••••';
    return text.slice(0, 4) + '••••••' + text.slice(-4);
  }

  root.OPLicense = Object.freeze({
    PRODUCT_ID: GUMROAD_PRODUCT_ID,
    PRODUCT_URL: GUMROAD_PRODUCT_URL,
    PRO_PRICE,
    MAX_ACTIVATIONS,
    VERIFY_URL,
    isConfigured,
    getPurchaseUrl,
    normalizeState,
    isActive,
    getState,
    activate,
    deactivate,
    refresh,
    refreshIfStale,
    verifyRequest,
    maskEmail,
    maskKey
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
