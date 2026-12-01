"use client";

import { ArrowRight } from "@carbon/icons-react";
import {
  Button,
  InlineNotification,
  PasswordInput,
  TextInput,
} from "@carbon/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
    <main className="login-page">
      <section className="login-aside" aria-label="Welcome">
        <div className="login-aside__brand">
          <span className="login-aside__brand-mark" aria-hidden="true">
            D
          </span>
          <span>District Integrated Service Administrative Portal</span>
        </div>
        <div className="login-aside__content">
          <p className="login-aside__eyebrow">
            PURBA MEDINIPUR · DISTRICT SERVICES
          </p>
          <h1 className="login-aside__title">
            District services, in one place.
          </h1>
          <p className="login-aside__description">
            A secure workspace for Purba Medinipur&apos;s administrative
            services and tools. Sign in to open the modules assigned to your
            role.
          </p>
          <figure className="login-aside__artwork">
            <Image
              src="/district-services.svg"
              alt="Illustration of a district administrative office and connected public service points"
              width={1200}
              height={650}
              priority
            />
            <figcaption>District administration · Connected services</figcaption>
          </figure>
          <ul className="login-aside__features">
            <li>
              <span aria-hidden="true">01</span>
              <div>
                <strong>Service modules</strong>
                <p>Open the services assigned to your account.</p>
              </div>
            </li>
            <li>
              <span aria-hidden="true">02</span>
              <div>
                <strong>Role-based access</strong>
                <p>Sign in securely to the tools available for your role.</p>
              </div>
            </li>
            <li>
              <span aria-hidden="true">03</span>
              <div>
                <strong>District workspace</strong>
                <p>Administrative services brought together in one portal.</p>
              </div>
            </li>
          </ul>
        </div>
        <p className="login-aside__footer">
          A shared digital workspace for Purba Medinipur.
        </p>
      </section>

      <section className="login-panel" aria-labelledby="login-title">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-form__heading">
            <p className="login-form__eyebrow">SECURE WORKSPACE</p>
            <h2 className="login-form__title" id="login-title">
              Welcome back
            </h2>
          </div>
          <p className="login-form__description">
            Sign in with your assigned username and password to continue.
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
            {isSubmitting ? "Please wait..." : "Sign in"}
          </Button>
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
      </section>
    </main>
  );
}
