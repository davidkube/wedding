import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  redirects() {
    return [{ source: "/welcome", destination: "/", permanent: true }];
  },
};

export default nextConfig;
