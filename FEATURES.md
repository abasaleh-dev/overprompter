# OverPrompter — Complete Feature Guide (Free vs. Pro)

**OverPrompter** is a lightweight, 100% local-first Chrome & Edge (Manifest V3) teleprompter extension built for video calls, product demos, job interviews, freelance pitches, and course recordings. No account required, no cloud uploads, and no subscriptions.

---

## Free vs. Pro Feature Comparison

| Feature | Free | Pro ($14.99 One-Time) |
| --- | :---: | :---: |
| **Transparent Page Overlay** (over any website, slides, or call) | ✓ | ✓ |
| **Always-On-Top Floating Window** (Chrome Document PiP via Studio) | ✓ | ✓ |
| **Live Tuning** — speed (60–320 WPM), text size (default `25px`), opacity, read line, mirror, alignment, auto-hide | ✓ | ✓ |
| **Webcam-Snap Preset** — 1-click high-contrast strip locked under your webcam lens | ✓ | ✓ |
| **One-Key Retake (`R`)** — jump to top with a clean 3-2-1 countdown | ✓ | ✓ |
| **Practice Stage (Playground)** — offline rehearsal sandbox with 3 scenes + live local Camera Mirror | ✓ | ✓ |
| **Starter Templates (Free)** — *2-Minute Job Application Intro*, *60-Second Product Demo* | ✓ | ✓ |
| **Starter Templates (Pro)** — *Upwork / Freelance Proposal Pitch*, *Founder / Freelancer Profile Intro*, *Personalized Sales / Agency Pitch*, *YouTube / Course Video Hook & Outline* | — | ✓ |
| **Practice Stage Record & Instant Playback** — record camera + voice locally, watch back immediately, download `.webm` | — | ✓ |
| **Local Voice-Pause Scrolling** — scrolls only while you speak, pauses on silence, resumes automatically | — | ✓ |
| **Interview Cue Cards Mode** — up to 10 Q&A talking-point cards, pill tabs, `Alt+1`–`Alt+9` | — | ✓ |
| **Target-Time Auto-Pacer** — 1:00 / 2:00 / 3:00 / custom duration, auto WPM, live green → yellow → red bar | — | ✓ |
| **1-Click `[VARIABLE]` Filler** — auto-detects and fills every `[BRACKETED PLACEHOLDER]` at once | — | ✓ |
| **Unlimited Saved Scripts** — named script library with instant search & 1-click switching | 1 auto-saved script | Unlimited |

---

## Detailed Feature Breakdown

### Free Features (Included for Everyone)

1. **Transparent Page Overlay (`Alt+Shift+L`)**
   - Injects a truly see-through teleprompter overlay (0–100% background opacity) directly above any web page, slide deck, or browser call.
   - Drag the top bar to move, drag the bottom-right corner to resize, and auto-hide controls after 2 seconds of playback.
   - Clean viewport layout prevents scrolled text from bleeding behind the top header bar.

2. **Always-On-Top Floating Window (`Alt+Shift+O` → Studio)**
   - Powered by Chrome/Edge Document Picture-in-Picture (116+), floating cleanly above Zoom, Loom, OBS, Teams, PowerPoint, or any desktop app.
   - Shares live script, settings, and Pro features with the popup and in-page overlay.

3. **Live Tuning & Comfortable Defaults**
   - Default **`25px`** desktop-standard font size (adjustable `20–96px`), reading speed (`60–320 WPM`), background opacity (`0–100%`), read-line guide (`20–60%`), Center/Left alignment, and Horizontal/Vertical Mirror modes for beam-splitter rigs.

4. **Webcam-Snap Preset**
   - One click on the camera icon locks a high-contrast `680 × 196 px` reading strip at the top-center of the screen right underneath your webcam lens. Toggling it off restores your previous window position and style.

5. **One-Key Retake (`R`)**
   - Press `R` anytime to jump straight back to the top of your script with a large **3 · 2 · 1** countdown before smooth scrolling resumes.

6. **Built-In Practice Stage (Playground)**
   - Dedicated offline rehearsal environment launched directly from the popup or Studio—no need to open Loom, Zoom, or another website just to practice.
   - Includes **3 switchable scenes** in a bottom control dock (never overlapped by the teleprompter):
     - **Presentation Deck** — sample slide backdrop with top-center webcam lens guide.
     - **Live Interview** — mock video call screen designed for eye-contact & Cue Cards practice.
     - **Intro Practice** — focused framing canvas for 1–2 minute intro videos.
   - Optional **Camera mirror** toggle previews your local webcam right inside the stage so you can verify eye contact (live preview only; nothing is recorded on Free).

7. **Free Starter Templates**
   - *2-Minute Job Application Intro*
   - *60-Second Product Demo*

---

### Pro Features ($14.99 One-Time Gumroad Lifetime License)

1. **Practice Stage Record & Instant Playback**
   - Click **Record take** inside the Practice Stage to capture your camera + microphone locally with a live elapsed timer.
   - Click **Stop** to immediately open the **Take Playback** modal—watch and listen to your delivery right in the browser, click **Record another take**, or **Download `.webm`** locally.
   - 100% in-browser memory (`MediaRecorder` + `blob:` URL)—zero cloud uploads. Free users see a `PRO` badge and an upgrade prompt linking to Studio.

2. **Local Voice-Pause Smart Scrolling**
   - Scrolls automatically **only while you speak**, pauses after ~500 ms of silence when you breathe or ad-lib, and resumes the instant you talk again.
   - Adjustable sensitivity (`0–100%`) with a live mic activity indicator. Audio loudness is analyzed locally in memory via Web Audio `AnalyserNode`—never recorded or sent anywhere.

3. **Interview Cue Cards Mode**
   - Switch from scrolling text to up to **10 glanceable Q&A cards** (6 interview starter cards pre-loaded).
   - Jump instantly to any card during a live interview via top pill tabs, `Alt+1`–`Alt+9`, or `←` / `→` arrow keys.

4. **Target-Time Auto-Pacer**
   - Pick **1:00**, **2:00**, **3:00**, or a custom duration (`m:ss` or seconds). OverPrompter automatically calculates the exact WPM for your script length.
   - Live bottom progress bar shifts **green → yellow** (final 20%) **→ red** (over target time).

5. **Pro Starter Templates (4 Additional High-Converting Scripts)**
   - *Upwork / Freelance Proposal Pitch*
   - *Founder / Freelancer Profile Intro*
   - *Personalized Sales / Agency Pitch*
   - *YouTube / Course Video Hook & Outline*

6. **1-Click `[VARIABLE]` Filler**
   - Automatically detects every `[BRACKETED PLACEHOLDER]` in your active script and lets you fill and replace all occurrences in one click without altering your saved templates.

7. **Unlimited Saved Scripts Library**
   - Save unlimited named scripts, search by title or body text, switch in one click, update in place, or delete with two-click confirmation.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt+Shift+L` | Show / hide transparent overlay on current tab |
| `Alt+Shift+O` | Open OverPrompter Studio |
| `Space` | Play / pause (cancels countdown during retake) |
| `R` | One-key retake (reset to top + 3-2-1 countdown) |
| `↑` / `↓` | Reading speed `+10` / `−10` WPM |
| `+` / `−` | Text size `+2` / `−2` px |
| `M` | Toggle horizontal mirror |
| `T` | Open / close live Tune drawer |
| `Alt+1` … `Alt+9` | Jump to Cue Card 1–9 (Pro) |
| `←` / `→` | Previous / next Cue Card (Pro) |
| `Esc` | Close Tune drawer, playback modal, or hide overlay |

---

## Privacy & Licensing

- **100% Local-First:** Scripts, settings, cue cards, microphone analysis, camera mirror, and practice recordings stay strictly on your device.
- **Unified Distribution:** Single Chrome Web Store extension with instant Pro unlocking via Gumroad license key (up to 3 browsers per key, 24-hour quiet re-check, 14-day offline grace, no accounts or subscriptions).
