import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    const externalLegacyRequest = [{ type: "header" as const, key: "x-favforge-internal-locale" }];

    return [
      { source: "/en", destination: "/", permanent: true, missing: externalLegacyRequest },
      { source: "/en/generator", destination: "/generator", permanent: true, missing: externalLegacyRequest },
      { source: "/en/:path*", destination: "/:path*", permanent: true, missing: externalLegacyRequest },
    ];
  },
};

export default nextConfig;
