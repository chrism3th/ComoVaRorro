import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const overused = localFont({
  variable: "--font-overused",
  src: [
    { path: "./fonts/OverusedGrotesk-Medium.woff2", weight: "500" },
    { path: "./fonts/OverusedGrotesk-Bold.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: "ComoVaRorro",
  description: "Cómo va Rorro en Ingeniería Civil Electrónica, UFRO",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${overused.variable} h-full font-sans antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
