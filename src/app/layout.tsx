import type { Metadata } from "next";
import { Schibsted_Grotesk, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const grotesk = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const code = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://diginjector.vercel.app"),
  title: "Digi Injector",
  description: "Build Digispark DigiKeyboard sketches without writing code.",
  openGraph: {
    images: [{ url: "/social/social-preview.png", width: 1280, height: 640 }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/social/social-preview.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${code.variable}`}>
      <body className="bg-ground font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
