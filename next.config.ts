import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    // ⚠️ ADVERTENCIA: Esto permite que el build sea exitoso incluso si hay errores de TypeScript.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;