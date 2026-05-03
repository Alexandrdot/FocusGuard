## FocusGuard — Chrome Extension (MV3)

FocusGuard helps you stay focused by blocking distracting sites and running a simple focus timer. It’s designed to be **publishable to Chrome Web Store** and easy to monetize (upgrade screen + license key).

### Features
- **Site blocking**: block by hostname (e.g. `youtube.com`, `twitter.com`)
- **Focus timer**: start a session for N minutes
- **Pause / resume** focus session
- **Premium unlock (starter)**: enter a license key to unlock premium-only limits (stub; integrate with your backend later)

### Project structure
- `extension/` — Chrome extension source (no build step)
- `scripts/` — helper scripts (zip packaging)
- `docs/` — store listing + privacy policy templates

### Run locally
1. Open Chrome → `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `extension/` folder

### Build ZIP for upload

```bash
npm run zip
```

Output: `dist/focusguard.zip`

### Monetization (recommended)
This template uses “license key unlock”:
- You sell a key on your website (Stripe Checkout / Gumroad / etc.)
- User enters the key in extension → features unlock
- To make it real, replace the stub validation in `extension/src/licensing.js` with a call to your backend.

### Publish to Chrome Web Store
See `docs/STORE_LISTING_RU.md` and `docs/PRIVACY_POLICY.md`.

