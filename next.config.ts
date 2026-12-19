import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const ipLokal = Object.values(networkInterfaces())
  .flatMap((daftar) => daftar ?? [])
  .filter((iface) => iface.family === "IPv4" && !iface.internal)
  .map((iface) => iface.address);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

let supabaseHost: string | undefined;

try {
  if (supabaseUrl) {
    supabaseHost = new URL(supabaseUrl).hostname;
  }
} catch {
  supabaseHost = undefined;
}

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.100.17", ...ipLokal],
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    qualities: [70, 75],
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
