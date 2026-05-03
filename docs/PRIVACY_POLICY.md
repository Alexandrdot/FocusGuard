## Privacy Policy — FocusGuard

Last updated: 2026-05-04

### Summary
FocusGuard is a browser extension that blocks distracting websites during focus sessions and stores your settings in Chrome storage.

### Data we collect
FocusGuard **does not** collect personal information by default.

The extension stores the following data **locally in your browser** (Chrome storage):
- Block list (hostnames you choose to block)
- Timer settings (default minutes)
- Focus session state (on/off, remaining time)
- Optional: license key you enter to unlock premium (if you use that feature)

### How we use data
- To provide the core functionality (blocking sites and running the timer)
- To keep your settings between browser restarts

### Data sharing
FocusGuard does **not** sell or share your data with third parties.

If you click “Upgrade”, the extension may open your website (e.g., Stripe Checkout) in a new tab. Any information you provide on that website is governed by that website’s privacy policy.

### Network access
The current template version does not require contacting any server to work.
If you later integrate license validation with your backend, update this policy to describe:
- what endpoint is called,
- what data is sent (e.g., license key),
- retention and security measures.

### Permissions explanation
- `storage`: save your settings
- `alarms`: keep the timer ticking
- `notifications`: notify when a focus session ends
- `tabs`: read the current tab URL only when you press “Block this domain”
- `host_permissions <all_urls>`: needed to run the content script that blocks sites

### Contact
Support email: `support@example.com`

