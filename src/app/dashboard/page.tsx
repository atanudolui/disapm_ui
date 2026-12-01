"use client";

import { ArrowRight, RainDrop, Report } from "@carbon/icons-react";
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
import { AppHeader } from "@/components/app-header";
import { getApiUrl } from "@/lib/api-url";
import { fetchGet } from "@/lib/fetch-get";
import { MODULES } from "@/lib/modules";
import { useEffect, useState } from "react";

const IS_DEMO_LOGIN =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_DEMO_LOGIN === "true";

interface UserProfile {
  id: string;
  username: string;
  name: string;
  role: "user" | "admin" | "super_admin";
  moduleRoles?: Record<string, "user" | "admin">;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoSession, setIsDemoSession] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetchGet(`${getApiUrl()}/auth/me`, {
          credentials: "include",
        });
        if (response.status === 401) {
          if (IS_DEMO_LOGIN) {
            const username = sessionStorage.getItem("demo-login-username");
            if (username && active) {
              setIsDemoSession(true);
              setUser({
                id: "demo",
                username,
                name: username,
                role: "admin",
                moduleRoles: { chhath_puja: "admin" },
              });
            } else {
              router.replace("/login");
            }
          } else {
            router.replace("/login");
          }
          return;
        }
        if (!response.ok) throw new Error("Unable to load your profile.");
        const profile: UserProfile = await response.json();
        if (active) setUser(profile);
      } catch {
        if (active) setError("Cannot reach the authentication service. Please try again.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    if (isDemoSession) {
      sessionStorage.removeItem("demo-login-username");
      router.replace("/login");
      return;
    }
    try {
      const response = await fetch(`${getApiUrl()}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Sign-out failed.");
      router.replace("/login");
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }

  const availableModules = user
    ? MODULES.filter(
        (module) =>
          user.role === "super_admin" ||
          user.moduleRoles?.[module.id] !== undefined,
      )
    : [];

  return (
    <>
      <AppHeader user={user} onSignOut={handleLogout} />
      <main className="dashboard-main module-hub" id="main-content">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            {error && (
              <InlineNotification
                kind="error"
                lowContrast
                title="Dashboard unavailable"
                subtitle={error}
              />
            )}
            {user && (
              <section className="dashboard-hero module-hub__hero">
                <p className="dashboard-eyebrow">WORKSPACE</p>
                <h1 className="dashboard-title">Your modules</h1>
                <p className="dashboard-description">
                  Open a module to continue. The modules shown here match your assigned access.
                </p>
              </section>
            )}
            {isDemoSession && (
              <InlineNotification
                kind="info"
                lowContrast
                hideCloseButton
                title="Development demo session"
                subtitle="Demo access is local to this browser and does not change PostgreSQL."
              />
            )}
            {isLoading && <p role="status">Checking your session...</p>}
            {!isLoading && !user && !error && (
              <p role="status">Redirecting to sign in...</p>
            )}
          </Column>

          {availableModules.map((module) => {
            const moduleRole =
              user?.role === "super_admin"
                ? "Super Admin"
                : user?.moduleRoles?.[module.id] === "admin"
                  ? "Administrator"
                  : "User";
            const Icon = module.icon === "rainDrop" ? RainDrop : Report;
            return (
              <Column key={module.id} sm={4} md={4} lg={5}>
                <Tile className="module-card">
                  <div className="module-card__topline">
                    <span className="module-card__icon" aria-hidden="true">
                      <Icon size={24} />
                    </span>
                    <Tag type={moduleRole === "User" ? "blue" : "purple"}>
                      {moduleRole}
                    </Tag>
                  </div>
                  <h2>{module.name}</h2>
                  <p>{module.description}</p>
                  <Button
                    as={Link}
                    href={module.dashboardPath}
                    renderIcon={ArrowRight}
                    iconDescription="Open module"
                    className="module-card__action"
                  >
                    Open module
                  </Button>
                </Tile>
              </Column>
            );
          })}

          {!isLoading && user && availableModules.length === 0 && (
            <Column sm={4} md={8} lg={16}>
              <Tile className="module-hub__empty">
                <h2>No modules assigned yet</h2>
                <p>
                  Ask a workspace administrator to give you access to a module.
                </p>
              </Tile>
            </Column>
          )}
        </Grid>
      </main>
    </>
  );
}
