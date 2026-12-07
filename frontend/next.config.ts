import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

function getPrivateNetworkOrigins(): string[] {
  const origins = new Set<string>();

  for (const interfaces of Object.values(networkInterfaces())) {
    for (const network of interfaces ?? []) {
      if (network.family !== "IPv4" || network.internal) continue;

      const [first, second] = network.address.split(".").map(Number);
      const isPrivate =
        first === 10 ||
        (first === 172 && second >= 16 && second <= 31) ||
        (first === 192 && second === 168);

      if (isPrivate) origins.add(network.address);
    }
  }

  return [...origins];
}

const nextConfig: NextConfig = {
  ...(process.env.NODE_ENV === "development" && {
    allowedDevOrigins: getPrivateNetworkOrigins(),
  }),
};

export default nextConfig;
