## Publish checklist — Chrome Web Store

### 1) Replace placeholders
- `support@example.com` → your support email
- `https://example.com/upgrade` → your real checkout/landing page
- (optional) Implement real license validation in `extension/src/licensing.js`

### 2) Icons
This template uses `assets/icon.svg`. For best compatibility, export PNG icons:
- 16×16
- 48×48
- 128×128

Then update `extension/manifest.json` to point to PNG files.

### 3) Privacy policy URL
Chrome Web Store expects a **public URL**.
Easy option: publish `docs/PRIVACY_POLICY.md` via GitHub Pages.

### 4) Package
- Run `npm run zip`
- Upload `dist/focusguard.zip` to Chrome Web Store

### 5) Store listing
Use `docs/STORE_LISTING_RU.md` as a base (title, short description, full description).

### 6) Permissions
FocusGuard currently uses:
- `<all_urls>` for content script site blocking

If you want tighter permissions, consider migrating to `declarativeNetRequest` rules per-domain.

