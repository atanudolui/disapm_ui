import type { Metadata } from "next";
import "@carbon/charts-react/styles.css";
import { AppFooter } from "@/components/app-footer";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "District Integrated Service Administrative, Purba Medinipur",
  description:
    "A secure district services and administrative workspace for Purba Medinipur.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="cds--g10">
        <AppShell>
          <div className="app-content">{children}</div>
        </AppShell>
        <AppFooter />
      </body>
    </html>
  );
}
