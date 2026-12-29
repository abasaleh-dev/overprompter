/*
 * OverPrompter — mounts the shared prompter UI inside a Document Picture-in-Picture window.
 * All logic stays in the Studio opener window, which keeps the PiP window alive.
 */
(function (root) {
  'use strict';

  function isSupported() {
    return typeof root.documentPictureInPicture !== 'undefined' && typeof root.documentPictureInPicture.requestWindow === 'function';
  }

  async function mountPip(pipWin, adapters) {
    const core = root.OPCore;
    const ui = root.OPPrompter;
    if (!core || !ui) throw new Error('OverPrompter engine failed to load.');

    const doc = pipWin.document;
    doc.documentElement.lang = 'en';
    doc.documentElement.style.height = '100%';
    doc.documentElement.style.margin = '0';
    doc.documentElement.style.overflow = 'hidden';
    doc.documentElement.style.background = '#070b14';
    doc.title = 'OverPrompter';

    const link = doc.createElement('link');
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
      pipWin.setTimeout(done, 800);
    });

    doc.head.appendChild(link);
    doc.body.classList.add('op-pip');
    await cssReady;

    if (pipWin.closed) throw new Error('The floating window was closed.');

    const prompter = ui.create({
      doc,
      container: doc.body,
      mode: 'pip',
      adapters: {
        getScript: adapters.getScript,
        getSettings: adapters.getSettings,
        getCards: adapters.getCards,
        isPro: adapters.isPro,
        onSettingsChange: adapters.onSettingsChange,
        onOpenStudio: adapters.onOpenStudio,
        onRequestUpgrade: adapters.onRequestUpgrade,
        onRequestClose: adapters.onRequestClose
      }
    });

    prompter.show();
    return prompter;
  }

  root.OPPip = Object.freeze({ isSupported, mount: mountPip });
})(typeof globalThis !== 'undefined' ? globalThis : self);
