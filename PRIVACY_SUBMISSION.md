# OverPrompter — Chrome Web Store Privacy Practices Submission Guide

Exact copy-paste answers for the **Privacy practices** tab in the Chrome Web Store Developer Dashboard.

---

## 1. Single Purpose Description
```
OverPrompter provides a transparent in-page teleprompter overlay, an always-on-top floating teleprompter window, and an offline Practice Stage so users can read and rehearse scripts while recording videos, presenting, or joining calls.
```

---

## 2. Permission Justifications

### `storage`
```
Used solely to save the user's scripts, saved script library, interview cue cards, display settings (speed, font size, opacity, mirror), overlay position/size, and optional local Pro license state in chrome.storage.local on the user's device.
```

### `activeTab`
```
Grants temporary access to the currently active tab only when the user explicitly clicks the OverPrompter toolbar icon or presses Alt+Shift+L to show or hide the transparent teleprompter overlay on that tab.
```

### `scripting`
```
Used solely to inject the teleprompter overlay UI into the active tab when invoked by the user via the popup or Alt+Shift+L shortcut. No scripts are injected automatically or in the background.
```

### Host Permission (`https://api.gumroad.com/*`)
```
Used exclusively to verify an optional user-entered OverPrompter Pro license key against Gumroad's public license verification endpoint (POST https://api.gumroad.com/v2/licenses/verify). If the user does not activate Pro, the extension makes zero network requests.
```

---

## 3. Remote Code
- **Are you using remote code?** → Select **No, I am not using Remote code**
- *(All JavaScript, CSS, HTML, and starter templates are bundled directly inside the extension ZIP.)*

---

## 4. Data Usage Disclosures

- **What user data do you plan to collect from users now or in the future?**
  - Check **Authentication information** *(only if the user voluntarily enters a Gumroad Pro license key; sent solely to `api.gumroad.com` to verify the purchase and cached locally).*
  - Check **Personally identifiable information** *(the buyer email returned by Gumroad upon license verification is stored locally in `chrome.storage.local` to display masked as "Licensed to xx***@example.com"; it is never transmitted elsewhere).*
  - Leave all other categories **unchecked** (scripts, cue cards, settings, Voice-Pause microphone loudness analysis, Practice Stage camera mirror, and local practice recordings stay 100% on the user's device and are never uploaded).
- **Certifications (check all 3):**
  - `[x]` I do not sell or transfer user data to third parties, outside of the approved use cases
  - `[x]` I do not use or transfer user data for purposes that are unrelated to my item's single purpose
  - `[x]` I do not use or transfer user data to determine creditworthiness or for lending purposes

---

## 5. Privacy Policy URL
```
https://teleprompter.ripplestudio.tech/privacy
```
