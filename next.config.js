/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        destination: "https://mn-tools.vercel.app/:path*",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;

