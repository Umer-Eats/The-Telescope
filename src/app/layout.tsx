import type { Metadata } from "next";

import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SpaceProvider } from "@/engine/SpaceProvider";
import { TopBar } from "@/components/TopBar";




export const metadata: Metadata = {
  title: "The Darrin Schwartz Telescope",
  description: "A space-themed study game for AICE Global Perspectives.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" >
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
