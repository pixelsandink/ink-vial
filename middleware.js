// Edge Middleware - keeps the shop behind a password until launch.
// The countdown page (/) and all assets stay public. The shop pages
// redirect to the countdown unless the visitor has unlocked access
// (a cookie set by /api/unlock after entering the correct password).
//
// Set SITE_PASSWORD in Vercel env vars. Optionally SITE_ACCESS_TOKEN
// (any random string) - must match between here and /api/unlock; both
// default to the same value if unset.
//
// To OPEN the site to everyone at launch, set SITE_OPEN=true in Vercel
// (or just delete this file and redeploy).

export const config = {
  matcher: [
    '/shop', '/shop.html',
    '/product', '/product.html',
    '/about', '/about.html',
    '/faq', '/faq.html',
    '/how-it-works', '/how-it-works.html',
    '/contact', '/contact.html',
    '/success', '/success.html',
    '/', '/index', '/index.html',
    '/packs', '/packs.html',
    '/accessories', '/accessories.html',
    '/closed', '/closed.html'
  ]
};

// Auto-launch: the gate opens itself at this moment (8 June 2026, 08:00 BST).
const LAUNCH = Date.parse('2026-06-08T07:00:00Z');

// Christmas closure: from 17 December until the new year the shop pages show
// the "closed" storefront (closed.html) instead. About, FAQ, Contact and the
// legal pages stay open. Checkout is switched off over the same dates.
// (UK is on GMT in December, so these UTC times are UK midnight.)
const CLOSED_FROM = Date.parse('2026-12-17T00:00:00Z');
const REOPENS = Date.parse('2027-01-01T00:00:00Z');
const CLOSED_PAGES = ['/', '/index', '/index.html', '/shop', '/shop.html', '/product', '/product.html',
  '/packs', '/packs.html', '/accessories', '/accessories.html', '/how-it-works', '/how-it-works.html'];

export default function middleware(request) {
  const url = new URL(request.url);
  const now = Date.now();
  if (now >= CLOSED_FROM && now < REOPENS) {
    if (CLOSED_PAGES.includes(url.pathname)) return Response.redirect(url.origin + '/closed', 307);
  } else if (now >= REOPENS && (url.pathname === '/closed' || url.pathname === '/closed.html')) {
    return Response.redirect(url.origin + '/', 307);   // reopened: send anyone on the old page back to the shop
  }
  // These pages were never behind the launch gate below.
  if (['/', '/index', '/index.html', '/closed', '/closed.html'].includes(url.pathname)) return;

  // Launch switch - manual override to open early
  if (process.env.SITE_OPEN === 'true') return;

  // Automatic launch - once the clock passes 8am BST on launch day, everyone gets in
  if (Date.now() >= LAUNCH) return;

  const token = process.env.SITE_ACCESS_TOKEN || 'inkvial-early';
  const cookie = request.headers.get('cookie') || '';
  const unlocked = cookie.split(';').some(c => c.trim() === 'iv_access=' + token);

  if (unlocked) return; // allow through

  return Response.redirect(url.origin + '/?locked=1', 307);
}
