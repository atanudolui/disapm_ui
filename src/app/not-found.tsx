import Link from "next/link";
import { AppBreadcrumbs } from "@/components/app-breadcrumbs";

export default function NotFound() {
  return (
    <main className="dashboard-main" id="main-content">
      <AppBreadcrumbs />
      <section className="dashboard-hero" aria-labelledby="not-found-title">
        <p className="dashboard-eyebrow">PAGE NOT FOUND</p>
        <h1 id="not-found-title" className="dashboard-title">
          This page does not exist
        </h1>
        <p className="dashboard-description">
          Return to the dashboard or use the navigation to continue.
        </p>
        <Link href="/dashboard">Go to dashboard</Link>
      </section>
    </main>
  );
}
