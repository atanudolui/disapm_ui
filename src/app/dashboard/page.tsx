"use client";

import {
  ArrowRight,
  Document,
  RainDrop,
  Report,
  Security,
  UserMultiple,
} from "@carbon/icons-react";
import {
  Button,
  Column,
  Grid,
  InlineNotification,
  Tag,
  Tile,
} from "@carbon/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { AppBreadcrumbs } from "@/components/app-breadcrumbs";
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
  const availableServiceCount = availableModules.reduce(
    (count, module) => count + module.links.length,
    0,
  );
  const reportLinkCount = availableModules.reduce(
    (count, module) =>
      count +
      module.links.filter((link) => link.icon === "report").length,
    0,
  );
  const quickAccessLinks = availableModules.flatMap((module) =>
    module.links.map((link) => ({
      ...link,
      moduleName: module.name,
    })),
  );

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
                title="Dashboard unavailable"
                subtitle={error}
              />
            )}
            {user && (
              <section
                className="common-dashboard-hero"
                aria-label="Welcome to District Integrated Services Application"
              >
                <div className="dashboard-banner__brand">
                  <Image
                    className="dashboard-banner__emblem"
                    src="/district-ashoka-emblem.jpeg"
                    alt="Ashoka emblem"
                    width={768}
                    height={914}
                    sizes="(max-width: 32rem) 3rem, (max-width: 48rem) 5rem, 7.5rem"
                    priority
                  />
                  <div className="dashboard-banner__copy">
                    <p className="dashboard-banner__welcome">Welcome to</p>
                    <h1 className="dashboard-banner__title">
                      District Integrated Services Application
                    </h1>
                    <p className="dashboard-banner__district">
                      Purba Medinipur District
                    </p>
                    <p className="dashboard-banner__tagline">
                      One Platform. Multiple Services. Citizen-Centric Governance.
                    </p>
                  </div>
                </div>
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

          {user && (
            <>
              <Column sm={4} md={4} lg={4}>
                <Tile className="dashboard-stat">
                  <span className="dashboard-stat__icon" aria-hidden="true">
                    <UserMultiple size={24} />
                  </span>
                  <div>
                    <strong>{availableModules.length}</strong>
                    <span>Assigned services</span>
                  </div>
                </Tile>
              </Column>
              <Column sm={4} md={4} lg={4}>
                <Tile className="dashboard-stat">
                  <span className="dashboard-stat__icon dashboard-stat__icon--teal" aria-hidden="true">
                    <Document size={24} />
                  </span>
                  <div>
                    <strong>{availableServiceCount}</strong>
                    <span>Available services</span>
                  </div>
                </Tile>
              </Column>
              <Column sm={4} md={4} lg={4}>
                <Tile className="dashboard-stat">
                  <span className="dashboard-stat__icon dashboard-stat__icon--violet" aria-hidden="true">
                    <Report size={24} />
                  </span>
                  <div>
                    <strong>{reportLinkCount}</strong>
                    <span>Report services</span>
                  </div>
                </Tile>
              </Column>
              <Column sm={4} md={4} lg={4}>
                <Tile className="dashboard-stat">
                  <span className="dashboard-stat__icon dashboard-stat__icon--orange" aria-hidden="true">
                    <Security size={24} />
                  </span>
                  <div>
                    <strong>Role based</strong>
                    <span>Secure access</span>
                  </div>
                </Tile>
              </Column>
              <Column sm={4} md={8} lg={16}>
                <section className="dashboard-section-heading">
                  <p className="dashboard-eyebrow">OUR SERVICES</p>
                  <h2>Your services</h2>
                  <p>Open a service assigned to your account.</p>
                </section>
              </Column>
            </>
          )}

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
                <Link
                  href={module.dashboardPath}
                  className="module-card-link"
                  aria-label={`Go to ${module.name} service`}
                >
                  <Tile
                    className={`module-card${
                      module.id === "chhath_puja"
                        ? " module-card--chhath-puja"
                        : module.id === "judicial_munsikhana"
                          ? " module-card--judicial-munsikhana"
                          : ""
                    }`}
                  >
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
                    <span className="module-card__arrow" aria-hidden="true">
                      <ArrowRight size={24} />
                    </span>
                  </Tile>
                </Link>
              </Column>
            );
          })}

          {!isLoading && user && availableModules.length === 0 && (
            <Column sm={4} md={8} lg={16}>
              <Tile className="module-hub__empty">
                <h2>No services assigned yet</h2>
                <p>
                  Ask a workspace administrator to give you access to a service.
                </p>
              </Tile>
            </Column>
          )}

          {user && quickAccessLinks.length > 0 && (
            <Column sm={4} md={8} lg={16}>
              <section className="dashboard-section-heading dashboard-section-heading--quick">
                <p className="dashboard-eyebrow">QUICK ACCESS</p>
                <h2>Continue from here</h2>
              </section>
              <div className="dashboard-quick-access">
                {quickAccessLinks.map((link) => {
                  const Icon =
                    link.icon === "rainDrop"
                      ? RainDrop
                      : link.icon === "report"
                        ? Report
                        : ArrowRight;
                  return (
                    <Button
                      as={Link}
                      kind="secondary"
                      href={link.href}
                      renderIcon={Icon}
                      key={`${link.moduleName}-${link.href}`}
                      className="dashboard-quick-access__link"
                    >
                      {link.label}
                    </Button>
                  );
                })}
              </div>
            </Column>
          )}
        </Grid>
      </main>
    </>
  );
}
