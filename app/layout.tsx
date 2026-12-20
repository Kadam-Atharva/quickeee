import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Footer } from "@/components/Footer";
import { ToastHost } from "@/components/ToastHost";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "STRIDE. — Independent Sneaker & Drop Store",
  description:
    "Curated urban footwear drops with fast checkout. Built with Next.js for the Quickeee Engineering Assignment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-ink font-sans selection:bg-accent/20 selection:text-ink">
        <StoreProvider>
          <div className="flex min-h-screen flex-col pb-12">
            {children}
          </div>
          <ToastHost />
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
