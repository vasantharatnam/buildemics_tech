import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Buildemics Student Directory",
  description: "Buildemics student research and project profiles",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <nav aria-label="Home"><Link href="/">Buildemics</Link></nav>
        {children}
      </body>
    </html>
  );
}
