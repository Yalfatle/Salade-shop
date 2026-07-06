/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allows product images hosted anywhere. Tighten this later if you want.
    remotePatterns: [{ protocol: "https", hostname: "**" }]
  }
};
export default nextConfig;
