"use client";

import { Add } from "@carbon/icons-react";
import {
  Button,
  Column,
  Grid,
  InlineNotification,
  Tile,
} from "@carbon/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppBreadcrumbs } from "@/components/app-breadcrumbs";
import { AppHeader } from "@/components/app-header";
import { getApiUrl } from "@/lib/api-url";
import { fetchGet } from "@/lib/fetch-get";

interface UserProfile {
  name: string;
  username: string;
  role: "user" | "admin" | "super_admin";
  moduleRoles?: Record<string, "user" | "admin">;
}

interface RegisterEntry {
  id: string;
  registerType: string;
  agentName: string;
  address: string;
  renewalFees: string;
  subDivision: string | null;
  block: string | null;
  createdAt: string;
  currentTradeLicence: string | null;
  validLicenceOrToken: string | null;
  calibration: string | null;
  validFireLicence: string | null;
  selfDeclarationNonConviction: string | null;
  currentExplosiveLicence: string | null;
  remarks: string | null;
  firm: string | null;
  applicationDate: string | null;
  gst: string | null;
  tax: string | null;
  ciForm: string | null;
}

export default function JudicialMunsikhanaRegisterPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<RegisterEntry[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      try {
        const profileResponse = await fetchGet(`${getApiUrl()}/auth/me`, {
          credentials: "include",
        });
        if (profileResponse.status === 401) {
          router.replace("/login");
          return;
        }
        if (!profileResponse.ok) throw new Error("Unable to load your profile.");
        const profile: UserProfile = await profileResponse.json();
        if (
          profile.role !== "super_admin" &&
          !profile.moduleRoles?.judicial_munsikhana
        ) {
          router.replace("/modules/judicial-munsikhana/dashboard");
          return;
        }
        const entriesResponse = await fetchGet(
          `${getApiUrl()}/judicial-munsikhana/entries`,
          { credentials: "include" },
        );
        if (!entriesResponse.ok) {
          throw new Error(
            `Unable to load JM Register entries. (HTTP ${entriesResponse.status})`,
          );
        }
        const loadedEntries: RegisterEntry[] = await entriesResponse.json();
        if (active) {
          setUser(profile);
          setEntries(loadedEntries);
        }
      } catch (caughtError) {
        if (active) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load JM Register.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadPage();
    return () => {
      active = false;
    };
  }, [router]);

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
      <main className="users-main" id="main-content">
        <AppBreadcrumbs
          entries={[
            { label: "Dashboard", href: "/dashboard" },
            {
              label: "Judicial Munsikhana Dashboard",
              href: "/modules/judicial-munsikhana/dashboard",
            },
            { label: "JM Register" },
          ]}
        />
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div className="users-heading">
              <div>
                <p className="dashboard-eyebrow">JM REGISTER</p>
                <h1 className="dashboard-title">JM Register</h1>
                <p className="dashboard-description">
                  View and add Judicial Munsikhana register entries.
                </p>
              </div>
              <Button
                as={Link}
                href="/modules/judicial-munsikhana/register-entry"
                renderIcon={Add}
              >
                New JM Register Entry
              </Button>
            </div>
            {error && (
              <InlineNotification
                kind="error"
                lowContrast
                title="JM Register unavailable"
                subtitle={error}
              />
            )}
            <Tile className="users-table-tile">
              {isLoading ? (
                <p role="status">Loading register entries...</p>
              ) : entries.length === 0 ? (
                <div className="users-empty">
                  <h2>No JM Register entries yet</h2>
                  <p>Create the first register entry.</p>
                </div>
              ) : (
                <div className="users-table-wrapper">
                  <table className="cds--data-table cds--data-table--zebra users-table">
                    <thead>
                      <tr>
                        <th scope="col">Register Type</th>
                        <th scope="col">Name of the agent</th>
                        <th scope="col">Address</th>
                        <th scope="col">Renewal Fees</th>
                        <th scope="col">Sub-division</th>
                        <th scope="col">Block</th>
                        <th scope="col">Current Trade Licence</th>
                        <th scope="col">Valid Licence or Token</th>
                        <th scope="col">Calibration</th>
                        <th scope="col">Valid Fire Licence</th>
                        <th scope="col">Self Declaration of Non conviction</th>
                        <th scope="col">Current Explosive Licence</th>
                        <th scope="col">Remarks</th>
                        <th scope="col">Firm</th>
                        <th scope="col">Application Date</th>
                        <th scope="col">GST</th>
                        <th scope="col">Tax</th>
                        <th scope="col">CI- Form</th>
                        <th scope="col">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry) => (
                        <tr key={entry.id}>
                          <td><strong>{entry.registerType}</strong></td>
                          <td><strong>{entry.agentName}</strong></td>
                          <td>{entry.address}</td>
                          <td>
                            {Number(entry.renewalFees).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td>{entry.subDivision ?? "-"}</td>
                          <td>{entry.block ?? "-"}</td>
                          <td>{entry.currentTradeLicence ?? "-"}</td>
                          <td>{entry.validLicenceOrToken ?? "-"}</td>
                          <td>{entry.calibration ?? "-"}</td>
                          <td>{entry.validFireLicence ?? "-"}</td>
                          <td>{entry.selfDeclarationNonConviction ?? "-"}</td>
                          <td>{entry.currentExplosiveLicence ?? "-"}</td>
                          <td>{entry.remarks ?? "-"}</td>
                          <td>{entry.firm ?? "-"}</td>
                          <td>
                            {entry.applicationDate
                              ? new Date(`${entry.applicationDate}T00:00:00`).toLocaleDateString()
                              : "-"}
                          </td>
                          <td>{entry.gst ?? "-"}</td>
                          <td>{entry.tax ?? "-"}</td>
                          <td>{entry.ciForm ?? "-"}</td>
                          <td>
                            {new Date(entry.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Tile>
          </Column>
        </Grid>
      </main>
    </>
  );
}
