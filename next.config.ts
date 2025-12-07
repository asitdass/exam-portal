import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ["mongoose"], // Keeps Mongoose out of the client bundle
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com', // Allow Google Login profile pictures
      },
      {
        protocol: 'https',
        hostname: 'drive.google.com', // Allow images from Google Drive (for questions)
      }
    ],
  },
};

export default nextConfig;