import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Adverse Event Classifier — PSI (draft)",
  description:
    "A draft tool that gives a preliminary classification of a psychedelic adverse event, based on the PSI Risk and Harms Typology.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
        <footer className="mx-auto w-full max-w-3xl px-5 py-8 text-xs text-slate-400">
          Draft tool · Psychedelic Safety Institute · Preliminary
          classifications for review only.
        </footer>
      </body>
    </html>
  );
}
