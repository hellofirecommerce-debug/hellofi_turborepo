/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/profile", destination: "/profile/orders", permanent: false },
      // accessories have no landing page, only the product list
      {
        source: "/buy-used-accessories",
        destination: "/buy-used-accessories/products",
        permanent: false,
      },
      // menu, footer and home page links
      {
        source: "/premium",
        destination: "/buy-used-gadgets/products?section=luxe",
        permanent: false,
      },
      { source: "/buy", destination: "/buy-used-gadgets", permanent: false },
      { source: "/blog", destination: "/stories", permanent: false },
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
