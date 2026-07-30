// Set DEV_HOST in .env.local to your machine's LAN address (no http://, no port)
// when you want to open the site on your phone. Next blocks cross-origin requests
// to /_next/* in dev, which serves the HTML but silently kills all JavaScript --
// the page looks fine and nothing is clickable.
// `npm run dev` prints the address next to "Network:".
const lan = [process.env.DEV_HOST].filter(Boolean);

/** @type {import('next').NextConfig} */
export default {
  // No images anywhere in this app, so skip the optimizer entirely.
  // Keeps `sharp` and its libvips CVEs out of the runtime path.
  images: { unoptimized: true },
  allowedDevOrigins: lan,
};
