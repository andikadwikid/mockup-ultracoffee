import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Archivo is a variable font. The width axis (62% to 125%) gives the headlines
// their condensed shape, so the whole site needs only this one file.
const archivo = localFont({
  src: "./fonts/Archivo.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ULTRA COFFEE", template: "%s | ULTRA COFFEE" },
  description:
    "Single-origin coffee from five Indonesian highlands, sent whole or ground for the way you brew.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
