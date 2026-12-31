"use client";

import {
  Button,
  Column,
  Grid,
  InlineNotification,
  Select,
  SelectItem,
  TextArea,
  TextInput,
} from "@carbon/react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { AppBreadcrumbs } from "@/components/app-breadcrumbs";
import { AppHeader } from "@/components/app-header";
import { getApiUrl } from "@/lib/api-url";
import { fetchGet } from "@/lib/fetch-get";
import { validateTextFields } from "@/lib/field-validation";

interface UserProfile {
  name: string;
  username: string;
  role: "user" | "admin" | "super_admin";
  moduleRoles?: Record<string, "user" | "admin">;
}

interface MasterSubdivision {
  id: string;
  name: string;
}

interface MasterBlock {
  id: string;
  name: string;
  subdivisionId: string;
}

export default function JudicialMunsikhanaRegisterEntryPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [agentName, setAgentName] = useState("");
  const [address, setAddress] = useState("");
  const [renewalFees, setRenewalFees] = useState("");
  const [subDivision, setSubDivision] = useState("");
  const [block, setBlock] = useState("");
  const [currentTradeLicence, setCurrentTradeLicence] = useState("");
  const [validLicenceOrToken, setValidLicenceOrToken] = useState("");
  const [calibration, setCalibration] = useState("");
  const [validFireLicence, setValidFireLicence] = useState("");
  const [selfDeclarationNonConviction, setSelfDeclarationNonConviction] =
    useState("");
  const [currentExplosiveLicence, setCurrentExplosiveLicence] = useState("");
  const [remarks, setRemarks] = useState("");
  const [firm, setFirm] = useState("");
  const [applicationDate, setApplicationDate] = useState("");
  const [gst, setGst] = useState("");
  const [tax, setTax] = useState("");
  const [ciForm, setCiForm] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [subdivisions, setSubdivisions] = useState<MasterSubdivision[]>([]);
  const [blocks, setBlocks] = useState<MasterBlock[]>([]);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const profileResponse = await fetchGet(`${getApiUrl()}/auth/me`, {
          credentials: "include",
        });
        if (profileResponse.status === 401) {
          router.replace("/login");
          return;
        }
        if (!profileResponse.ok)
          throw new Error("Unable to load your profile.");
        const profile: UserProfile = await profileResponse.json();
        if (
          profile.role !== "super_admin" &&
          !profile.moduleRoles?.judicial_munsikhana
        ) {
          router.replace("/modules/judicial-munsikhana/register");
          return;
        }
        const [subdivisionResponse, blockResponse] = await Promise.all([
          fetchGet(`${getApiUrl()}/master-data/subdivisions`, {
            credentials: "include",
          }),
          fetchGet(`${getApiUrl()}/master-data/blocks`, {
            credentials: "include",
          }),
        ]);
        if (!subdivisionResponse.ok || !blockResponse.ok) {
          throw new Error("Unable to load subdivision and block master data.");
        }
        const [loadedSubdivisions, loadedBlocks] = await Promise.all([
          subdivisionResponse.json() as Promise<MasterSubdivision[]>,
          blockResponse.json() as Promise<MasterBlock[]>,
        ]);
        if (active) {
          setUser(profile);
          setSubdivisions(loadedSubdivisions);
          setBlocks(loadedBlocks);
        }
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const fees = Number(renewalFees);
    const nextFieldErrors = validateTextFields({
      "jm-agent-name": {
        label: "Name of the agent",
        value: agentName,
        required: true,
        minLength: 2,
        maxLength: 120,
      },
      "jm-address": {
        label: "Address",
        value: address,
        required: true,
        minLength: 2,
        maxLength: 500,
      },
      "jm-renewal-fees": {
        label: "Renewal Fees",
        value: renewalFees,
        required: true,
      },
      "jm-subdivision": {
        label: "Sub-division",
        value: subDivision,
        required: true,
      },
      "jm-block": {
        label: "Block",
        value: block,
        required: true,
      },
      "jm-current-trade-licence": {
        label: "Current Trade Licence",
        value: currentTradeLicence,
        maxLength: 250,
      },
      "jm-valid-license-token": {
        label: "Valid Licence or Token",
        value: validLicenceOrToken,
        maxLength: 250,
      },
      "jm-calibration": {
        label: "Calibration",
        value: calibration,
        maxLength: 250,
      },
      "jm-valid-fire-licence": {
        label: "Valid Fire Licence",
        value: validFireLicence,
        maxLength: 250,
      },
      "jm-self-declaration": {
        label: "Self Declaration of Non conviction",
        value: selfDeclarationNonConviction,
      },
      "jm-current-explosive-licence": {
        label: "Current Explosive Licence",
        value: currentExplosiveLicence,
        maxLength: 250,
      },
      "jm-remarks": {
        label: "Remarks",
        value: remarks,
      },
      "jm-firm": {
        label: "Register Type",
        value: firm,
        required: true,
      },
      "jm-gst": {
        label: "GST",
        value: gst,
        maxLength: 100,
      },
      "jm-tax": {
        label: "Tax",
        value: tax,
        maxLength: 100,
      },
      "jm-ci-form": {
        label: "CI- Form",
        value: ciForm,
        maxLength: 250,
      },
    });
    if (
      renewalFees &&
      (!Number.isFinite(fees) ||
        fees < 0 ||
        !/^\d+(?:\.\d{1,2})?$/.test(renewalFees))
    ) {
      nextFieldErrors["jm-renewal-fees"] =
        "Renewal Fees must be a non-negative amount with up to 2 decimal places.";
    }
    if (
      applicationDate &&
      Number.isNaN(new Date(`${applicationDate}T00:00:00`).getTime())
    ) {
      nextFieldErrors["jm-application-date"] =
        "Application Date must be a valid date.";
    }
    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) return;

    setIsSaving(true);
    try {
      const response = await fetch(
        `${getApiUrl()}/judicial-munsikhana/entries`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registerType: firm,
            agentName: agentName.trim(),
            address: address.trim(),
            renewalFees: fees,
            subDivision,
            block,
            currentTradeLicence: currentTradeLicence.trim() || undefined,
            validLicenceOrToken: validLicenceOrToken.trim() || undefined,
            calibration: calibration.trim() || undefined,
            validFireLicence: validFireLicence.trim() || undefined,
            selfDeclarationNonConviction:
              selfDeclarationNonConviction.trim() || undefined,
            currentExplosiveLicence:
              currentExplosiveLicence.trim() || undefined,
            remarks: remarks.trim() || undefined,
            applicationDate: applicationDate || undefined,
            gst: gst.trim() || undefined,
            tax: tax.trim() || undefined,
            ciForm: ciForm.trim() || undefined,
          }),
        },
      );
      if (!response.ok) {
        const body: { message?: string | string[] } = await response.json();
        const message = Array.isArray(body.message)
          ? body.message.join(" ")
          : body.message;
        throw new Error(message ?? "Unable to save the register entry.");
      }
      router.replace("/modules/judicial-munsikhana/dashboard");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save the register entry.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    await fetch(`${getApiUrl()}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    router.replace("/login");
  }

  function clearFieldError(field: string) {
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }

  return (
    <>
      <AppHeader user={user} onSignOut={handleLogout} />
      <main className="users-main form-page" id="main-content">
        <AppBreadcrumbs
          entries={[
            { label: "Dashboard", href: "/dashboard" },
            {
              label: "Judicial Munsikhana Dashboard",
              href: "/modules/judicial-munsikhana/dashboard",
            },
            {
              label: "JM Register",
              href: "/modules/judicial-munsikhana/register",
            },
            { label: "New JM Register Entry" },
          ]}
        />
        <Grid>
          <Column sm={4} md={8} lg={10} className="form-page__column">
            <div className="users-heading form-page__heading">
              <div>
                <p className="dashboard-eyebrow">JM REGISTER</p>
                <h1 className="dashboard-title">New JM Register Entry</h1>
                <p className="dashboard-description">
                  Add the agent, address, and renewal fee details.
                </p>
              </div>
            </div>
            {error && (
              <InlineNotification
                kind="error"
                lowContrast
                title="Unable to save entry"
                subtitle={error}
              />
            )}
            {!isLoading && user && (
              <form
                className="jm-entry-form form-page__surface"
                onSubmit={(event) => void handleSubmit(event)}
                noValidate
              >
                <section className="jm-entry-form__section">
                  <div className="jm-entry-form__heading">
                    <span>01</span>
                    <div>
                      <h2>Firm and application</h2>
                      <p>Business, application, tax, and form information.</p>
                    </div>
                  </div>
                  <div className="jm-entry-form__grid">
                    <Select
                      id="jm-firm"
                      labelText="Firm"
                      value={firm}
                      onChange={(event) => {
                        setFirm(event.currentTarget.value);
                        clearFieldError("jm-firm");
                      }}
                      invalid={Boolean(fieldErrors["jm-firm"])}
                      invalidText={fieldErrors["jm-firm"]}
                    >
                      <SelectItem value="" text="Select a Firm" />
                      <SelectItem value="MSHSD" text="MSHSD" />
                      <SelectItem value="Cooking Gas" text="Cooking Gas" />
                    </Select>
                    <TextInput id="jm-application-date" labelText="Application Date" type="date" value={applicationDate} onChange={(event) => { setApplicationDate(event.currentTarget.value); clearFieldError("jm-application-date"); }} invalid={Boolean(fieldErrors["jm-application-date"])} invalidText={fieldErrors["jm-application-date"]} />
                    <TextInput id="jm-gst" labelText="GST" value={gst} onChange={(event) => { setGst(event.currentTarget.value); clearFieldError("jm-gst"); }} invalid={Boolean(fieldErrors["jm-gst"])} invalidText={fieldErrors["jm-gst"]} maxLength={100} />
                    <TextInput id="jm-tax" labelText="Tax" value={tax} onChange={(event) => { setTax(event.currentTarget.value); clearFieldError("jm-tax"); }} invalid={Boolean(fieldErrors["jm-tax"])} invalidText={fieldErrors["jm-tax"]} maxLength={100} />
                    <TextInput id="jm-ci-form" labelText="CI- Form" value={ciForm} onChange={(event) => { setCiForm(event.currentTarget.value); clearFieldError("jm-ci-form"); }} invalid={Boolean(fieldErrors["jm-ci-form"])} invalidText={fieldErrors["jm-ci-form"]} maxLength={250} />
                    <TextArea id="jm-remarks" labelText="Remarks" value={remarks} onChange={(event) => { setRemarks(event.currentTarget.value); clearFieldError("jm-remarks"); }} invalid={Boolean(fieldErrors["jm-remarks"])} invalidText={fieldErrors["jm-remarks"]} className="jm-entry-form__wide" />
                  </div>
                </section>

                <section className="jm-entry-form__section">
                  <div className="jm-entry-form__heading">
                    <span>02</span>
                    <div>
                      <h2>Agent and fee details</h2>
                      <p>Required information for the register entry.</p>
                    </div>
                  </div>
                  <div className="jm-entry-form__grid">
                    <TextInput
                      id="jm-agent-name"
                      labelText="Name of the agent"
                      value={agentName}
                      onChange={(event) => {
                        setAgentName(event.currentTarget.value);
                        clearFieldError("jm-agent-name");
                      }}
                      invalid={Boolean(fieldErrors["jm-agent-name"])}
                      invalidText={fieldErrors["jm-agent-name"]}
                      maxLength={120}
                    />
                    <Select
                      id="jm-subdivision"
                      labelText="Sub-division"
                      value={subDivision}
                      onChange={(event) => {
                        setSubDivision(event.currentTarget.value);
                        setBlock("");
                        clearFieldError("jm-subdivision");
                        clearFieldError("jm-block");
                      }}
                      invalid={Boolean(fieldErrors["jm-subdivision"])}
                      invalidText={fieldErrors["jm-subdivision"]}
                    >
                      <SelectItem value="" text="Select a sub-division" />
                      {subdivisions.map((item) => (
                        <SelectItem
                          key={item.id}
                          value={item.name}
                          text={item.name}
                        />
                      ))}
                    </Select>
                    <Select
                      id="jm-block"
                      labelText="Block"
                      value={block}
                      onChange={(event) => {
                        setBlock(event.currentTarget.value);
                        clearFieldError("jm-block");
                      }}
                      invalid={Boolean(fieldErrors["jm-block"])}
                      invalidText={fieldErrors["jm-block"]}
                    >
                      <SelectItem
                        value=""
                        text={
                          subDivision
                            ? "Select a block"
                            : "Select a sub-division first"
                        }
                      />
                      {blocks
                        .filter(
                          (item) =>
                            item.subdivisionId ===
                            subdivisions.find(
                              (subdivision) =>
                                subdivision.name === subDivision,
                            )?.id,
                        )
                        .map((item) => (
                          <SelectItem
                            key={item.id}
                            value={item.name}
                            text={item.name}
                          />
                        ))}
                    </Select>
                    <TextInput
                      id="jm-renewal-fees"
                      labelText="Renewal Fees"
                      type="number"
                      value={renewalFees}
                      onChange={(event) => {
                        setRenewalFees(event.currentTarget.value);
                        clearFieldError("jm-renewal-fees");
                      }}
                      invalid={Boolean(fieldErrors["jm-renewal-fees"])}
                      invalidText={fieldErrors["jm-renewal-fees"]}
                      min="0"
                      step="0.01"
                    />
                    <TextArea
                      id="jm-address"
                      labelText="Address"
                      value={address}
                      onChange={(event) => {
                        setAddress(event.currentTarget.value);
                        clearFieldError("jm-address");
                      }}
                      invalid={Boolean(fieldErrors["jm-address"])}
                      invalidText={fieldErrors["jm-address"]}
                      maxLength={500}
                      className="jm-entry-form__wide"
                    />
                  </div>
                </section>

                <section className="jm-entry-form__section">
                  <div className="jm-entry-form__heading">
                    <span>03</span>
                    <div>
                      <h2>Licence and verification</h2>
                      <p>Current licence, token, calibration, and fire details.</p>
                    </div>
                  </div>
                  <div className="jm-entry-form__grid">
                    <TextInput id="jm-current-trade-licence" labelText="Current Trade Licence" value={currentTradeLicence} onChange={(event) => { setCurrentTradeLicence(event.currentTarget.value); clearFieldError("jm-current-trade-licence"); }} invalid={Boolean(fieldErrors["jm-current-trade-licence"])} invalidText={fieldErrors["jm-current-trade-licence"]} maxLength={250} />
                    <TextInput id="jm-valid-license-token" labelText="Valid Licence or Token" value={validLicenceOrToken} onChange={(event) => { setValidLicenceOrToken(event.currentTarget.value); clearFieldError("jm-valid-license-token"); }} invalid={Boolean(fieldErrors["jm-valid-license-token"])} invalidText={fieldErrors["jm-valid-license-token"]} maxLength={250} />
                    <TextInput id="jm-calibration" labelText="Calibration" value={calibration} onChange={(event) => { setCalibration(event.currentTarget.value); clearFieldError("jm-calibration"); }} invalid={Boolean(fieldErrors["jm-calibration"])} invalidText={fieldErrors["jm-calibration"]} maxLength={250} />
                    <TextInput id="jm-valid-fire-licence" labelText="Valid Fire Licence" value={validFireLicence} onChange={(event) => { setValidFireLicence(event.currentTarget.value); clearFieldError("jm-valid-fire-licence"); }} invalid={Boolean(fieldErrors["jm-valid-fire-licence"])} invalidText={fieldErrors["jm-valid-fire-licence"]} maxLength={250} />
                    <TextInput id="jm-current-explosive-licence" labelText="Current Explosive Licence" value={currentExplosiveLicence} onChange={(event) => { setCurrentExplosiveLicence(event.currentTarget.value); clearFieldError("jm-current-explosive-licence"); }} invalid={Boolean(fieldErrors["jm-current-explosive-licence"])} invalidText={fieldErrors["jm-current-explosive-licence"]} maxLength={250} />
                    <TextArea id="jm-self-declaration" labelText="Self Declaration of Non conviction" value={selfDeclarationNonConviction} onChange={(event) => { setSelfDeclarationNonConviction(event.currentTarget.value); clearFieldError("jm-self-declaration"); }} invalid={Boolean(fieldErrors["jm-self-declaration"])} invalidText={fieldErrors["jm-self-declaration"]} className="jm-entry-form__wide" />
                  </div>
                </section>

                <div className="form-page__actions">
                  <Button
                    kind="secondary"
                    type="button"
                    onClick={() =>
                      router.replace(
                        "/modules/judicial-munsikhana/register",
                      )
                    }
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save entry"}
                  </Button>
                </div>
              </form>
            )}
          </Column>
        </Grid>
      </main>
    </>
  );
}
