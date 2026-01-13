import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EmTrack - ระบบลงเวลาเข้า-ออกงาน",
  description: "Mobile attendance system with GPS and face verification",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0088FF", // Updated to new blue theme
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import { SettingsProvider } from "@/contexts/SettingsContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>
        <SettingsProvider>
          {children}
        </SettingsProvider>
      </body>
    </html>
  );
}
