// Fixed: Added React import to resolve "Cannot find namespace 'React'" for React.ReactNode
import React from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oprent - Why Buy Take Rent",
  description: "A peer-to-peer rental marketplace where users can lend and rent products across various categories like electronics, vehicles, fashion, and more.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}