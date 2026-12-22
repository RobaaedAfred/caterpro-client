import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CaterPro | Catering for every gathering", template: "%s | CaterPro" },
  description: "Compare catering packages, see the price per plate, and book for weddings, offices and family events.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
