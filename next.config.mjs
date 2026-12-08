/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.TDST_BUILD_DIR || ".next",
  serverExternalPackages: ["firebase-admin", "@libsql/client"],
};

export default nextConfig;
