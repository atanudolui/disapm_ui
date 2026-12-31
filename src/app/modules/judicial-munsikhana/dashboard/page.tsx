"use client";

import {
  Button,
  Column,
  Grid,
  InlineNotification,
  Tag,
  Tile,
} from "@carbon/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { AppBreadcrumbs } from "@/components/app-breadcrumbs";
import { getApiUrl } from "@/lib/api-url";
import { fetchGet } from "@/lib/fetch-get";

interface UserProfile {
  name: string;
  username: string;
  role: "user" | "admin" | "super_admin";
  moduleRoles?: Record<string, "user" | "admin">;
}

export default function JudicialMunsikhanaDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetchGet(`${getApiUrl()}/auth/me`, {
          credentials: "include",
        });
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("Unable to load your profile.");
        const profile: UserProfile = await response.json();
        if (active) setUser(profile);
      } catch {
        if (active) {
          setError("Cannot reach the authentication service. Please try again.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [router]);

  const hasAccess =
    user?.role === "super_admin" ||
    Boolean(user?.moduleRoles?.judicial_munsikhana);

  async function handleLogout() {
    await fetch(`${getApiUrl()}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    router.replace("/login");
  }

  return (
    <>
      <AppHeader user={user} onSignOut={handleLogout} />
      <main className="dashboard-main module-hub" id="main-content">
        <AppBreadcrumbs />
        <Grid>
          <Column sm={4} md={8} lg={16}>
            {error && (
              <InlineNotification
                kind="error"
                lowContrast
                title="Judicial Munsikhana dashboard unavailable"
                subtitle={error}
              />
            )}
            {isLoading && <p role="status">Checking your session...</p>}
            {!isLoading && user && !hasAccess && (
              <Tile className="dashboard-module-empty">
                <p className="dashboard-eyebrow">SERVICE ACCESS</p>
                <h1 className="dashboard-title">
                  No Judicial Munsikhana access
                </h1>
                <p className="dashboard-description">
                  Ask a workspace administrator to assign you a role in this
                  service.
                </p>
              </Tile>
            )}
            {!isLoading && user && hasAccess && (
              <section className="dashboard-hero module-hub__hero judicial-munsikhana-hero">
                <div className="judicial-munsikhana-hero__copy">
                  <p className="dashboard-eyebrow">SERVICE WORKSPACE</p>
                  <h1 className="dashboard-title">Judicial Munsikhana</h1>
                  <p className="dashboard-description">
                    Welcome, {user.name}. You have access to the Judicial
                    Munsikhana service.
                  </p>
                  <Tag type="purple">
                    {user.role === "super_admin"
                      ? "Super Admin"
                      : user.moduleRoles?.judicial_munsikhana === "admin"
                        ? "Administrator"
                        : "User"}
                  </Tag>
                  <Button
                    as={Link}
                    href="/modules/judicial-munsikhana/register"
                    kind="primary"
                    className="judicial-munsikhana-hero__action"
                  >
                    Open JM Register
                  </Button>
                </div>
              </section>
            )}
          </Column>
        </Grid>
      </main>
    </>
  );
}
