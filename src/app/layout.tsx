
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MediCare AI | Clinical Workspace",
  description:
    "AI-assisted patient monitoring and healthcare management platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
