import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import { VisitorTracker } from "@/components/VisitorTracker";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Muhit — Full-Stack & Frontend Software Engineer",
  description:
    "Modern monochrome SaaS developer portfolio showcasing full-stack architecture, design systems, and high-performance web applications.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${bricolage.variable} dark`}
    >
      <body className="min-h-screen bg-[#0B0B0B] text-[#F5F0E6] antialiased selection:bg-[#F5F0E6] selection:text-[#0B0B0B]">
        <SmoothScroll />
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
