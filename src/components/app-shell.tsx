"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { getApiUrl } from "@/lib/api-url";
import { fetchGet } from "@/lib/fetch-get";

type UserRole = "user" | "admin" | "super_admin";

interface UserProfile {
  id?: string;
  username?: string;
  name: string;
  role?: UserRole;
  moduleRoles?: Record<string, "user" | "admin">;
}

const IS_DEMO_LOGIN =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_DEMO_LOGIN === "true";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const hasLoadedProfile = useRef(false);
  const isPublicRoute = pathname === "/" || pathname === "/login";

  useEffect(() => {
    if (isPublicRoute || hasLoadedProfile.current) return;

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
              setUser({
                id: "demo",
                username,
                name: username,
                role: "admin",
                moduleRoles: { chhath_puja: "admin" },
              });
              hasLoadedProfile.current = true;
              return;
            }
          }
          if (active) router.replace("/login");
          return;
        }

        if (!response.ok) throw new Error("Unable to load your profile.");
        const profile: UserProfile = await response.json();
        if (active) {
          setUser(profile);
          hasLoadedProfile.current = true;
        }
      } catch (error) {
        console.error("Unable to load the shared application profile.", error);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [isPublicRoute, router]);

  async function handleLogout() {
    if (IS_DEMO_LOGIN) {
      const demoUsername = sessionStorage.getItem("demo-login-username");
      if (demoUsername) {
        sessionStorage.removeItem("demo-login-username");
        setUser(null);
        hasLoadedProfile.current = false;
        router.replace("/login");
        return;
      }
    }

    try {
      const response = await fetch(`${getApiUrl()}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Sign-out failed.");
      setUser(null);
      hasLoadedProfile.current = false;
      router.replace("/login");
    } catch {
      window.alert("Could not sign out. Please try again.");
    }
  }

  return (
    <>
      {!isPublicRoute && <AppHeader user={user} onSignOut={handleLogout} />}
      {children}
    </>
  );
}
