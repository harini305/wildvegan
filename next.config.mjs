/** @type {import('next').NextConfig} */
const to = (source, destination) => ({ source, destination, permanent: true });

const nextConfig = {
  distDir: process.env.NEXT_DIST || '.next',
  // served as-is: no Vercel image transformations
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
  // the old Wix addresses land on the matching section of the one page
  async redirects() {
    return [
      ...['/menu', '/food-menu', '/experience-details', '/main-courses', '/healthful-beginnings', '/cooked-menu', '/raw-menu', '/recipes-1', '/recipes-1/:p*', '/recipes-1-3/:p*'].map((s) => to(s, '/#menu')),
      ...['/desserts', '/sugar-freedesserts', '/recipes-2-1/:p*'].map((s) => to(s, '/#desserts')),
      ...['/tea', '/herbal-tea-blends', '/probiotics', '/juices', '/recipes-1-2/:p*', '/recipes-2-2/:p*', '/recipes-2/:p*'].map((s) => to(s, '/#drinks')),
      to('/our-vision', '/#story'),
      to('/contact-us', '/#visit'),
      to('/reservations', '/#visit'),
      to('/blog', '/'),
      to('/post/:p*', '/'),
    ];
  },
};
export default nextConfig;
