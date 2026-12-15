/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  trailingSlash: true,
  experimental: { cpus: 2 },
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};
export default config;
