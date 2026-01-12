import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EmTrack - ระบบลงเวลาเข้า-ออกงาน",
  description: "Mobile attendance system with GPS and face verification",
  manifest: "/manifest.json",
  themeColor: "#8b5cf6",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
