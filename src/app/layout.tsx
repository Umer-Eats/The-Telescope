import type { Metadata } from "next";

import "./globals.css";
import "./expedition.css";
import "./space-effects.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SpaceProvider } from "@/engine/SpaceProvider";
import { TopBar } from "@/components/TopBar";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/brand";




export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  applicationName: APP_NAME,
  description: APP_DESCRIPTION,
  icons: {
    icon: [
      { url: "/favicon-48.png?v=2", type: "image/png", sizes: "48x48" },
      { url: "/favicon-32.png?v=2", type: "image/png", sizes: "32x32" },
      { url: "/telescope-logo.svg?v=2", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: { url: "/favicon-180.png?v=2", sizes: "180x180", type: "image/png" },
  },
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
