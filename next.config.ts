import type { NextConfig } from "next";

const s3Bucket =
  process.env.NEXT_PUBLIC_AWS_S3_BUCKET || "wanderwith-media-assets-812313738511";
const s3Region = process.env.NEXT_PUBLIC_AWS_S3_REGION || "us-east-1";

// env.resolveMediaUrl() falls back to the raw S3 host when
// NEXT_PUBLIC_MEDIA_HOSTNAME is unset, so next/image must allow it too.
const mediaHosts = Array.from(
  new Set(
    [
      process.env.NEXT_PUBLIC_MEDIA_HOSTNAME,
      `${s3Bucket}.s3.${s3Region}.amazonaws.com`,
      `${s3Bucket}.s3.amazonaws.com`,
    ].filter((host): host is string => Boolean(host)),
  ),
);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      ...mediaHosts.map((hostname) => ({
        protocol: "https" as const,
        hostname,
      })),
    ],
  },
  async headers() {
    return [
      {
        source: "/.well-known/:path*",
        headers: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
    ];
  },
};

export default nextConfig;
