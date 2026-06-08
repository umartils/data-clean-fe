import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataScrub YMN — Data Cleaning Tool",
  description: "Bersihkan dan filter data CSV & Excel dengan mudah",
  icons: {
    icon: "/assets/cropped-logo-masjid-nusantara.png", // ambil dari public
    shortcut: "/assets/cropped-logo-masjid-nusantara.png",
    apple: "/assets/cropped-logo-masjid-nusantara.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
