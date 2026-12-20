import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allows this LAN IP to reach dev-only resources (HMR websocket, etc.)
  // when testing from another device (e.g. a Windows laptop) on the same
  // network. Dev-only; not used in production builds.
  allowedDevOrigins: ["192.168.0.158", "palm-exclusive-commute.ngrok-free.dev"],
};

export default nextConfig;
