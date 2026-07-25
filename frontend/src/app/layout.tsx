import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HiDevs - Agent Builder",
  description: "Build, configure, test, and deploy custom AI Agents powered by Lyzr Platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-gradient-to-b from-[#f8fafc] via-white to-slate-100 text-slate-900">
        {children}
      </body>
    </html>
  );
}
