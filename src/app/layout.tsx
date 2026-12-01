import type { Metadata } from "next";
import "@carbon/charts-react/styles.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "District Integrated Service Administrative, Purba Medinipur",
  description:
    "A secure district services and administrative workspace for Purba Medinipur.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="cds--g10">{children}</body>
    </html>
  );
}
