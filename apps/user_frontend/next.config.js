/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/profile", destination: "/profile/orders", permanent: false },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "hellofi-new.s3.ap-south-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "d2mtboq75bgsvj.cloudfront.net", // ← add this
      },
    ],
  },
};

export default nextConfig;
