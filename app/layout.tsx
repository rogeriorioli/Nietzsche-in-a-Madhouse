import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nietzsche in a Madhouse — The Contrarian Philosopher AI",
  description:
    "Consult Nietzsche in a Madhouse for devastatingly sophisticated philosophical arguments against any obvious decision in your life.",
  keywords: ["philosophy", "devil's advocate", "nietzsche", "madhouse", "ai", "gemini", "humor", "existentialism"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Inter:wght@300;400;500;600&family=Crimson+Text:ital,wght@0,400;0,600;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
