import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Okta Universal App",
  description:
    "Multi-tenant demonstration platform showcasing Okta Customer Identity (CIAM) and Workforce extensibility features.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
