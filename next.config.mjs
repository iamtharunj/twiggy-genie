// 'unsafe-inline' for scripts: the page is prerendered, so there is no request to make a nonce for. Nothing on the page
// renders HTML from users or models, and connect-src keeps the browser talking to this site only.
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  serverExternalPackages: ['pg'],
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'Permissions-Policy', value: 'microphone=(self), geolocation=(self), camera=()' },
        ...(process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy', value: csp }] : []),
      ] },
      // Dish pictures rarely change, and phones on mobile data should not fetch them twice.
      { source: '/:file(food/.+|genie)\\.webp', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
};
