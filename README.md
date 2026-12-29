# OverPrompter — Transparent Teleprompter

A Manifest V3 Chrome extension that puts a transparent teleprompter on top of your screen while you record videos, run demos, present, or join calls — with Loom, Zoom, Google Meet, Microsoft Teams, OBS, Riverside, Tella, ScreenPal, or any other desktop app.

No build step, no backend, no accounts. Your scripts, settings, cue cards and microphone level analysis stay on your device. The only network request the extension can ever make is the Gumroad license check when you choose to activate or renew an OverPrompter Pro key.

## Two modes, because “on top” means two different things

| Mode | What it is | Transparency | Best for |
| --- | --- | --- | --- |
| **Transparent page overlay** | Injected into the current tab, sits above the page DOM | **Truly see-through** (background opacity 0–100%, default 30%) | Reading while sharing a single window (e.g. slides), camera-only recordings, webinars, and seeing the page behind the words |
| **Always-on-top floating window** | Chrome Document Picture-in-Picture window, floats above other desktop apps | Opaque window with an adjustable dark shade (Chrome does not allow a see-through PiP window) | Reading while using another app, presenting, or recording |

Both modes share the same script, speed, font size, mirror, alignment and Pro features.

## Free vs Pro (v1.1)

Everything from v1.0 — the transparent overlay, the always-on-top window, mirror modes, tuning, auto-hide controls and keyboard shortcuts — is still free. v1.1 adds features aimed at 2-minute intro videos and live interviews:

| Feature | Free | Pro ($14.99 one-time) |
| --- | --- | --- |
| Transparent page overlay + always-on-top floating window | ✓ | ✓ |
| Speed, text size, background, read line, mirror, alignment, auto-hide | ✓ | ✓ |
| **Webcam-Snap preset** — one click locks a high-contrast strip under your webcam | ✓ | ✓ |
| **One-key retake (`R`)** — back to the top + a clean 3-2-1 countdown before scrolling | ✓ | ✓ |
| Starter templates — *2-Minute Job Application Intro*, *60-Second Product Demo* | ✓ | ✓ |
| Starter templates — *Upwork / Freelance Proposal Pitch*, *Founder / Freelancer Profile Intro*, *Personalized Sales / Agency Pitch*, *YouTube / Course Video Hook & Outline* | — | ✓ |
| **Practice Stage (Playground)** — offline sandbox with Presentation Deck, Live Interview & Intro scenes + optional local camera mirror | ✓ | ✓ |
| **Practice Stage Record & Instant Playback** — record camera + voice locally, review takes instantly, download `.webm` | — | ✓ |
| **Local Voice-Pause** — scrolls only while you speak; pauses on silence | — | ✓ |
| **Interview Cue Cards mode** — up to 10 short Q&A cards, `Alt+1`…`Alt+9`, pill tabs | — | ✓ |
| **Target-Time Auto-Pacer** — 1:00 / 2:00 / 3:00 / custom, live WPM, green → yellow → red bar | — | ✓ |
| **Saved scripts** — named scripts with search and one-click switching | One auto-saved script | Unlimited |
| **`[VARIABLE]` Filler** — fill every placeholder in the current script in one click | — | ✓ |

Pro is a lifetime license key sold through Gumroad (no subscription, no account). One key can be activated on up to 3 browsers. When Pro is not active, Pro-only settings quietly fall back to their free values; your saved scripts and cue cards are kept on the device.

### Read this first: whatever is on the captured screen is in the recording

OverPrompter puts your script **on your screen**; it is not a hidden-from-capture teleprompter. Know where your script will appear:

- **Transparent page overlay** — it lives in the tab, so tab, window, and full-screen recordings of that tab **include the overlay**. To keep the script out of a video, record **camera-only**, or share/capture a **different window** (for example the slide deck) than the Chrome window showing the overlay. A single-window share or window-targeted capture does not include other windows that float above it.
- **Always-on-top floating window** — it is a separate window: full-screen recordings include it, while a tab or single-window capture of another window leaves it out. You can also use it purely as a reading aid on calls where you are not sharing your screen.
- Chrome extensions cannot exclude a window from OS-level screen capture. If you need a teleprompter that is invisible during full-screen capture, that requires a desktop companion app rather than a browser extension alone.

### How to use it while recording

- **On a call, sharing one window:** join the call in Chrome, open OverPrompter and click **Show transparent overlay**, then drag it just under your webcam. Share the slide deck or app window (not your entire screen) and the overlay stays on your screen only.
- **Recording camera-only:** show the overlay on any page, then choose your recorder's **camera-only** mode (Loom, for example, has **Camera only**). Only the webcam is recorded, so you can read the scrolling script while looking near the lens.
- **Reading across desktop apps or during a whole-screen recording:** click **Always-on-top floating window** in the popup. In the Studio window that opens, click **Start floating overlay**. Keep Studio open while you use it (closing it closes the floating window). A full-screen recording will include the floating window.

## Install (unpacked, Chrome / Edge 116+)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select this folder (`F:\AI Projects\teleprompter`).
4. Pin **OverPrompter** to the toolbar.
5. Optional: open `chrome://extensions` → OverPrompter → **Details** and enable **Allow access to file URLs** if you want the overlay on local `file://` pages.

On first install, a short welcome script is loaded so you can try it immediately. Replace it with your own.

## Using it

### 1. Write your script

Click the OverPrompter icon and type or paste your script. It saves automatically and syncs to any open overlay instantly. Separate paragraphs with a blank line.

The header shows word count and estimated read time at your chosen WPM.

### 2. Show the transparent overlay

Click **Show transparent overlay**.

- **Drag** the top bar to move it.
- **Drag the bottom-right corner** to resize it.
- **Click the text area** or press `Space` to start or pause.
- **Tune** (slider icon or `T`) opens background opacity, text size, reading speed, reading-line position, mirror, alignment, and auto-hide settings.
- When playing, the top bar fades away after 2 seconds of no pointer movement over the overlay, leaving just the words (and whatever background opacity you picked). Move the pointer over the overlay to bring the controls back.
- The button in the popup changes to **Hide overlay on this page** while it is showing. The overlay is removed automatically when you navigate or reload the page; click the button again on the new page.

### 3. Float above other apps

In the popup click **Always-on-top floating window**. This opens **OverPrompter Studio** and highlights the **Start floating overlay** button. Click it (or press `Enter`) and a compact always-on-top teleprompter window appears.

- The floating window has the same controls, tune drawer, and settings as the page overlay.
- It stays on top of other windows until you close it with its `×` button, the PiP window's own close button, or **Close floating overlay** in Studio.
- Studio must stay open — Chrome ties a Document PiP window's lifetime to the page that opened it.
- In the floating window, `Background` adjusts how dark the opaque card is; it cannot reveal the desktop behind the window.

### 4. Webcam-Snap (Free)

Click the **camera button** in the overlay's top bar (or **Webcam-Snap** in Studio) to turn the prompter into a narrow, high-contrast strip for reading while looking straight at your webcam:

- Page overlay: the strip becomes 680 × 196 px, centred at the very top of the page (just under the webcam lens), with a 94% opaque dark background, 50% reading line and 26 px text. Dragging from the grip is disabled — the strip stays put; you can still resize it from the corner and it stays centred.
- Floating window: the same high-contrast look is applied; move the window under your webcam once and Chrome remembers its position.
- Click the camera button again to turn it off. The overlay returns to the position, size and appearance it had before Snap was enabled. Settings such as speed, target time or Voice-Pause that you changed while snapped are kept.

### 5. One-key retake — `R` (Free)

Press `R` while the overlay or floating window is open to retake a take:

- The script jumps back to the very top, a large **3 · 2 · 1** countdown appears in the centre, and scrolling starts cleanly when it reaches zero. Your elapsed time and pacing bar reset too.
- `Space` during the countdown cancels it and pauses at the top; press `Space` again to play normally.
- `R` works whether the teleprompter was playing, paused or had reached the end.

### 6. Starter templates, saved scripts and Variable Filler

The **Scripts & templates** card in the popup and Studio contains:

- **Starter templates** (`templates.json`) — three fill-in-the-blank scripts sized for about two minutes at 135 WPM:
  - *2-Minute Job Application Intro* (Free)
  - *Upwork / Freelance Proposal Pitch* (Pro)
  - *Founder / Freelancer Profile Intro* (Pro)
  Click a template to load it into the script editor. On Pro, your previous script is backed up to **My scripts** first if it is not already saved there. Templates themselves are never modified.
- **My scripts** (Pro) — save the current script under a name, search by name or content, switch scripts from the dropdown, **Save changes** to update the selected script, start a **New** unsaved script, or delete with a two-click confirmation. On Free, the current script is still saved automatically as your single working script.
- **Fill Variables** (Pro) — any `[BRACKETED PLACEHOLDER]` in the current script (1–80 characters, single line, case-insensitive matching) is detected and counted. Click **Fill Variables**, type values for the ones you want, and press **Apply to script** (or `Enter`). Every occurrence of each filled placeholder is replaced in the current script in one click; empty fields are left as placeholders. Saved library entries and the bundled templates are not changed.

### 7. Cue Cards mode — interview notes (Pro)

Cue Cards mode shows one short card of talking points at a time instead of a scrolling script — built for live interviews and call prep.

- Switch with **Presentation mode → Scroll mode / Cue Cards mode** in Studio, or the **Mode** chip in the overlay's tune drawer (`T`).
- Studio's cards editor holds up to 10 cards (5–10 short, glanceable cards work best). Each card has a title, a numbered `Alt+N` badge and talking points — lines starting with `-`, `*` or `•` render as bullets. Six interview starters are pre-filled on first install; edit, remove or add cards as needed.
- In the overlay or floating window, click a **pill tab** at the top or press `Alt+1` … `Alt+9` to jump straight to cards 1–9; use `←`/`→` to step through cards, including a tenth card. The bottom bar fills to show which card you are on, and card edits sync live to any open overlay or floating window.
- `Space` does not scroll in Cue Cards mode; it shows a reminder of the `Alt+1–9` / arrow shortcuts. Voice-Pause rests while Cue Cards mode is showing.

### 8. Voice-Pause — smart auto-scroll (Pro)

Voice-Pause scrolls the script **only while you are speaking**, pauses automatically after about half a second of silence (breathing, thinking, ad-libbing) and resumes the instant you talk again.

- Turn it on with the **microphone button** in the overlay bar, the **Voice-pause** chip in the tune drawer, or the **Voice-Pause scrolling** toggle in Studio. Sensitivity (0–100%) is adjustable in Studio or the tune drawer, and a small **mic dot** pulses with your voice level.
- The microphone is requested **only** when you explicitly switch Voice-Pause on (never on install, never in the background). If you deny permission, Voice-Pause switches itself off and explains why.
- Audio is analysed in memory with the Web Audio `AnalyserNode` (loudness only). Nothing is recorded, saved or sent anywhere; turning Voice-Pause off, hiding the overlay or closing the floating window stops the microphone track and releases the audio context.
- While Voice-Pause is on but the microphone is still starting up, the script waits rather than scrolling ahead.
- Some sites block microphone access for content scripts through Permissions-Policy. If the overlay reports that the microphone is unavailable there, use the **floating window** (it runs on the extension's own origin and is not subject to the page's policy).

### 9. Target-Time Auto-Pacer (Pro)

Tell OverPrompter how long the script should take and it sets the exact reading speed for you:

- In Studio's **Target-Time Auto-Pacer** card (or the tune drawer's Target section), pick **1:00**, **2:00**, **3:00** or type a custom duration such as `1:30`, `90s` or `2m`. The minimum target is 5 seconds.
- WPM is calculated from the current script's word count and clamped to the 60–320 WPM range. If the requested time would need a speed outside that range, the closest allowed WPM is used and a notice explains the cap.
- While playing, the **progress bar** along the bottom edge tracks elapsed time against the target: green normally, **yellow for the last 20%**, and **red once you pass the target time** (it keeps filling red until the script ends). Without a target it stays the normal progress indicator. In Cue Cards mode it shows card position instead.

### 10. Activating OverPrompter Pro (Gumroad license)

- Open Studio or the popup, scroll to the **Pro license** card, paste the license key from your Gumroad receipt or confirmation email, and click **Activate** (or press `Enter`).
- The key is verified directly with Gumroad's license API (`POST https://api.gumroad.com/v2/licenses/verify`), then cached in `chrome.storage.local`. The card shows a masked email, masked key and the last check date. The plan pill in Studio changes from **Free** to **Pro** and all Pro controls unlock instantly in every open overlay.
- The extension re-checks a stored key at most once every 24 hours (on browser start or the next time a license card is opened). If Gumroad reports the purchase as refunded, charged back or expired, Pro is locked again. If you are offline, Pro keeps working for up to 14 days after the last successful check; reconnect and the check runs again automatically.
- **Deactivate this device** removes the key from this browser. **Buy Pro** opens the Gumroad product page. Gift purchases simply use the key from the receipt.
- Clicking a locked Pro control shows an upgrade notice; in the page overlay or floating window it also opens (or focuses) Studio, where the Pro license card lives.

### Keyboard shortcuts

These work while the page overlay is open in the active tab, or while the floating window has focus:

| Key | Action |
| --- | --- |
| `Space` | Play / pause (during a retake countdown: cancel and pause) |
| `R` | Retake: back to the top, 3-second countdown, then play |
| `Alt+1` … `Alt+9` | Cue Cards mode: jump to card 1–9 |
| `←` / `→` | Cue Cards mode: previous / next card |
| `↑` / `↓` | Speed +10 / −10 WPM |
| `+` / `−` | Text size +2 / −2 px |
| `M` | Toggle horizontal mirror |
| `T` | Open / close the tune drawer |
| `Esc` | Close tune drawer, then hide the overlay / close floating window |

Shortcuts are ignored while you are typing in a text field, textarea, or contenteditable area (including the script editor). Clicking a tune slider focuses it so arrow keys adjust that slider (in Cue Cards mode `←`/`→` step cards, so drag the sliders or scroll the script instead); click the text area to return focus to shortcuts.

There are also browser-level shortcuts (change them at `chrome://extensions/shortcuts`):

- `Alt+Shift+L` — show/hide the overlay on the current tab
- `Alt+Shift+O` — open Studio

Chrome reserves some shortcut combinations (for example `Alt+Shift+P`), which is why `Alt+Shift+L` is the suggested key. If your copy did not pick up a shortcut — for example because another extension already uses it — assign it manually at `chrome://extensions/shortcuts`.

Global shortcuts do not exist for pausing while another desktop app has focus (Chrome extensions cannot register those without much broader permissions); click the floating window to focus it, or use your recorder's own pause control.

### Mirror modes

- **Mirror ↔** flips the text horizontally — use it with a beam-splitter teleprompter glass.
- **Mirror ↕** flips vertically; the scroll direction mirrors with it.

## Settings

| Setting | Range | Notes |
| --- | --- | --- |
| Reading speed | 60–320 WPM | Scroll speed is derived from your script length and the chosen WPM, so pace stays consistent across fonts and window sizes |
| Text size | 20–96 px | Large, high-contrast type with a dark text shadow |
| Background | 0–100% | Page overlay: 0% is fully transparent. PiP: adjusts the dark tint of the opaque card |
| Read line | 20–60% | Vertical position of the guide line the words scroll up to |
| Alignment | Center / Left | |
| Auto-hide controls | On / Off | While playing, hides the top bar after 2 s of no pointer movement over the overlay |
| Page geometry | — | Position and size of the page overlay are remembered |
| Webcam-Snap | On / Off (Free) | Locks the strip at top-centre with a high-contrast look; turning it off restores the previous geometry and look |
| Presentation mode | Scroll / Cue Cards (Pro) | Scroll reads the script top to bottom; Cue Cards shows one card at a time |
| Target time | Off, 1:00, 2:00, 3:00 or custom `m:ss` (Pro) | Sets the WPM needed to finish the current script on time; drives the colour-coded progress bar |
| Voice-Pause | On / Off (Pro) | Scrolls only while microphone loudness stays above the threshold (≈500 ms silence buffer) |
| Voice sensitivity | 0–100% (Pro) | Lower = needs louder speech to scroll; higher = picks up quieter speech. Default 60% |

The overlay, Studio, and popup all read/write the same `chrome.storage.local` keys, so changes made in one place appear in the others immediately. The Pro controls (Voice-Pause, Cue Cards mode, target-time pacing, unlimited saved scripts, Variable Filler and the two Pro templates) unlock only while a license is active. When Pro is not active, `voicePause`, `mode` and `targetSeconds` fall back to their free values; cue cards and saved scripts remain stored on the device so they come back if Pro is re-activated.

## Recording checklist

1. Paste your script and set a comfortable WPM (most people start around 140–160).
2. Decide how you want your script to appear on screen, and how your recorder captures:
   - Camera-only recording → page overlay (screen is not recorded, so the script stays out of the video).
   - Sharing a single window on a call or recording a specific window → page overlay in Chrome, share/capture the other window.
   - Reading while using desktop apps, or a full-screen recording where the script on screen is fine → floating window + keep Studio open.
3. Move the overlay near your webcam — or click the camera button for **Webcam-Snap**, which parks a high-contrast strip at the top centre — so your eyes stay close to the lens. Use vertical mirror if you use a physical beam-splitter.
4. Optional: set a **target time** (1:00 / 2:00 / 3:00) so WPM and the colour-coded bar keep you on schedule, or turn on **Voice-Pause** so scrolling follows your voice.
5. For interviews, switch to **Cue Cards mode**, fill in 5–10 short cards in Studio, and practise jumping between them with `Alt+1`…`Alt+9`.
6. Start the teleprompter, then start your recording. If your recorder shows a countdown, press `R` for a new 3-2-1 take — the script resets and waits for you.
7. Check what your recorder is capturing: a full-screen capture includes any overlay on screen; a single-window or camera-only capture does not.
8. Don't navigate or close Studio while using the overlay. In-page overlays are removed on page navigation; floating windows close when Studio closes.

## Permissions and privacy

- `storage` — saves your script, display settings, cue cards, saved scripts, license state and window geometry in `chrome.storage.local` on your device.
- `activeTab` + `scripting` — lets the popup (and the `Alt+Shift+L` command) inject the overlay into the current tab only when you invoke OverPrompter. No broad host permissions are requested for web pages, so the extension has no access to your browsing until you click it or press the shortcut.
- `https://api.gumroad.com/*` (host permission) — used **only** for Pro license verification. When you click **Activate** (or a stored key is due for its daily re-check), the extension sends a form POST to `https://api.gumroad.com/v2/licenses/verify` containing your Gumroad product ID, the license key you entered and whether to increment the activation counter. Gumroad returns whether the purchase is valid/refunded/charged back, the activation count, and the buyer email used to show “Licensed to …”. Nothing is sent anywhere else; there is no OverPrompter server.
- **Microphone** — requested through the browser's permission prompt only when you explicitly turn Voice-Pause on. Audio is analysed locally in memory with the Web Audio API to measure loudness; it is never recorded, stored or transmitted, and the microphone is released when Voice-Pause is turned off, the overlay is hidden or the floating window closes.
- No analytics, no trackers, no ads, no remote code. Apart from the Gumroad license check described above, the extension makes no network requests.

## Chrome limitations to know

- Extensions cannot draw on `chrome://` pages, the New Tab page, `chrome://extensions`, the Chrome Web Store, or other browser-internal surfaces. The popup explains this when it detects such a tab.
- Local `file://` pages need **Allow access to file URLs** enabled; browser PDFs and some protected pages may refuse injection.
- The page overlay is a fixed-position element with the highest `z-index`, so it sits above normal page content and most site widgets. If a site enters true fullscreen mode (for example a fullscreen video player or a slide deck presented fullscreen), the browser shows only the fullscreen element and can cover the overlay. Exit fullscreen or use the floating window.
- Like any extension that draws on the page, the overlay shares the tab with the site: text fields, buttons, and page shortcuts still work normally underneath, but the overlay's own keyboard shortcuts (`Space`, `R`, `Alt+1`–`Alt+9`, `↑`, `↓`, `M`, `T`, `Esc`; `←`/`→` in Cue Cards mode) are captured while the overlay is open, except when you are typing in a text field.
- The overlay is removed on navigation/reload (press the shortcut or use the popup again). The floating window survives navigating other tabs as long as Studio remains open.
- Document Picture-in-Picture requires Chrome/Edge 116+ on desktop. On unsupported browsers, the popup's page overlay still works and Studio shows a clear notice instead of the floating button.
- Chrome does not support transparent or click-through Picture-in-Picture windows, so the floating mode uses an opaque dark card.
- A Chrome extension cannot hide a window from OS-level screen capture, so the overlay or floating window appears in any recording that captures the screen it is on.
- Microphone access from the page overlay is subject to the website's Permissions-Policy (some sites forbid it for embedded scripts). Voice-Pause in the floating window runs on the extension's own origin and is not affected by the page's policy.
- Why a host permission is declared: Gumroad license verification is the only feature that talks to a server, and the permission is deliberately scoped to `https://api.gumroad.com/*` (not all websites). The product ID in `license.js` is a public identifier, not a secret; no Gumroad access token is stored in the extension.

## Project files

| File | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest, icons, permissions (`storage`, `scripting`, `activeTab`, Gumroad host permission), commands |
| `shared.js` | Storage keys, defaults, Pro limits, validation, word count / read time, target-WPM, placeholder extraction/fill helpers |
| `license.js` | Gumroad license verification, local license state, 24-hour re-check, 14-day offline grace. **Contains the two constants to configure** |
| `license-ui.js` | Pro license card UI (activate, buy, deactivate, masked license details) used by popup and Studio |
| `library.js` | Scripts & templates UI: starter templates, saved-script library with search, Variable Filler |
| `templates.json` | Bundled starter templates (`job-intro` free; `upwork-pitch`, `founder-profile` Pro) |
| `background.js` | First-run seeding (script, settings, cue cards), Studio launcher, keyboard commands, quiet license refresh |
| `prompter.js` | Shared teleprompter engine: rendering, scrolling, pacing, retake countdown, Webcam-Snap, Voice-Pause, Cue Cards, drag/resize, keyboard, tune drawer |
| `overlay.css` | Shared overlay + PiP styling (injected in a Shadow DOM for pages, linked into the PiP document) |
| `content.js` | Page-specific glue: Shadow DOM host, storage sync, license gating, geometry persistence, control surface |
| `pip.js` | Mounts the engine in a Document PiP window |
| `popup.html` / `popup.css` / `popup.js` | Toolbar popup: script editor, quick settings, launch buttons, library and license cards |
| `studio.html` / `studio.css` / `studio.js` | Persistent controller window, PiP host, cue-card editor, target pacer, Voice-Pause controls, full settings |
| `app.css` | Shared styles for popup and Studio |
| `icons/` | `icon.svg` source and 16/32/48/128 px PNGs |

No bundler or dependencies are required for the extension itself.

## Customizing

### Connect your Gumroad product (required before selling Pro)

`license.js` is already configured for the **OverPrompter Pro** Gumroad product:

```js
const GUMROAD_PRODUCT_ID = 'm0H28deIqoBqbFQ8ZV8xyg==';
const GUMROAD_PRODUCT_URL = 'https://technojet.gumroad.com/l/OverPrompterPro';
```

- `GUMROAD_PRODUCT_ID` is the product's Gumroad ID (product → **Content** tab → license-key block). On Gumroad, **Generate a unique license key per sale** must be enabled for that product, otherwise every activation is rejected as unrecognized.
- `GUMROAD_PRODUCT_URL` is what the **Buy Pro — $14.99** button opens.
- Optional: adjust `PRO_PRICE` (shown on the Buy button) and `MAX_ACTIVATIONS` (default 3 — a key whose Gumroad `uses` counter would exceed this is rejected).
- If you create a different Gumroad product later, replace both constants and reload the extension at `chrome://extensions`.

Activation sends the exact request Gumroad documents for license verification: `POST https://api.gumroad.com/v2/licenses/verify` with the form fields `product_id`, `license_key` and `increment_uses_count` (no access token needed). Refunded, charged-back, disputed and ended-subscription purchases are treated as inactive. If both constants are ever blanked again, the extension stays fully usable in Free mode: **Activate** replies “Licensing is not configured yet…”, **Buy Pro** explains that the Gumroad product link is missing, and the license card shows a small developer note.

Stored keys are re-checked at most once every 24 hours and keep working offline for up to 14 days after the last successful check. The key and cached check live in `chrome.storage.local`, so clearing extension data or reinstalling counts as a new activation; Gumroad does not let the extension decrement its `uses` counter, so raise `MAX_ACTIVATIONS` if you want more headroom for lifetime buyers.

### Other customization

- **Defaults** (speed, font, opacity, geometry, welcome script): edit `DEFAULT_SETTINGS`, `DEFAULT_PAGE_GEOMETRY`, `DEFAULT_PIP_GEOMETRY`, `SNAP_PAGE_GEOMETRY`, `SNAP_SETTINGS_PATCH` and `SAMPLE_SCRIPT` in `shared.js`. Default cue cards live in `DEFAULT_CARDS` in the same file. Existing installs keep their saved values; remove the extension's storage (or reinstall) to reseed.
- **Templates**: edit `templates.json` — `id`, `title`, `description`, `pro` (`true` locks a template behind Pro) and `body`. `[BRACKETED PLACEHOLDERS]` in a body are picked up automatically by Variable Filler.
- **Colors / sizes**: edit variables in `overlay.css` and `app.css`. To regenerate PNG icons after editing `icons/icon.svg`, rasterize it at 16, 32, 48, and 128 px.
- After editing extension files, click the reload icon for OverPrompter on `chrome://extensions`, then reload your test page.

## Troubleshooting

- **“Chrome doesn't allow extensions to draw on this page”** — you are on a browser-internal page, the Web Store, or a protected surface. Switch to a normal website tab.
- **Overlay didn't appear on a local file** — enable **Allow access to file URLs** in the extension's Details page, reload the file tab, then try again.
- **Always-on-top button does nothing / says unsupported** — use desktop Chrome or Edge 116+. Check `chrome://version`. Close any other Picture-in-Picture window and click again.
- **Floating window closed unexpectedly** — Studio was closed or reloaded. Reopen Studio from the popup and start it again.
- **Keys don't control the floating window** — the floating window needs focus for keyboard shortcuts; click it once. Page overlay shortcuts work while its tab is the active tab.
- **The script appears in my recording** — your recorder is capturing the screen or tab showing the overlay. Record camera-only, share/capture a different window, or move the overlay to a window you are not capturing.
- **My recorder doesn't show the floating window** — your recorder is capturing a tab or single window, not the full screen. That is usually what you want when reading from the floating window; choose Full screen if you need the script in the video.
- **Voice-Pause turns itself off with a message / no mic dot appears** — microphone permission was denied, no microphone was found, or the website's Permissions-Policy blocks microphone access for the page overlay. Allow microphone access for the site (or check your OS microphone privacy settings) and toggle Voice-Pause on again; if the site keeps blocking it, use the floating window, which runs on the extension's own origin.
- **Voice-Pause is too eager or won't react** — adjust **Sensitivity** in Studio or in the tune drawer. Higher sensitivity scrolls on quieter speech; lower sensitivity needs louder speech.
- **A Pro control opens a toast instead of working** — the license is not active on this browser. Paste your Gumroad key in the **Pro license** card and click **Activate**.
- **Activate says licensing is not configured yet** — `GUMROAD_PRODUCT_ID` (and `GUMROAD_PRODUCT_URL`) are blank in `license.js`; see Customizing.
- **Activate says the key wasn't recognized / reached its activation limit / can't reach Gumroad** — check the key against your Gumroad receipt for typos, use the same product it was bought from, or reconnect and try again. Refunded or charged-back purchases cannot be activated.
- **Pro locked itself after being offline for a long time** — Pro keeps working for 14 days after the last successful check. Reconnect to the internet, then activate the key again or reopen the license card.
- **Fill Variables has no placeholders to fill** — placeholders must be `[BRACKETED LIKE THIS]` on a single line (1–80 characters, no nested brackets). Free users see the button locked; loading a template does not modify the template file.
- **After editing code, nothing changes** — reload the extension at `chrome://extensions`, then refresh the page / reopen popup and Studio.
