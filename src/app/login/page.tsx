"use client";

import { ArrowRight, Security } from "@carbon/icons-react";
import {
  Button,
  InlineNotification,
  PasswordInput,
  TextInput,
} from "@carbon/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { getApiUrl } from "@/lib/api-url";
import { type FormEvent, useState } from "react";

const IS_DEMO_LOGIN =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_DEMO_LOGIN === "true";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (IS_DEMO_LOGIN) {
      sessionStorage.setItem(
        "demo-login-username",
        username.trim() || "demo",
      );
      router.push("/dashboard");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch(`${getApiUrl()}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const result: { message?: string | string[] } = await response.json();
        const message = Array.isArray(result.message)
          ? result.message.join(" ")
          : result.message;
        setError(message ?? "Unable to sign in. Please check your details.");
        return;
      }

      router.push("/dashboard");
    } catch {
      setError("Cannot reach the authentication service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {/* <AppHeader
        user={null}
        onSignOut={() => undefined}
        variant="login"
      /> */}
      <main className="login-page">
        <section className="login-aside" aria-label="Welcome">
          <figure className="login-aside__photo">
            <Image
              src="/login-district-office.jpeg"
              alt="Purba Medinipur district office building"
              width={1600}
              height={501}
              sizes="(max-width: 48rem) 100vw, 58vw"
              priority
            />
          </figure>
          <div className="login-aside__brand">
            <Image
              className="login-aside__brand-mark"
              src="/ashoka-emblem.jpeg"
              alt=""
              width={72}
              height={72}
              aria-hidden
            />
            <div>
              <span>District Integrated Service</span>
              <strong>Administrative Portal</strong>
            </div>
          </div>
          <div className="login-aside__content">
            <p className="login-aside__eyebrow">
              PURBA MEDINIPUR DISTRICT
            </p>
            <h1 className="login-aside__title">
              One secure place for district services.
            </h1>
            <p className="login-aside__description">
              Access the administrative tools assigned to your role through a
              single, protected workspace.
            </p>
            <div className="login-aside__trust" aria-label="Portal features">
              <span>Role-based access</span>
              <span>Secure sign-in</span>
              <span>District services</span>
            </div>
          </div>
          <p className="login-aside__location">
            Government of West Bengal · Purba Medinipur
          </p>
        </section>

        <section className="login-panel" aria-labelledby="login-title">
          <div className="login-panel__glow" aria-hidden="true" />
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-form__security" aria-hidden="true">
              <Security size={22} />
            </div>
            <div className="login-form__heading">
              <p className="login-form__eyebrow">SECURE WORKSPACE</p>
              <h2 className="login-form__title" id="login-title">
                Welcome back
              </h2>
            </div>
            <p className="login-form__description">
              Enter your assigned credentials to continue to your district
              services.
            </p>
            {error && (
              <InlineNotification
                kind="error"
                lowContrast
                hideCloseButton
                title="Sign-in failed"
                subtitle={error}
                className="login-form__notification"
              />
            )}
            <TextInput
              id="username"
              name="username"
              labelText="Username"
              placeholder="Enter your username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.currentTarget.value)}
              required
              maxLength={64}
            />
            <PasswordInput
              id="password"
              name="password"
              labelText="Password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
              required
            />
            <Button
              className="login-form__submit"
              type="submit"
              renderIcon={ArrowRight}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Please wait..." : "Sign in securely"}
            </Button>
            <div className="login-form__secure-note">
              <Security size={16} />
              <span>Protected district workspace</span>
            </div>
            <p className="login-form__help">
              Need access? Contact your workspace administrator.
            </p>
            {IS_DEMO_LOGIN && (
              <p className="login-demo-note">
                Development demo is enabled: sign-in will not authenticate with
                the backend.
              </p>
            )}
          </form>
          <p className="login-panel__caption">
            District Integrated Service Administrative Portal
          </p>
        </section>
      </main>
    </>
  );
}
