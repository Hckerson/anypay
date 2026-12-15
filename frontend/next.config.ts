import type { NextConfig } from "next";
import { TOKEN_LOGO_PATTERNS } from "./lib/brand/logo-hosts";
import { BILL_ROUTES, HOME_ROUTE } from "./lib/constants";

const nextConfig: NextConfig = {
    images: {
        remotePatterns: TOKEN_LOGO_PATTERNS.map((pattern) => ({ ...pattern })),
    },
    async redirects() {
        return Object.values(BILL_ROUTES).map((source) => ({ source, destination: HOME_ROUTE, permanent: false }));
    },
};

export default nextConfig;
