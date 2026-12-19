import type { NextConfig } from "next";

const apiUrl = (process.env.API_URL ?? "http://localhost:5000").replace(/\/$/, "");

const config: NextConfig = {
  // Proxying keeps the API and auth cookies on the site's own origin: no CORS, no third-party cookies.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default config;
