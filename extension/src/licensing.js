// Starter offline validation: replace with server-side verification.
// Recommended flow:
// 1) User buys on your site (Stripe Checkout)
// 2) Backend issues a license key (signed / stored)
// 3) Extension calls backend to validate and unlock premium

export function validateLicenseKeyOffline(key) {
  const k = String(key || "").trim().toUpperCase();
  // Example format: FG-XXXX-XXXX-XXXX (letters/digits)
  if (!/^FG-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(k)) return { ok: false };
  return { ok: true, normalized: k };
}

