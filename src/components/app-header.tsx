"use client";

import {
  ArrowLeft,
  Close,
  Menu,
  RainDrop,
  Report,
  UserMultiple,
} from "@carbon/icons-react";
import { Button, Header, HeaderName } from "@carbon/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MODULES } from "@/lib/modules";

type UserRole = "user" | "admin" | "super_admin";

interface AppHeaderProps {
  user?: {
    name: string;
    username?: string;
    role?: UserRole;
    moduleRoles?: Record<string, "user" | "admin">;
  } | null;
  onSignOut: () => void;
  ariaLabel?: string;
  variant?: "default" | "login";
}

export function AppHeader({
  user,
  onSignOut,
  ariaLabel = "District Integrated Service Administrative Portal",
  variant = "default",
}: AppHeaderProps) {
  const pathname = usePathname();
  const [isNavigationOpen, setIsNavigationOpen] = useState(false);

  const closeNavigation = () => setIsNavigationOpen(false);
  const availableModules = MODULES.filter(
    (module) =>
      user?.role === "super_admin" ||
      user?.moduleRoles?.[module.id] !== undefined ||
      (user !== null && user !== undefined && user.moduleRoles === undefined),
  );
  const homeHref = "/dashboard";

  return (
    <Header
      className={`app-shell-header${
        variant === "login" ? " app-shell-header--login" : ""
      }`}
      aria-label={ariaLabel}
    >
      <Button
        className="app-header__menu"
        kind="ghost"
        hasIconOnly
        renderIcon={isNavigationOpen ? Close : Menu}
        iconDescription={
          isNavigationOpen ? "Close navigation" : "Open navigation"
        }
        aria-label={isNavigationOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={isNavigationOpen}
        aria-controls="app-side-navigation"
        onClick={() => setIsNavigationOpen((open) => !open)}
      />
      <Image
        className="app-header__emblem"
        src="/ashoka-emblem.jpeg"
        alt=""
        width={36}
        height={36}
        aria-hidden
      />
      <HeaderName
        as={Link}
        href={homeHref}
        prefix=""
      >
        District Integrated Service Administrative Portal · Purba Medinipur
      </HeaderName>
      {user && isNavigationOpen && (
        <button
          className="app-header__backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={closeNavigation}
        />
      )}
      {user && (
        <nav
        id="app-side-navigation"
        className={`app-header__nav${
          isNavigationOpen ? " app-header__nav--open" : ""
        }`}
        aria-label="Main navigation"
        aria-hidden={!isNavigationOpen}
        inert={!isNavigationOpen}
      >
        <section className="app-header__workspace" aria-labelledby="workspace-nav-title">
          <h2 id="workspace-nav-title" className="app-header__module-title">
            Workspace
          </h2>
          <div className="app-header__module-links">
            <Button
              as={Link}
              kind="ghost"
              href="/dashboard"
              aria-current={pathname === "/dashboard" ? "page" : undefined}
              onClick={closeNavigation}
            >
              Dashboard
            </Button>
          </div>
        </section>
        <h2 className="app-header__section-label">Services</h2>
        {availableModules.map((module) => (
          <section
            className="app-header__module"
            key={module.id}
            aria-labelledby={`module-nav-${module.id}`}
          >
            <h2 id={`module-nav-${module.id}`} className="app-header__module-title">
              {module.name}
            </h2>
            <div className="app-header__module-links">
              {module.links.map(({ label, href, icon }) => (
                <Button
                  as={Link}
                  kind="ghost"
                  href={href}
                  key={href}
                  renderIcon={icon === "rainDrop" ? RainDrop : icon === "report" ? Report : undefined}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={closeNavigation}
                >
                  {label}
                </Button>
              ))}
            </div>
          </section>
        ))}
        {user && availableModules.length === 0 && (
          <p className="app-header__no-modules">
            No service access assigned. Ask an administrator to grant access.
          </p>
        )}
        {user && (
          <section
            className="app-header__account"
            aria-labelledby="account-nav-title"
          >
            <h2 id="account-nav-title" className="app-header__module-title">
              Account
            </h2>
            <div className="app-header__module-links">
              <Button
                as={Link}
                kind="ghost"
                href="/change-password"
                aria-current={pathname === "/change-password" ? "page" : undefined}
                onClick={closeNavigation}
              >
                Change password
              </Button>
              {(user.role === "admin" || user.role === "super_admin") && (
                <Button
                  as={Link}
                  kind="ghost"
                  href="/users"
                  renderIcon={UserMultiple}
                  aria-current={pathname === "/users" ? "page" : undefined}
                  onClick={closeNavigation}
                >
                  Users
                </Button>
              )}
            </div>
          </section>
        )}
        </nav>
      )}
      <div className="app-header__actions">
        {user && (
          <span
            className="app-header__user"
            title={user.username ?? user.name}
          >
            {user.name}
          </span>
        )}
        {user && (
          <Button kind="ghost" renderIcon={ArrowLeft} onClick={onSignOut}>
            Sign out
          </Button>
        )}
      </div>
    </Header>
  );
}
