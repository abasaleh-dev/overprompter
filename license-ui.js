/*
 * OverPrompter — Pro license card UI (used by the popup and Studio).
 * Wraps OPLicense with a small self-contained card: paste key, activate, buy, deactivate.
 */
(function (root) {
  'use strict';

  const core = root.OPCore;
  const lic = root.OPLicense;
  if (!core || !lic) return;

  const KEY = core.KEYS.license;

  function el(doc, tagName, className, text) {
    const node = doc.createElement(tagName);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function reasonText(reason) {
    switch (reason) {
      case 'refunded':
        return 'This license was refunded and is no longer active.';
      case 'chargebacked':
        return 'This license was charged back or disputed and is no longer active.';
      case 'expired':
        return 'This license has expired.';
      case 'invalid':
        return 'This license key is no longer valid on Gumroad.';
      case 'offline_expired':
        return "Pro couldn't be re-verified for over 14 days offline, so it's paused. Reconnect to the internet and try again.";
      default:
        return 'This license is not active.';
    }
  }

  function openPurchase() {
    const url = lic.getPurchaseUrl();
    if (!url) return false;
    try {
      if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
        chrome.tabs.create({ url });
      } else {
        window.open(url, '_blank', 'noopener');
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function mount(container, options) {
    const opts = options || {};
    const doc = container.ownerDocument;
    let state = null;
    let lastPro = false;
    let message = null; // { text, kind: 'info' | 'ok' | 'error' }
    let busy = false;
    let keyDraft = '';
    let mounted = true;
    let justActivated = false;

    const card = el(doc, 'section', 'card license-card');
    const head = el(doc, 'div', 'section-head');
    const label = el(doc, 'h2', 'label');
    label.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.4-2.9 7.6-7 9.5-4.1-1.9-7-5.1-7-9.5V6z"/><path d="M9 12l2.1 2.1L15.2 10"/></svg><span>Pro license</span>';
    const badge = el(doc, 'span', 'pro-badge', 'FREE');
    head.appendChild(label);
    head.appendChild(badge);
    const body = el(doc, 'div', 'license-body');
    card.appendChild(head);
    card.appendChild(body);
    container.appendChild(card);

    let keyInput = null;
    let activateBtn = null;

    function setMessage(text, kind) {
      message = text ? { text, kind: kind || 'info' } : null;
      render();
    }

    function handleProChange(pro) {
      lastPro = pro;
      if (opts.onProChange) {
        try { opts.onProChange(pro); } catch (_) { /* ignore */ }
      }
    }

    async function sync() {
      if (!mounted) return;
      state = await lic.getState();
      const pro = lic.isActive(state);
      if (pro !== lastPro) handleProChange(pro);
      render();
    }

    async function doActivate() {
      if (busy) return;
      const key = keyInput ? keyInput.value.trim() : keyDraft;
      if (!key) {
        setMessage('Paste your Gumroad license key first.', 'error');
        return;
      }
      busy = true;
      message = { text: 'Checking your key with Gumroad…', kind: 'info' };
      render();
      let result;
      try {
        result = await lic.activate(key);
      } catch (error) {
        result = { ok: false, message: "Couldn't verify that license key right now." };
      }
      busy = false;
      if (result && result.ok) {
        state = result.state || (await lic.getState());
        keyDraft = '';
        message = null;
        justActivated = true;
        const pro = lic.isActive(state);
        if (pro !== lastPro) handleProChange(pro);
        render();
      } else {
        const text = (result && result.message) || "Couldn't verify that license key.";
        setMessage(text, 'error');
      }
    }

    async function doDeactivate() {
      if (busy) return;
      busy = true;
      render();
      try { await lic.deactivate(); } catch (_) { /* ignore */ }
      busy = false;
      state = null;
      justActivated = false;
      if (lastPro) handleProChange(false);
      setMessage('License removed from this browser. You can paste it again anytime.', 'info');
    }

    function renderFree(docBody, revoked) {
      if (revoked) {
        const warning = el(doc, 'div', 'license-warning', reasonText(state.reason));
        docBody.appendChild(warning);
      } else {
        const text = el(doc, 'p', 'license-text', 'Unlock unlimited saved scripts, Pro templates, Voice-Pause scrolling, Cue Cards and Target-Time pacing. One-time purchase, yours forever.');
        docBody.appendChild(text);
      }

      const form = el(doc, 'div', 'license-form');
      keyInput = el(doc, 'input', 'text-input');
      keyInput.type = 'text';
      keyInput.placeholder = 'Paste your Gumroad license key';
      keyInput.autocomplete = 'off';
      keyInput.spellcheck = false;
      keyInput.setAttribute('aria-label', 'Gumroad license key');
      keyInput.value = keyDraft;
      keyInput.disabled = busy;
      keyInput.addEventListener('input', () => { keyDraft = keyInput.value; });
      keyInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          doActivate();
        }
      });
      activateBtn = el(doc, 'button', 'btn btn-primary btn-sm' + (busy ? ' loading' : ''), busy ? 'Checking…' : 'Activate');
      activateBtn.type = 'button';
      activateBtn.disabled = busy;
      activateBtn.addEventListener('click', doActivate);
      form.appendChild(keyInput);
      form.appendChild(activateBtn);
      docBody.appendChild(form);

      const actions = el(doc, 'div', 'license-actions');
      const buy = el(doc, 'button', 'btn btn-secondary btn-sm', 'Buy Pro — ' + lic.PRO_PRICE);
      buy.type = 'button';
      buy.disabled = busy;
      buy.addEventListener('click', () => {
        if (!openPurchase()) {
          setMessage('Add your Gumroad product link in license.js before sharing the Buy button.', 'error');
        }
      });
      const hint = el(doc, 'span', 'license-hint', 'Already bought? Paste the key from your Gumroad receipt and press Activate.');
      actions.appendChild(buy);
      actions.appendChild(hint);
      docBody.appendChild(actions);

      if (!lic.isConfigured()) {
        docBody.appendChild(el(doc, 'p', 'license-dev-note', 'Developer note: set GUMROAD_PRODUCT_ID and GUMROAD_PRODUCT_URL at the top of license.js to enable key checks and checkout.'));
      }
    }

    function renderActive(docBody) {
      const row = el(doc, 'div', 'license-active-row');
      const dot = el(doc, 'span', 'status-dot is-live');
      const copy = el(doc, 'div', 'license-active-copy');
      const title = el(doc, 'div', 'license-title', justActivated ? 'Pro unlocked — thank you!' : 'Pro is active on this device');
      const maskedEmail = lic.maskEmail(state.email);
      const parts = [];
      if (maskedEmail) parts.push('Licensed to ' + maskedEmail);
      if (state.key) parts.push('Key ' + lic.maskKey(state.key));
      if (state.checkedAt) {
        try {
          parts.push('Checked ' + new Date(state.checkedAt).toLocaleDateString());
        } catch (_) { /* ignore */ }
      }
      const sub = el(doc, 'div', 'license-sub', parts.join(' · ') || 'Lifetime license');
      copy.appendChild(title);
      copy.appendChild(sub);
      row.appendChild(dot);
      row.appendChild(copy);
      docBody.appendChild(row);

      const actions = el(doc, 'div', 'license-actions');
      const off = el(doc, 'button', 'btn btn-secondary btn-sm', busy ? 'Removing…' : 'Deactivate this device');
      off.type = 'button';
      off.disabled = busy;
      off.addEventListener('click', doDeactivate);
      actions.appendChild(off);
      actions.appendChild(el(doc, 'span', 'license-hint', 'Keeps your Pro features locked to this browser until you remove the license.'));
      docBody.appendChild(actions);
    }

    function render() {
      const pro = lic.isActive(state);
      body.textContent = '';
      keyInput = null;
      activateBtn = null;
      badge.textContent = pro ? 'PRO' : 'FREE';
      badge.classList.toggle('is-pro', pro);

      if (pro) {
        renderActive(body);
      } else {
        renderFree(body, Boolean(state && state.key && state.reason));
      }

      if (message) {
        const msg = el(doc, 'div', 'license-msg is-' + (message.kind || 'info'), message.text);
        msg.setAttribute('role', 'status');
        body.appendChild(msg);
      }
    }

    async function refresh() {
      await sync();
    }

    function focusKey() {
      if (keyInput && typeof keyInput.focus === 'function') {
        try { keyInput.focus(); } catch (_) { /* ignore */ }
        try { keyInput.select(); } catch (_) { /* ignore */ }
      }
    }

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (!mounted || areaName !== 'local') return;
      if (!changes[KEY]) return;
      state = lic.normalizeState(changes[KEY].newValue);
      const pro = lic.isActive(state);
      if (pro !== lastPro) handleProChange(pro);
      render();
    });

    render();
    sync().then(() => {
      if (state && state.key) {
        lic.refreshIfStale().then(() => sync()).catch(() => {});
      }
    });

    return {
      refresh,
      focusKey,
      getState: () => state
    };
  }

  root.OPLicenseUI = Object.freeze({ mount, openPurchase });
})(typeof globalThis !== 'undefined' ? globalThis : self);
