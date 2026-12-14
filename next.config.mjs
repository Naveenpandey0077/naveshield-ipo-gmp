/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export -> `out/` folder, deploy directly to Cloudflare Pages.
  output: 'export',
  // next/image optimisation needs a server; static export must use unoptimized images.
  images: { unoptimized: true },
  // /past-ipo -> /past-ipo/index.html so Cloudflare Pages serves clean URLs.
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
