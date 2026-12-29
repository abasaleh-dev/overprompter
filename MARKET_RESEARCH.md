# OverPrompter — Market research & Gumroad monetization plan

Prepared 29 December 2026. Prices and product details were checked on vendor pages, the Chrome Web Store, Gumroad's help center, and industry write-ups on the dates cited in **Sources** at the end. Prices in this category change often — re-check before publishing a listing.

---

## 1. Verdict first

**Yes — you can sell OverPrompter as a premium (free + Pro) Chrome extension through Gumroad.** Technically it is straightforward: Gumroad issues license keys, has a public verify endpoint, and as Merchant of Record handles sales tax/VAT. Policy-wise it is allowed (Chrome Web Store payments are deprecated; third-party payments are the norm).

**But the market is telling you three uncomfortable things:**

1. **Don't niche it to Loom.** Loom's desktop app already has built-in Speaker Notes (hidden from viewers, up to 10,000 characters, on every plan, including Free), and Loom is owned by Atlassian. A "teleprompter for Loom" competes with a free feature inside the recorder itself, and using "Loom" in the product name is a trademark risk. Generic positioning — *any recorder, any call, any page* — is both safer and a much bigger market. (I have already genericized the product copy in the repo.)
2. **The fastest-growing paid feature in this category is "invisible to screen share/capture," and a browser extension cannot do that by itself.** Desktop competitors (ShareSpeak, GhostPrompter, Notch, CueNotch, MIRAY) charge $14.99–$49 once, largely on that promise. OverPrompter's overlay/floating window *is visible in any capture of that screen*. That is fine for camera-only recordings and single-window shares, but if the listing implies "read your script while recording your screen" without saying the script is in the recording, expect refunds, 1-star reviews, and chargebacks. Disclose it clearly, and treat capture-exclusion (via a desktop companion) as the big Pro/upsell feature if you want to charge $29+.
3. **Willingness to pay for plain scrolling text is low; the money is in workflow features (voice-follow, hidden overlay, multi-script library, imports).** Expect a small, niche business unless you add one of those differentiators and do real distribution. Chrome teleprompter extensions in the store today have roughly 10–1,000 users each. This is a "make a few hundred to a few thousand dollars" product unless a wedge feature lands — not a lottery ticket.

**Recommended plan:** generic positioning; launch free on the Chrome Web Store; price Pro at **$14.99 one-time** (launch code at **$9.99**) gating **unlimited named scripts, script import, mirror modes, countdown, and custom appearance** — while keeping the transparent overlay, floating window, and live tuning free. Build **voice-follow scrolling** and/or **OS-level capture exclusion** as the next paid features that justify $29–$39. Use **Gumroad license keys** for the first version because it is the least engineering and handles tax; revisit ExtensionPay/Polar/Lemon Squeezy if you later want subscriptions.

---

## 2. Market landscape

### 2.1 Size and demand

Third-party market reports disagree by an order of magnitude (from ~$227M to $1.67B+ for "teleprompter software", with CAGRs anywhere from ~4.7% to ~11.9%). Treat the exact numbers as noise; the directional signal is consistent: steady, single-digit-to-low-double-digit growth driven by video calls, webinars, short-form video, async video, and online education. Demand is real but **the category is crowded and commoditized** — there are free web prompters, free tiers with voice tracking, $10–$20 one-time desktop tools, and $10–$50/month SaaS suites.

The most useful demand signal is not market size, it is **what people actually pay for**:

- **Voice-following scrolling** (script waits when you pause, speeds up when you ad-lib) is the #1 paid feature across PromptSmart, Speakflow, Teleprompter.com, Notch, ShareSpeak, GhostPrompter, ScrollCue, and TelePromptX.
- **Hidden from screen sharing / invisible in recordings** is the #2 paid feature and the main pitch of the desktop competitors (ShareSpeak, GhostPrompter, Notch, CueNotch, MIRAY, SolPrompter, Lenslines). It is also what several recent Reddit launch posts lead with.
- **Convenience/unlimited use** — unlimited saved scripts, imports, longer sessions, no watermark, custom fonts/themes, countdowns.
- **Privacy/local-first** — no account, nothing uploaded. Useful as a tiebreaker, rarely the reason someone pays.

### 2.2 Competitor pricing map (checked Dec 2026)

| Product | Type | Price | Free tier | Notable paid hooks |
| --- | --- | --- | --- | --- |
| **SnapScript** | Chrome extension | **$9.99 lifetime** (Gumroad) | Unlimited scripts per session, speed, font, backgrounds | Save/load unlimited named scripts, mirror, word highlight, countdown, custom fonts. **CWS: 68 users, 5.0★ (2)** |
| **TelePromptX** | Zip download + license key (load unpacked) | **$14.99 one-time**, 1 device | None | Overlay, imports, mirror, **voice-tracking beta**; license key activation |
| **Notch** | Chrome extension + desktop app | Extension free; **$17.99 once** (desktop, 2 devices) or from $7.99/mo | **30 min/day** scrolling in extension | Voice-follow, hidden from screen share, desktop app. **CWS extension: 978 users, 4.7★ (3)** |
| **ScrollCue** | Chrome extension + web app | Free extension; Pro (web) subscription | Overlay, voice follow limited | Voice follow, pop-out window, sections, notes. **CWS: 25 users** |
| **ScriptCue** | Chrome extension | Free + subscription Pro | Overlay, 3 scripts, imports, floating window | Unlimited scripts, DOCX/PDF import, formatting, timers, caption sync. **CWS: 9 users** |
| **Teleprompter Pro (extension)** | Chrome extension | Free | Yes | Voice control, themes. **CWS: 402 users** |
| **Teleprompter Overlay** | Chrome extension | Free | Yes | — **CWS: 630 users, 3.8★ (6)** |
| **AnyCue** | Chrome extension | Free | Yes | Always-on-top window for calls. **CWS: 58 users** |
| **cueduck** | Chrome extension + webcam recorder | Free to start | Yes | Teleprompter + recorder, script stays out of the saved video. **CWS: 38 users** |
| **Teleprompter App (Well Polished)** | Chrome extension | Free tier | Yes | Voice-follow, floating overlay, webcam recorder. **CWS: 385 users, 5.0★ (4)** |
| **ShareSpeak** | Desktop (Mac/Win) | **$14.99 lifetime** (rising to $17.99 after 1,000 users per directory listing) | None (21-day refund) | Invisible at OS level, voice-follow, script library |
| **GhostPrompter** | Desktop (Win/Mac) | **$49 once**, 14-day trial | No | Invisible to Zoom/Meet/Loom/OBS, click-through, voice-follow |
| **CueNotch** | Desktop (Mac) | **$29.99 lifetime** or $7.99/week | 3 activations/day, 100-word scripts | Ghost Mode (invisible), voice-follow |
| **Notchie / Tellie Pro / Moody / PowerPrompter** | Desktop | $29.99 / $29 / $39 / $49.99 once | Varies | Voice-follow, invisible, click-through |
| **Teleprompter.com** | Web/mobile/desktop SaaS | Free (watermarked); **Pro $19.99/mo or $7.50/mo yearly**; Max $49.99/mo ($24.99 yearly) | Yes, watermarked | 4K, mirror, remote, subtitles, clean audio; **vendor claims 5M+ downloads, 200K+ MAU** |
| **Speakflow** | Browser + desktop SaaS | Free limited; **Plus $19/mo ($15 yearly)**; Studio $99–$129/mo | Yes, 2-min takes | Voice-follow, video recording, collaboration; desktop app hides from share |
| **PromptSmart** | Desktop/mobile SaaS | **$9.99/mo or $99.99/yr** | Trial | VoiceTrack |
| **BIGVU** | Web/mobile SaaS | Starter **$12/mo yearly ($149/yr)**; AI Pro $19/mo ($229/yr) | Watermarked 720p | Teleprompter + recorder + editing |
| **CuePrompter / QPrompt** | Web / desktop | **Free** (QPrompt is GPLv3, has opacity slider) | Fully free | — |

**Reading the map:**

- **Browser extension users are tiny** (9–978 users for the listings above). The extension channel is not where the volume is; most volume is in mobile/web SaaS (Teleprompter.com's claimed 200K+ MAU) and desktop apps.
- **One-time price anchors for extensions are $9.99–$14.99**; for desktop apps, **$14.99–$49.99**. Subscriptions dominate the bigger SaaS players because they bundle recording, editing, AI, and cloud storage.
- **Every credible paid desktop competitor ships "invisible to screen share" and/or voice-follow.** A browser-only, fixed-speed prompter sits at the bottom of the value ladder — fine for a $9.99–$14.99 product, not for $29+.
- **Notch is the closest analogue to OverPrompter's model:** a free Chrome extension (30 min/day cap) that upsells a paid desktop app ($17.99) with voice-follow and capture-hiding. That funnel works because the extension is genuinely useful on its own.

### 2.3 Loom-specific reality check

- **Loom's desktop app has Speaker Notes**: a resizable notes panel visible only to the presenter, hidden from viewers, up to 10,000 characters, on all plans including Free. Loom refreshed its desktop apps (2025–2026), and third-party write-ups now describe Loom's speaker notes as including scrolling teleprompter behavior. Either way, "notes hidden from viewers inside Loom" already exists for free.
- **Loom has no built-in auto-scrolling teleprompter on every platform** (e.g., browser recording), and its notes are static/limited — that is the gap third-party products target. But a Loom-specific pitch is a feature-gap pitch against a well-funded owner of the recorder.
- **Trademark:** "Loom" is Atlassian's mark. Putting it in your extension name or icon is a Chrome Web Store takedown risk and limits you to one ecosystem. Use it descriptively in the description and on landing pages ("works with Loom"), never in the product name.

### 2.4 The capture problem (most important product finding)

**What buyers in this category want:** they want to read their script on calls and recordings **without the audience seeing it**. The premium desktop tools sell exactly that ("invisible to Zoom, Meet, Teams, Loom, OBS").

**What OverPrompter does today:** it puts the script *on screen*, visible to anything capturing that screen, and the current copy even advertised "Loom captures it with the page." That is a good fit for:

- **Camera-only recordings** (Loom's "Camera only" mode, webcam recorders like cueduck/Tella) — the screen is not recorded, so the overlay never enters the video.
- **Live calls where you share a single window** (e.g., Google Slides or a product window) rather than the entire screen — the overlay floats above the shared window but is not part of that window's capture.
- **Reading across apps, rehearsing, webinars, teaching**, where the script on your own screen is the point.

It is a **bad fit** for the biggest use case — "record a screen demo/tutorial with my script scrolling over it" — because the script gets burned into the recording.

**Implication:** either (a) be explicit and own the camera-only / window-share / live-reading use cases at a $9.99–$14.99 price, or (b) build capture exclusion. A Chrome extension cannot exclude its window from OS screen capture. Options for (b), in order of effort:

1. **Desktop companion** (Windows first: `SetWindowDisplayAffinity(WDA_EXCLUDEFROMCAPTURE)`; macOS: `NSWindow.sharingType = .none`), launched by the extension via native messaging or a tiny local WebSocket bridge; the companion renders the prompter window with capture exclusion and global hotkeys. Requires an installer, code signing (SmartScreen/Gatekeeper), updates, support, and moving or mirroring the paid checkout off the Chrome Web Store. This is how ShareSpeak/GhostPrompter/Notch do it, and why they can charge $14.99–$49.
2. **Browser-only workaround docs:** teach camera-only recording and single-window sharing; keep the price low and the promise honest.

If you want a premium tier above ~$19, option 1 (or voice-follow, or both) is the path.

---

## 3. Can you sell premium on Gumroad? Yes — here is the mechanics and cost

### 3.1 Gumroad fees and net revenue (one-time purchases)

Gumroad direct sales: **10% + $0.50** per transaction **plus card processing 2.9% + $0.30** (total roughly **12.9% + $0.80** on card payments). Sales through Gumroad Discover: **flat 30%** (includes processing). Above $20,000/month in direct sales, the platform fee drops to 5% + $0.50. Since Jan 2025 Gumroad acts as Merchant of Record and handles sales tax/VAT. Checkout can also take PayPal, which has its own fees.

| Your price | Gumroad + card fees (direct) | You keep (direct) | Keep % | You keep via Discover (30%) | ExtensionPay equivalent (5% + Stripe 2.9% + $0.30) |
| --- | --- | --- | --- | --- | --- |
| $9.99 | $2.09 | **$7.90** | 79.1% | $6.99 | $8.90 (you handle sales tax) |
| $14.99 | $2.73 | **$12.26** | 81.8% | $10.49 | $13.51 |
| $17.99 | $3.12 | **$14.87** | 82.7% | $12.59 | $16.27 |
| $19.99 | $3.38 | **$16.61** | 83.1% | $13.99 | $18.11 |
| $24.99 | $4.02 | **$20.97** | 83.9% | $17.49 | $22.72 |
| $29.99 | $4.67 | **$25.32** | 84.4% | $20.99 | $27.32 |
| $39.99 | $5.96 | **$34.03** | 85.1% | $27.99 | $36.53 |

Takeaways:

- Direct-sold lifetime keys through Gumroad keep ~82–85% of revenue; ExtensionPay keeps ~90–91% but you file sales tax yourself and it is built around subscriptions/logins. For a sub-$1,000/month launch, **Gumroad's simplicity and tax handling are worth the ~7–8% difference**.
- **Avoid relying on Gumroad Discover** — 30% is a big cut. Use Gumroad for checkout only; drive traffic with your own links.
- Low price points are eroded by fixed fees. At $9.99 you keep $7.90; at $14.99 you keep $12.26 (55% more per sale for a 50% price bump). **$14.99 is the sweet spot anchor; $9.99 is a launch/early-bird price, not the long-term price.**

### 3.2 Gumroad license keys — how they work (and the traps)

- Create the product, open its **content** tab, insert the **License key** block. Copy the **product ID** — every verify call needs `product_id` (required for products created on/after 9 Jan 2023; the older `product_permalink` only works for older products).
- The buyer receives the key on the receipt, the product's download page, and the Gumroad product page (when signed in). They paste it into OverPrompter.
- Verification: `POST https://api.gumroad.com/v2/licenses/verify` with `product_id`, `license_key`, and optionally `increment_uses_count=true|false`. A valid key returns `200 { success: true, uses, purchase }`; an unknown/disabled key returns 404. No OAuth token is needed for verification, and the token must **never** be embedded in the extension.
- **No real device limits** — only a `uses` counter. Increment on activation (allow, say, 3 activations for reinstall/browser changes); later re-checks must pass `increment_uses_count=false` or a daily check will burn through the allowance in a week. Lowering the count requires your Gumroad dashboard/API token.
- **Refunded keys still verify as `success: true`** until you disable them. Your extension must inspect `purchase.refunded`, `purchase.chargebacked`, `purchase.disputed`, and any membership cancellation dates in the response and lock Pro itself.
- **Client-side checks can be patched.** For a $14.99 utility, accept that; keys stop casual sharing. Don't spend weeks on obfuscation, and don't add a server unless a feature actually costs you money per user.
- **Chrome Web Store implications:** add a narrow host permission for `https://api.gumroad.com/*`; update the Privacy practices tab (data disclosure, permission justification), privacy policy, and listing ("free + Pro available"; Pro key check contacts Gumroad). "No remote code" remains true — verification is a network call, not remote code. The CWS payments system is gone; third-party payment is the supported route.

### 3.3 Recommended monetization design

**Model:** freemium, one-time Pro license (lifetime, including 1.x updates), sold on Gumroad. Optional future: paid major-version upgrade or a Pro+ subscription only if you add server-cost features (cloud sync, AI).

**What stays free (drives installs, reviews, word of mouth):**

- Transparent page overlay and always-on-top floating window — the "wow" features must be free or nobody sees the value.
- Live tuning: speed (WPM), text size, background opacity, reading line, alignment, auto-hide controls, drag/resize, geometry memory.
- Keyboard shortcuts, word count/read time, one auto-saved script.

**What goes in Pro (the first version — all buildable in the current codebase):**

| Pro feature | Why it's worth paying for | Effort |
| --- | --- | --- |
| Saved script library (unlimited named scripts, switch instantly) | Directly matches what SnapScript ($9.99) and ScriptCue sell; the #1 utility gap in the current app | Medium — storage schema + dropdown/list UI in popup/Studio |
| Script import (`.txt`, `.md`) and export/backup | Removes copy-paste friction; easy to demo | Low |
| Mirror modes (horizontal + vertical) | Required for beam-splitter rigs; already built — just gate it | Trivial (gate only) |
| Custom appearance: font choice/weight, themes, accent colors, countdown before scroll | Visible upgrade, cheap to build on existing CSS variables | Low–Medium |
| Early access to voice-follow scrolling (when shipped) | The category's #1 paid feature; promise only when it exists | High (separate project) |

Keep speed, opacity, and basic sizing free — gating reading fundamentals feels punitive and suppresses reviews.

**Pricing:**

- List price **$14.99** (undercuts Notch $17.99 and ShareSpeak $14.99–$17.99, sits above SnapScript $9.99, matches TelePromptX $14.99).
- Launch coupon **$9.99** for the first ~100 buyers or launch week; then hold $14.99. Raise to **$19.99** after 1,000 users or after shipping voice-follow.
- Add a **2-device/2-browser** norm in your own terms (enforced loosely via the `uses` counter) and a clear refund policy (e.g., 14–21 days, stated on the product page).
- Don't launch a subscription for a local-only tool unless you add recurring-cost features; the category's one-time products are winning on "no subscription" messaging (ShareSpeak, Notch, GhostPrompter all lean into it).

**Example revenue math (net after Gumroad direct fees):**

| Net target | Sales/month at $9.99 ($7.90 net) | at $14.99 ($12.26 net) | at $19.99 ($16.61 net) | at $29.99 ($25.32 net) |
| --- | --- | --- | --- | --- |
| $100/mo | 13 | 9 | 7 | 4 |
| $500/mo | 64 | 41 | 31 | 20 |
| $1,000/mo | 127 | 82 | 61 | 40 |

At a 2% install→paid conversion (extension benchmarks are roughly 0.5–2.2%), **$1,000/month net at $14.99 needs ~4,100 installs/month** (or a cumulative engaged base converting over time); at $29.99 it needs ~2,000. Distribution, not pricing, is the constraint.

---

## 4. Realistic expectations and benchmarks

- **Chrome Web Store teleprompter extensions today:** 9–978 users (see table). Notch (978 users) is the standout because it is attached to a real desktop product with a content/SEO engine; SnapScript (68), ScrollCue (25), ScriptCue (9), AnyCue (58), cueduck (38) show how thin organic CWS discovery is in this niche.
- **Adjacent benchmark:** a solo developer's AI prompt-improver extension (not a teleprompter) reached **7,000 users in two years, entirely via organic CWS search**, earned **$4,276 trailing revenue** across 52 subscriptions ($212 MRR) + 258 lifetime sales, with ~2.6% conversion. That is a realistic picture of a well-liked niche extension.
- **Conversion:** indie reports put free→paid Chrome extension conversion at **0.5–2.2%**; top-quartile paid extensions convert ~22% of paywall views into a trial and keep ~64% of trials. Plan for **1–2%** of installs becoming buyers in year one.
- **First 6 months, realistic range:** 500–3,000 installs → 5–60 Pro sales at $14.99 → roughly **$60–$740 net** (one-time), with compounding only if reviews/SEO/launch posts land. A front-page Product Hunt launch or a viral demo video can change this, but that is distribution luck, not a plan.
- **Upside case:** if a demo video lands and the listing ranks for "teleprompter extension" / "teleprompter for Zoom", 10,000+ installs in year one at 2–3% conversion = **$1,200–$2,200+ net**; with a $29–$39 product that includes capture exclusion or voice-follow, the same installs yield **$2,500–$5,000+**.

**Bottom line:** this is a solid small product to launch and learn from; it is not a business that pays the bills on pricing alone. The leverage is in the invisible-overlay/voice-follow wedge and in distribution (SEO pages, short videos, directory listings, affiliate).

---

## 5. Positioning that is not Loom-specific

Already applied in the repo (`manifest.json`, `popup.html`, `studio.html`, `studio.js`, `shared.js`, `README.md`, `STORE_LISTING.md`):

- **Name:** `OverPrompter — Transparent Teleprompter` (39 characters; the previous Loom-specific name was 48, over the 45-character Chrome Web Store limit).
- **Short description:** "Look like you memorized it. A transparent teleprompter that floats over any site, recorder, or call you use." (108/132)
- **Hook:** "Look like you memorized it — in one take."
- **Lead with the category, name Loom as an example:** "Works with any recorder or call — Loom, Zoom, Google Meet, Microsoft Teams, OBS, Riverside, Tella, Descript, Webex…"
- **Lead with honest workflows:** camera-only recordings, single-window shares, live calls/webinars, reading across apps. State clearly where the script is captured.

**Audiences (in priority order):**

1. **YouTube / course / short-form creators** who script videos and record webcam or screen — huge, price-sensitive, heavy CWS search/users; also the most likely to want capture-exclusion.
2. **Sales / solutions engineers / founders** doing demos, async updates (Loom, Tella, Vidyard), and webinars — highest willingness to pay, value-looking-polished; likely to buy a $29–$49 tier if the script stays out of demos.
3. **Teachers, trainers, webinar hosts, podcasters, streamers** — live-delivery use; good fit for the transparent overlay + floating window.
4. **Job seekers / interview prep** — niche, seasonal, note-overlay use.
5. **Teleprompter-glass hobbyists** — mirror mode matters; small but loyal.

**Discovery keywords** (use in long description, website/SEO pages, not stuffed): teleprompter extension, teleprompter overlay, transparent teleprompter, teleprompter for Zoom / Google Meet / OBS / Loom, floating teleprompter, always-on-top teleprompter, script prompter. Note that competitors (ShareSpeak, GhostPrompter, Notch) already publish dedicated "teleprompter for Loom/Zoom" comparison pages — organic search in this niche is contested by content; plan to publish equivalent use-case pages (not just a CWS listing).

---

## 6. Implementation plan for Gumroad Pro (concrete)

**Gumroad setup**

1. Create product "OverPrompter Pro — Lifetime License" (digital product), price $14.99, create a $9.99 early-bird offer/code.
2. Insert the **License key** block on the product content; copy the **product ID**.
3. Enable license keys before sharing the link; buy a test copy with a 100% off code to confirm the key and API response.
4. In Gumroad, add a short "How to activate" section: install extension → click "Unlock Pro" / popup → paste key → Activate; include support email.

**Extension changes**

1. `manifest.json`: add `"host_permissions": ["https://api.gumroad.com/*"]` (narrow; justify in CWS "Privacy practices").
2. `shared.js` / new `license.js`: license state stored locally (`op_license_v1`: key, checkedAt, active, lastError, uses). `verifyLicense(key, { increment })` calls the verify endpoint from the background service worker (or Studio/popup directly) via `URLSearchParams` form body.
3. Activation flow: validate format → POST with `increment_uses_count=true` → if `success` and not refunded/chargebacked/disputed and uses ≤ allowed (e.g., 3), set Pro; else show specific message ("Invalid key", "This key was refunded", "Activation limit reached — contact support").
4. Re-check: silently re-verify weekly with `increment_uses_count=false`; if refunded/chargebacked → revoke Pro and show notice; on network failure keep Pro for a 14-day grace period, then fall back to Free (fail-open for paying users is friendlier; fail-closed is stricter — choose based on your refund/chargeback experience).
5. `isPro()` gating in shared/background; content overlay, PiP, popup, and Studio all read the same status. Show tasteful "Pro" locks with an "Unlock Pro — $14.99" button that opens the Gumroad URL (`chrome.tabs.create`). Never gate play/pause, speed, opacity, or core reading.
6. UI to paste/manage the key: add an account/license card in **Studio** and a compact status in the popup ("Free · Unlock Pro" / "Pro · Licensed to …"). Do not put the key in URLs or logs.
7. Tests: valid key activates and unlocks; invalid/refunded keys fail with clear messages; offline after activation keeps Pro within grace; gating verified in overlay + PiP (not just hidden buttons); no key leakage in storage sync.
8. Docs/listing updates: README permissions/privacy (network calls now exist), CWS Privacy practices (disclose Gumroad API contact and license data; remove "no network requests"), privacy policy paragraph for Gumroad, STORE_LISTING "Free + Pro" section, and a fair refund policy.

**What I would not build for v1:** a backend, user accounts, device fingerprinting, subscription billing, or heavy obfuscation. All are premature at this scale and add review/privacy friction.

---

## 7. Go-to-market: 90-day plan

**Weeks 1–2 — ship free, learn**
- Publish the generic listing on the Chrome Web Store; 5 polished 1280×800 screenshots with screenshot 1 showing 0% background overlay; icon128; privacy policy URL; support email.
- Add a simple landing page at your domain: one screen, short demo GIF/video, download button, use cases, Loom/Zoom/Meet/OBS compatibility, privacy line.
- Seed first users in places where self-promo is allowed: r/YouTubeCreators, r/NewTubers, r/editors, r/zoom, Loom's community forum, Indie Hackers, Product Hunt "upcoming", X/LinkedIn with a 20–30 s demo clip (read each community's self-promotion rules first).

**Weeks 3–4 — launch Pro**
- Create the Gumroad product and license keys; ship the Pro gates (script library, import, mirror, appearance/countdown).
- Offer existing users a founder's deal: free Pro or $9.99 lifetime coupon for the first 50 users in exchange for honest feedback and a CWS review.
- Add "Unlock Pro" buttons in popup and Studio; update the listing with a "Free + Pro" section. Announce it in the store "What's new".

**Weeks 5–8 — iterate on conversion and activation**
- Instrument locally (counts only, no personal data; or keep it manual via feedback): overlay opens, PiP opens, scripts saved, license activations. Optimize onboarding: first-run sample script, one-click "show overlay", clear camera-only/window-share tips.
- A/B the price ($9.99 launch vs $14.99) and the Pro value props. Watch refunds and support cost.
- Start SEO pages: "teleprompter for Loom", "teleprompter for Zoom", "teleprompter for OBS", "transparent teleprompter Chrome", each a real how-to (capture modes, one-window share, camera-only) with an honest product link. Publish 1–2 short videos per week (YouTube Shorts/TikTok/X): "record a demo without memorizing", "how to keep your script out of the Loom recording" (camera-only or window share).

**Weeks 9–12 — decide the next bet**
- If free adoption is strong (>2,000 installs) but paid conversion is low (<1%), the value ladder is too shallow: invest in **voice-follow** and/or **capture-exclusion companion**, priced at $29–$39 (possibly as "OverPrompter Studio" companion, sold via Gumroad or Polar/Lemon Squeezy with signed installers).
- If conversion is good (>2–3%) and support is manageable, raise the price to $19.99 after the first 1,000 users, add an affiliate program (Gumroad affiliates, 30%), and consider annual/team licensing for sales teams.
- Kill criteria: <300 installs after 90 days and <1% conversion after a real launch → keep it free as a portfolio/lead magnet rather than invest further in the paid extension.

---

## 8. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Buyers expect script hidden from screen recordings; the overlay shows in recordings | High if not disclosed | Refunds, 1★ reviews, chargebacks | State capture behavior in the listing, onboarding, and README; ship camera-only/window-share tips; roadmap capture-exclusion companion; never use "invisible" in copy |
| Loom ships/expands built-in teleprompter & speaker notes | Already true (speaker notes; scrolling in refreshed desktop app) | Loom-specific niche evaporates | Generic positioning (done); target Zoom/Meet/OBS/creators/webinars too |
| Free/cheap competitors and abundant free tools | High | Price ceiling is low | Compete on polish, privacy, transparent overlay + PiP in one, one-time pricing; add voice-follow/capture-exclusion for higher tiers |
| Tiny Chrome Web Store search volume | Medium–High | Few organic installs | SEO use-case pages, short-form video, Product Hunt, Reddit/communities, affiliates, directory listings |
| Copyright/trademark complaint over "Loom" in the product name | Medium | Listing removed | Removed from name; use only descriptively |
| Client-side license bypass / key sharing | Medium | Revenue leakage | Low price, `uses` counter, refunded-key checks; no heavy DRM |
| Gumroad account holds, fee changes, Discover 30% | Low | Payout delay / margin | Direct links only; keep alternative checkout (Polar/Lemon Squeezy/ExtensionPay) in mind for v2 |
| CWS review delays and 2026 policy updates (data disclosure, limited use) | Medium | Launch slip | Accurate Privacy practices; minimal permissions; update disclosures when adding Gumroad API; privacy policy page ready |
| Support burden of desktop companion (if built) | High | Time sink | Installer + code signing budget; help docs; Windows first only; charge accordingly |

---

## 9. Sources (checked 29 Dec 2026)

**Gumroad**
- Gumroad Pricing — https://gumroad.com/pricing
- Gumroad help: Gumroad's fees — https://gumroad.com/help/article/66-gumroads-fees (10% + $0.50 direct; processing 2.9% + $0.30; Discover 30%; >$20k/mo 5% + $0.50)
- Gumroad help: License keys — https://gumroad.com/help/article/76-license-keys
- Keyturn Kit: Gumroad license keys in a Chrome extension — https://keyturnkit.github.io/guides/gumroad-license-keys-chrome-extension
- Keyturn Kit: What it costs to add payments to a Chrome extension — https://keyturnkit.github.io/guides/cost-to-add-payments-chrome-extension
- Keyturn Kit: What six payment providers keep from a $9 Chrome extension — https://dev.to/keyturnkit/what-six-payment-providers-keep-from-a-9-chrome-extension-6hf
- ExtensionPay — https://extensionpay.com/

**Competitors and pricing**
- ShareSpeak: Teleprompter Pricing Comparison 2026 — https://sharespeak.co/teleprompter-pricing-comparison
- ShareSpeak: Teleprompter for Loom — https://sharespeak.co/teleprompter-for-loom ; Tella alternative — https://sharespeak.co/tella-alternative
- 1moment: Teleprompter Apps Without a Subscription (2026) — https://1moment.io/en/blog/teleprompter-app-without-subscription
- Teleprompter.com pricing — https://teleprompter.com/pricing
- Notch: Teleprompter Chrome Extension — https://trynotch.net/teleprompter-for-chrome ; pricing comparison — https://trynotch.net/compare/teleprompter-pricing
- GhostPrompter: Best Teleprompter Apps 2026 — https://ghost-prompter.com/best-teleprompter-apps-2026/
- MIRAY: Invisible teleprompter — https://mirayprompter.com/invisible-stealth
- CueNotch: Ghost Mode — https://cuenotch.com/blog/ghost-mode-invisible-teleprompter-screen-sharing
- SolPrompter: Teleprompter for Zoom, hidden from screen share — https://solprompter.com/blog/teleprompter-for-zoom-hidden-screen-share
- SnapScript on Gumroad — https://legendarycreation.gumroad.com/l/snapscript
- TelePromptX on Gumroad — https://zukowa.gumroad.com/l/evliu
- Chrome Web Store listings (users/ratings): SnapScript — https://chromewebstore.google.com/detail/snapscript-%E2%80%94-browser-tele/mcddalpdaledmjlkmlcleboholojgloe ; Notch — https://chromewebstore.google.com/detail/notch-free-teleprompter-f/gjdelbhmpolfekcljadpmlplmliiekof ; Teleprompter Overlay — https://chromewebstore.google.com/detail/teleprompter-overlay/hbplgdlkkejlpiakenbjpmgolcbnakfn ; Teleprompter Pro — https://chromewebstore.google.com/detail/teleprompter-pro/kjdckhphpkjkhmnohljimhkkgomdnjhe ; AnyCue — https://chromewebstore.google.com/detail/anycue-teleprompter-overl/jpigcbpoaohgicihfgpknfhcfnojkimd ; cueduck — https://chromewebstore.google.com/detail/cueduck-%E2%80%94-floating-telepr/pkfnkgnldleolpmkfdpohijdiodkpkdb ; ScrollCue — https://chromewebstore.google.com/detail/scrollcue-teleprompter-fo/afpjbkcgolmadagnabomojbmjeoohhal ; ScriptCue — https://chromewebstore.google.com/detail/scriptcue/onjhdembkhpcmiemljkndcadlolangfj ; extops: Teleprompter App — https://extops.dev/extensions/ikbgidahkgkidoppnmicadialjadblbh

**Loom**
- Loom support: Use speaker notes — https://support.loom.com/hc/en-us/articles/6859653062557-How-to-use-speaker-notes ; Atlassian mirror — https://support.atlassian.com/loom/docs/use-speaker-notes/
- Loom support: Choose your recording mode — https://support.atlassian.com/loom/docs/choose-your-recording-mode/

**Market and monetization benchmarks**
- Teleprompter software market estimates (vary widely; directional only): Stats Market Research — https://statsmarketresearch.com/global-teleprompter-software-forecast-market-8086763 ; 360 Market Updates — https://360marketupdates.com/market-reports/teleprompter-software-market-402159 ; Verified Market Reports — https://verifiedmarketreports.com/methodology/teleprompter-software-market
- ComingUp: "teleprompt" extension case study (7,000 users, $4,276 trailing revenue, 2.6% conversion) — https://comingup.io/p/teleprompt
- Extension conversion data: Chrome Extension First Sale: Solo Dev Revenue (0.5–2.2%) — https://extensionbooster.net/blog/chrome-extension-first-sale-solo-dev-revenue-guide ; State of Chrome Extensions 2026 — https://crxpay.io/reports/state-of-extensions
- Chrome Web Store payments deprecation — https://developer.chrome.com/webstore/cws-payments-deprecation ; policy updates 2026 — https://developer.chrome.com/blog/cws-policy-updates-2026
