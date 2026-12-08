import type { Metadata } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SpaceProvider } from "@/engine/SpaceProvider";
import { TopBar } from "@/components/TopBar";

const pixel = Press_Start_2P({ weight: "400", subsets: ["latin"], variable: "--font-pixel" });
const body = VT323({ weight: "400", subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "The Darrin Schwartz Telescope",
  description: "A space-themed study game for AICE Global Perspectives.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pixel.variable} ${body.variable}`}>
      <body>
        <AuthProvider>
          <SpaceProvider>
            <TopBar />
            <main className="main">{children}</main>
          </SpaceProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
