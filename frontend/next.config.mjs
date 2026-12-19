/** @type {import('next').NextConfig} */
export default {
  devIndicators: false,
  reactStrictMode: false, // the 3D engine boots once and owns the canvas
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  compress: true,
  async headers() {
    return [
      { source: '/tex/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/intro/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }] },
    ];
  },
};
