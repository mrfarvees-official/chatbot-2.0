import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/features/navbar/header";
import ChatWidget from "@/features/chatbot/chat-widget";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP ?? "DataBridge",
  description: "Organize applications, invite teammates and manage workspace access with DataBridge.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const preference = localStorage.getItem("theme");
            document.documentElement.classList.toggle("dark",
              preference === "dark" || (!preference && matchMedia("(prefers-color-scheme: dark)").matches));
          } catch {}
        ` }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Header />
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
