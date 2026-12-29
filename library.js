/*
 * OverPrompter — scripts & templates card (used by the popup and Studio).
 *  - Bundled starter templates from templates.json (one free, two Pro)
 *  - Saved script library + search/switch dropdown (Pro)
 *  - 1-click [VARIABLE] filler (Pro)
 */
(function (root) {
  'use strict';

  const core = root.OPCore;
  if (!core) return;

  const KEYS = core.KEYS;

  function el(doc, tagName, className, text) {
    const node = doc.createElement(tagName);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function normalizeTemplates(raw) {
    const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.templates) ? raw.templates : []);
    return list.filter((t) => t && typeof t === 'object' && typeof t.body === 'string').map((t, index) => ({
      id: typeof t.id === 'string' && t.id ? t.id : 'tpl_' + index,
      title: String(t.title || 'Template ' + (index + 1)),
      description: String(t.description || ''),
      pro: t.pro === true,
      body: t.body.replace(/\r\n/g, '\n')
    }));
  }

  function mount(container, options) {
    const opts = options || {};
    const doc = container.ownerDocument;

    let templates = [];
    let templatesLoaded = false;
    let templatesError = false;
    let scripts = [];
    let selectedId = null;
    let query = '';
    let confirmDeleteUntil = 0;
    let fillOpen = false;
    let fillSource = '';
    let fillInputs = [];
    let message = null;
    let messageTimer = null;
    let mounted = true;

    let renderedTemplatesPro = null;
    let renderedScriptsPro = null;
    let renderedFillPro = null;

    function pro() {
      return Boolean(opts.isPro && opts.isPro());
    }

    function upgrade(feature) {
      if (opts.onUpgrade) {
        try { opts.onUpgrade(feature || null); } catch (_) { /* ignore */ }
      }
    }

    function getScript() {
      return String(opts.getScript ? opts.getScript() : '');
    }

    function setScript(text) {
      if (opts.setScript) opts.setScript(String(text === undefined || text === null ? '' : text));
    }

    /* ───────────── Skeleton ───────────── */

    const card = el(doc, 'section', 'card lib-card');
    const head = el(doc, 'div', 'section-head');
    const label = el(doc, 'h2', 'label');
    label.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg><span>Scripts &amp; templates</span>';
    const badge = el(doc, 'span', 'pro-badge', 'FREE');
    head.appendChild(label);
    head.appendChild(badge);
    const msgEl = el(doc, 'div', 'lib-msg');
    msgEl.setAttribute('role', 'status');

    const tplBlock = el(doc, 'div', 'lib-block');
    const tplTitle = el(doc, 'div', 'lib-block-title', 'Starter templates');
    const tplList = el(doc, 'div', 'lib-templates');
    tplBlock.appendChild(tplTitle);
    tplBlock.appendChild(tplList);

    const scriptsBlock = el(doc, 'div', 'lib-block');
    const fillBlock = el(doc, 'div', 'lib-block lib-fill-block');

    card.appendChild(head);
    card.appendChild(msgEl);
    card.appendChild(tplBlock);
    card.appendChild(scriptsBlock);
    card.appendChild(fillBlock);
    container.appendChild(card);

    // Persistent "saved scripts" controls (Pro).
    let savedUI = null;
    let searchInput = null;
    let selectEl = null;
    let nameInput = null;
    let saveBtn = null;
    let newBtn = null;
    let deleteBtn = null;
    let savedMeta = null;

    function buildSavedUI() {
      const wrap = el(doc, 'div', 'lib-saved');
      const titleRow = el(doc, 'div', 'lib-block-title-row');
      const title = el(doc, 'div', 'lib-block-title', 'My scripts');
      savedMeta = el(doc, 'span', 'lib-meta', '0 saved');
      titleRow.appendChild(title);
      titleRow.appendChild(savedMeta);

      const searchRow = el(doc, 'div', 'lib-row');
      searchInput = el(doc, 'input', 'text-input lib-search');
      searchInput.type = 'search';
      searchInput.placeholder = 'Search saved scripts…';
      searchInput.setAttribute('aria-label', 'Search saved scripts');
      searchInput.value = query;
      searchInput.addEventListener('input', () => {
        query = searchInput.value;
        updateSelect();
      });

      selectEl = el(doc, 'select', 'text-input lib-select');
      selectEl.setAttribute('aria-label', 'Switch saved script');
      selectEl.addEventListener('change', onSelectScript);
      searchRow.appendChild(searchInput);
      searchRow.appendChild(selectEl);

      const nameRow = el(doc, 'div', 'lib-row');
      nameInput = el(doc, 'input', 'text-input lib-name');
      nameInput.type = 'text';
      nameInput.placeholder = 'Script name (e.g. Loom intro — Acme)';
      nameInput.maxLength = 80;
      nameInput.setAttribute('aria-label', 'Script name');
      nameRow.appendChild(nameInput);

      const btnRow = el(doc, 'div', 'lib-btn-row');
      saveBtn = el(doc, 'button', 'btn btn-primary btn-sm', 'Save as new');
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', onSaveScript);
      newBtn = el(doc, 'button', 'btn btn-secondary btn-sm', 'New');
      newBtn.type = 'button';
      newBtn.title = 'Start a new unsaved script';
      newBtn.addEventListener('click', onNewScript);
      deleteBtn = el(doc, 'button', 'btn btn-secondary btn-sm lib-delete', 'Delete');
      deleteBtn.type = 'button';
      deleteBtn.addEventListener('click', onDeleteScript);
      btnRow.appendChild(saveBtn);
      btnRow.appendChild(newBtn);
      btnRow.appendChild(deleteBtn);

      wrap.appendChild(titleRow);
      wrap.appendChild(searchRow);
      wrap.appendChild(nameRow);
      wrap.appendChild(btnRow);
      return wrap;
    }

    function setMessage(text, kind) {
      message = text ? { text, kind: kind || 'info' } : null;
      if (messageTimer !== null) {
        clearTimeout(messageTimer);
        messageTimer = null;
      }
      if (message) {
        messageTimer = setTimeout(() => {
          messageTimer = null;
          message = null;
          renderMessage();
        }, 6500);
      }
      renderMessage();
    }

    function renderMessage() {
      msgEl.textContent = message ? message.text : '';
      msgEl.className = 'lib-msg' + (message ? ' is-visible is-' + message.kind : '');
    }

    /* ───────────── Templates ───────────── */

    async function loadTemplates() {
      try {
        const response = await fetch(chrome.runtime.getURL('templates.json'), { cache: 'no-store' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        templates = normalizeTemplates(data);
        templatesError = false;
      } catch (_) {
        templates = [];
        templatesError = true;
      }
      templatesLoaded = true;
      renderTemplates();
    }

    function renderTemplates() {
      if (!mounted) return;
      const isPro = pro();
      renderedTemplatesPro = isPro;
      tplList.textContent = '';
      if (!templatesLoaded) {
        tplList.appendChild(el(doc, 'div', 'lib-empty', 'Loading templates…'));
        return;
      }
      if (templatesError || !templates.length) {
        tplList.appendChild(el(doc, 'div', 'lib-empty', "Couldn't load templates.json — reload the extension and try again."));
        return;
      }
      templates.forEach((tpl) => {
        const btn = el(doc, 'button', 'lib-template');
        btn.type = 'button';
        btn.dataset.templateId = tpl.id;
        const main = el(doc, 'span', 'lib-template-main');
        const titleLine = el(doc, 'span', 'lib-template-title');
        titleLine.appendChild(el(doc, 'span', null, tpl.title));
        if (tpl.pro) titleLine.appendChild(el(doc, 'span', 'pro-tag', 'PRO'));
        const desc = el(doc, 'span', 'lib-template-desc', tpl.description);
        const words = core.countWords(tpl.body);
        const meta = el(doc, 'span', 'lib-template-meta', words + ' words · ~' + core.formatTime(core.readSeconds(tpl.body, 140)) + ' at 140 wpm');
        main.appendChild(titleLine);
        if (tpl.description) main.appendChild(desc);
        main.appendChild(meta);
        const action = el(doc, 'span', 'lib-template-action' + (tpl.pro && !isPro ? ' is-locked' : ''), tpl.pro && !isPro ? 'Pro' : 'Use');
        btn.appendChild(main);
        btn.appendChild(action);
        btn.addEventListener('click', () => useTemplate(tpl));
        tplList.appendChild(btn);
      });
    }

    async function useTemplate(tpl) {
      if (tpl.pro && !pro()) {
        upgrade('Pro templates');
        return;
      }
      const current = getScript();
      let backedUp = false;
      if (current.trim() && current !== tpl.body && pro()) {
        const alreadySaved = scripts.some((item) => item.body === current);
        if (!alreadySaved) {
          scripts.unshift({
            id: core.makeId('scr'),
            name: 'Backup before "' + tpl.title + '"',
            body: current,
            updatedAt: Date.now()
          });
          await persistScripts();
          backedUp = true;
        }
      }
      selectedId = null;
      if (nameInput) nameInput.value = '';
      closeFill();
      setScript(tpl.body);
      renderScriptsBlock();
      renderFillBlock();
      setMessage('Loaded “' + tpl.title + '”' + (backedUp ? ' — your previous script was saved to My scripts.' : ''), 'ok');
    }

    /* ───────────── Saved scripts ───────────── */

    async function loadScripts() {
      let raw = [];
      try {
        const stored = await chrome.storage.local.get(KEYS.scripts);
        raw = stored[KEYS.scripts];
      } catch (_) {
        raw = [];
      }
      scripts = core.normalizeScripts(raw);
      renderScriptsBlock();
      renderFillBlock();
    }

    async function persistScripts() {
      try {
        await chrome.storage.local.set({ [KEYS.scripts]: scripts });
        return true;
      } catch (_) {
        setMessage("Couldn't save to local storage — check disk space and try again.", 'error');
        return false;
      }
    }

    function filteredScripts() {
      const q = query.trim().toLowerCase();
      if (!q) return scripts;
      return scripts.filter((item) => item.name.toLowerCase().includes(q) || item.body.toLowerCase().includes(q));
    }

    function updateSelect() {
      if (!selectEl) return;
      selectEl.textContent = '';
      const options = filteredScripts();
      const placeholder = el(doc, 'option', null, scripts.length ? (query.trim() ? 'No matches — clear search' : 'Select a saved script…') : 'No saved scripts yet');
      placeholder.value = '';
      selectEl.appendChild(placeholder);
      const addOption = (item) => {
        const option = el(doc, 'option', null, item.name + ' · ' + core.countWords(item.body) + 'w');
        option.value = item.id;
        selectEl.appendChild(option);
      };
      options.forEach(addOption);
      if (selectedId) {
        const selected = scripts.find((item) => item.id === selectedId);
        if (selected && !options.some((item) => item.id === selectedId)) addOption(selected);
      }
      selectEl.value = selectedId || '';
    }

    function updateSavedButtons() {
      if (!saveBtn) return;
      const confirming = Date.now() <= confirmDeleteUntil;
      saveBtn.textContent = selectedId ? 'Save changes' : 'Save as new';
      deleteBtn.disabled = !selectedId;
      deleteBtn.textContent = confirming ? 'Confirm delete' : 'Delete';
      deleteBtn.classList.toggle('is-confirming', confirming && Boolean(selectedId));
      savedMeta.textContent = scripts.length + ' saved';
    }

    function onSelectScript() {
      if (!selectEl) return;
      const id = selectEl.value;
      if (!id) {
        selectedId = null;
        if (nameInput) nameInput.value = '';
        updateSavedButtons();
        return;
      }
      const found = scripts.find((item) => item.id === id);
      if (!found) return;
      selectedId = found.id;
      if (nameInput) nameInput.value = found.name;
      closeFill();
      setScript(found.body);
      renderFillBlock();
      updateSavedButtons();
      setMessage('Loaded “' + found.name + '”.', 'ok');
    }

    async function onSaveScript() {
      if (!pro()) {
        upgrade('Saved script library');
        return;
      }
      const body = getScript();
      const typedName = nameInput ? nameInput.value.trim() : '';
      const existing = selectedId ? scripts.find((item) => item.id === selectedId) : null;
      const name = (typedName || (existing && existing.name) || 'Untitled script').slice(0, 80);
      if (nameInput) nameInput.value = name;
      if (existing) {
        existing.name = name;
        existing.body = body;
        existing.updatedAt = Date.now();
      } else {
        const created = { id: core.makeId('scr'), name, body, updatedAt: Date.now() };
        scripts.unshift(created);
        selectedId = created.id;
      }
      const ok = await persistScripts();
      updateSelect();
      updateSavedButtons();
      if (ok) setMessage('Saved “' + name + '”.', 'ok');
    }

    function onNewScript() {
      if (!pro()) {
        upgrade('Saved script library');
        return;
      }
      selectedId = null;
      confirmDeleteUntil = 0;
      if (nameInput) nameInput.value = '';
      updateSelect();
      updateSavedButtons();
      if (nameInput) {
        try { nameInput.focus(); } catch (_) { /* ignore */ }
      }
    }

    async function onDeleteScript() {
      if (!selectedId) return;
      const index = scripts.findIndex((item) => item.id === selectedId);
      if (index < 0) return;
      if (Date.now() > confirmDeleteUntil) {
        confirmDeleteUntil = Date.now() + 3500;
        updateSavedButtons();
        setMessage('Click “Confirm delete” to remove “' + scripts[index].name + '” from My scripts.', 'info');
        setTimeout(() => { if (mounted) updateSavedButtons(); }, 3600);
        return;
      }
      const removed = scripts[index];
      scripts.splice(index, 1);
      selectedId = null;
      confirmDeleteUntil = 0;
      if (nameInput) nameInput.value = '';
      await persistScripts();
      updateSelect();
      updateSavedButtons();
      setMessage('Deleted “' + removed.name + '” from My scripts.', 'info');
    }

    function renderScriptsBlock() {
      if (!mounted) return;
      const isPro = pro();
      badge.textContent = isPro ? 'PRO' : 'FREE';
      badge.classList.toggle('is-pro', isPro);

      if (renderedScriptsPro !== isPro) {
        renderedScriptsPro = isPro;
        scriptsBlock.textContent = '';
        if (isPro) {
          savedUI = buildSavedUI();
          scriptsBlock.appendChild(savedUI);
        } else {
          savedUI = null;
          const locked = el(doc, 'div', 'lib-locked');
          const title = el(doc, 'div', 'lib-locked-title');
          title.appendChild(el(doc, 'span', null, 'Saved scripts'));
          title.appendChild(el(doc, 'span', 'pro-tag', 'PRO'));
          const text = el(doc, 'p', 'lib-locked-text', 'Save and switch unlimited named scripts, with search across your library. The free plan keeps your one auto-saved script.');
          const btn = el(doc, 'button', 'btn btn-secondary btn-sm', 'Unlock Pro');
          btn.type = 'button';
          btn.addEventListener('click', () => upgrade('Saved script library'));
          locked.appendChild(title);
          locked.appendChild(text);
          locked.appendChild(btn);
          scriptsBlock.appendChild(locked);
        }
      }
      if (isPro && selectEl) {
        updateSelect();
        updateSavedButtons();
      }
      renderFillBlock();
    }

    /* ───────────── Variable filler ───────────── */

    function renderFillBlock() {
      if (!mounted) return;
      const isPro = pro();
      const vars = core.extractVariables(getScript());
      fillBlock.textContent = '';
      renderedFillPro = isPro;
      fillInputs = [];

      const headRow = el(doc, 'div', 'lib-fill-head');
      const fillBtn = el(doc, 'button', 'btn btn-secondary btn-sm lib-fill-btn');
      fillBtn.type = 'button';
      fillBtn.appendChild(el(doc, 'span', null, 'Fill Variables'));
      if (vars.length) fillBtn.appendChild(el(doc, 'span', 'lib-count', String(vars.length)));
      if (!isPro) fillBtn.appendChild(el(doc, 'span', 'pro-tag', 'PRO'));
      if (isPro && !vars.length) {
        fillBtn.disabled = true;
        fillBtn.title = 'No [BRACKETED PLACEHOLDERS] in the current script';
      } else if (isPro && fillOpen) {
        fillBtn.classList.add('is-active');
      }
      fillBtn.addEventListener('click', () => {
        if (!pro()) {
          upgrade('Variable Filler');
          return;
        }
        const currentVars = core.extractVariables(getScript());
        if (!currentVars.length) {
          setMessage('No [BRACKETED PLACEHOLDERS] found in the current script.', 'info');
          return;
        }
        if (fillOpen) {
          closeFill();
        } else {
          fillOpen = true;
          fillSource = getScript();
          renderFillBlock();
          if (fillInputs.length) {
            try { fillInputs[0].input.focus(); } catch (_) { /* ignore */ }
          }
        }
      });
      headRow.appendChild(fillBtn);
      const hint = isPro
        ? (vars.length ? vars.length + (vars.length === 1 ? ' placeholder' : ' placeholders') + ' detected' : 'No [BRACKETED PLACEHOLDERS] in this script')
        : 'Replace every [PLACEHOLDER] in one click.';
      headRow.appendChild(el(doc, 'span', 'lib-fill-hint', hint));
      fillBlock.appendChild(headRow);

      if (fillOpen && isPro && vars.length) {
        const panel = el(doc, 'div', 'lib-fill-panel');
        const title = el(doc, 'div', 'lib-fill-title', 'Fill in the blanks');
        const note = el(doc, 'p', 'lib-fill-note', 'Only this script is updated — your saved templates and library entries stay untouched.');
        panel.appendChild(title);
        panel.appendChild(note);
        const list = el(doc, 'div', 'lib-fill-list');
        vars.forEach((name) => {
          const field = el(doc, 'label', 'lib-fill-field');
          field.appendChild(el(doc, 'span', 'lib-fill-label', name));
          const input = el(doc, 'input', 'text-input lib-fill-input');
          input.type = 'text';
          input.placeholder = 'Type ' + name.toLowerCase() + '…';
          input.autocomplete = 'off';
          input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              applyFill();
            }
          });
          fillInputs.push({ label: name, input });
          field.appendChild(input);
          list.appendChild(field);
        });
        panel.appendChild(list);
        const actions = el(doc, 'div', 'lib-btn-row lib-fill-actions');
        const apply = el(doc, 'button', 'btn btn-primary btn-sm', 'Apply to script');
        apply.type = 'button';
        apply.addEventListener('click', applyFill);
        const cancel = el(doc, 'button', 'btn btn-secondary btn-sm', 'Cancel');
        cancel.type = 'button';
        cancel.addEventListener('click', closeFill);
        actions.appendChild(apply);
        actions.appendChild(cancel);
        panel.appendChild(actions);
        fillBlock.appendChild(panel);
      }
    }

    function applyFill() {
      const values = {};
      let filled = 0;
      fillInputs.forEach((item) => {
        const value = item.input.value;
        if (value && value.trim()) filled++;
        values[item.label] = value;
      });
      if (!filled) {
        setMessage('Type at least one value to fill.', 'info');
        return;
      }
      const before = getScript();
      const after = core.fillPlaceholders(before, values);
      closeFill();
      setScript(after);
      setMessage('Filled ' + filled + (filled === 1 ? ' placeholder' : ' placeholders') + ' in this script — saved templates are unchanged.', 'ok');
      if (opts.onScriptTransformed) {
        try { opts.onScriptTransformed(); } catch (_) { /* ignore */ }
      }
    }

    function closeFill() {
      if (!fillOpen) return;
      fillOpen = false;
      fillSource = '';
      fillInputs = [];
      renderFillBlock();
    }

    function syncScript() {
      if (!mounted) return;
      if (!fillOpen) renderFillBlock();
    }

    function refresh() {
      if (!mounted) return;
      if (renderedTemplatesPro !== pro()) renderTemplates();
      renderScriptsBlock();
      renderFillBlock();
    }

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (!mounted || areaName !== 'local') return;
      if (!changes[KEYS.scripts]) return;
      const incoming = core.normalizeScripts(changes[KEYS.scripts].newValue);
      if (JSON.stringify(incoming) === JSON.stringify(scripts)) return;
      scripts = incoming;
      if (selectedId && !scripts.some((item) => item.id === selectedId)) selectedId = null;
      if (renderedScriptsPro !== null) {
        updateSelect();
        updateSavedButtons();
      }
    });

    // Initial paint, then load async data.
    renderScriptsBlock();
    renderFillBlock();
    renderTemplates();
    loadTemplates();
    loadScripts();

    return {
      refresh,
      syncScript,
      closeFill
    };
  }

  root.OPLibrary = Object.freeze({ mount });
})(typeof globalThis !== 'undefined' ? globalThis : self);
