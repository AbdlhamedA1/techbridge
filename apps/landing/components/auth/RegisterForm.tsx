"use client";

import { useState, type FormEvent } from "react";
import { Badge, Button, Icon, Input } from "@techbridge/ui";

import { tracks } from "../../content/tracks";
import { authApi, ServiceNotConnectedError } from "../../lib/api/auth";
import type { RegisterResult } from "@techbridge/core";
import {
  hasErrors,
  validateRegistration,
  type FieldErrors,
  type RegistrationFields,
  type RegistrationRole,
} from "@techbridge/core";
import { CvUpload } from "./CvUpload";
import { href } from "../../lib/paths";

const roles: ReadonlyArray<{ value: RegistrationRole; label: string; hint: string }> = [
  {
    value: "student",
    label: "Student",
    hint: "Join a track, get placed in a team and run sprints with a mentor.",
  },
  {
    value: "mentor",
    label: "Mentor",
    hint: "Supervise teams, review pull requests and grade submissions. Admin approval required.",
  },
  {
    value: "monitor",
    label: "Personal monitor",
    hint: "Offer paid one-to-one sessions. Admin approval required before your profile goes live.",
  },
];

const emptyFields: RegistrationFields = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  track: "",
  cvFileName: "",
};

export function RegisterForm() {
  const [role, setRole] = useState<RegistrationRole>("student");
  const [fields, setFields] = useState<RegistrationFields>(emptyFields);
  const [errors, setErrors] = useState<FieldErrors<RegistrationFields>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serviceNotice, setServiceNotice] = useState<string | null>(null);
  const [result, setResult] = useState<RegisterResult | null>(null);

  const activeRole = roles.find((item) => item.value === role) ?? roles[0]!;

  function update<K extends keyof RegistrationFields>(key: K, value: RegistrationFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServiceNotice(null);

    const nextErrors = validateRegistration(fields, role);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const response = await authApi.register({
        role,
        firstName: fields.firstName.trim(),
        lastName: fields.lastName.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        password: fields.password,
        ...(role === "student" ? { track: fields.track } : {}),
      });
      setResult(response);
    } catch (error) {
      setServiceNotice(
        error instanceof ServiceNotConnectedError
          ? "The account service is not connected yet. This form validates and submits, but the endpoint lands with the backend."
          : "Something went wrong. Your details are still here, try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="auth-card">
        <Badge tone="success" dot>
          Account created
        </Badge>
        <h1 className="auth-card__title">Check your email</h1>
        <p className="auth-card__subtitle">
          We sent a verification link to <strong>{result.email}</strong>. Open it to activate your
          account.
        </p>
        {result.status === "pending_approval" ? (
          <div className="notice notice--warning">
            <Icon name="bell" size={16} />
            <span>
              Staff accounts also need an admin to review your CV. You will get an email once your
              application is approved.
            </span>
          </div>
        ) : null}
        <p className="auth-switch">
          Wrong address? <a href={href("/register")}>Start again</a>
        </p>
      </div>
    );
  }

  return (
    <form className="auth-card" onSubmit={handleSubmit} noValidate>
      <div>
        <h1 className="auth-card__title">Create your account</h1>
        <p className="auth-card__subtitle">Takes a minute. You verify your email next.</p>
      </div>

      <div className="role-tabs" role="tablist" aria-label="Account type">
        {roles.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            className="role-tab"
            aria-selected={role === item.value}
            onClick={() => setRole(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="role-hint">{activeRole.hint}</p>

      <div className="form-stack">
        <div className="form-row">
          <Input
            id="firstName"
            label="First name"
            autoComplete="given-name"
            value={fields.firstName}
            error={errors.firstName}
            onChange={(event) => update("firstName", event.target.value)}
          />
          <Input
            id="lastName"
            label="Last name"
            autoComplete="family-name"
            value={fields.lastName}
            error={errors.lastName}
            onChange={(event) => update("lastName", event.target.value)}
          />
        </div>

        <Input
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          className="tb-ltr"
          value={fields.email}
          error={errors.email}
          onChange={(event) => update("email", event.target.value)}
        />

        <Input
          id="phone"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          className="tb-ltr"
          hint="Used for cohort announcements only."
          value={fields.phone}
          error={errors.phone}
          onChange={(event) => update("phone", event.target.value)}
        />

        <div className="form-row">
          <Input
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters, letters and numbers."
            value={fields.password}
            error={errors.password}
            onChange={(event) => update("password", event.target.value)}
          />
          <Input
            id="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={fields.confirmPassword}
            error={errors.confirmPassword}
            onChange={(event) => update("confirmPassword", event.target.value)}
          />
        </div>

        {role === "student" ? (
          <fieldset className="track-picker">
            <legend className="tb-field__label">Track</legend>
            {tracks.map((track) => (
              <label className="track-option" key={track.slug}>
                <input
                  type="radio"
                  name="track"
                  value={track.slug}
                  checked={fields.track === track.slug}
                  onChange={() => update("track", track.slug)}
                />
                <span>
                  <strong>{track.name}</strong> — {track.tagline}
                </span>
              </label>
            ))}
            {errors.track ? (
              <p className="tb-field__error" role="alert">
                {errors.track}
              </p>
            ) : null}
          </fieldset>
        ) : (
          <CvUpload
            id="cv"
            fileName={fields.cvFileName}
            {...(errors.cvFileName ? { error: errors.cvFileName } : {})}
            onSelect={(fileName) => update("cvFileName", fileName)}
            onError={(message) => setErrors((current) => ({ ...current, cvFileName: message }))}
          />
        )}

        {serviceNotice ? (
          <div className="notice notice--info" role="status">
            <Icon name="bell" size={16} />
            <span>{serviceNotice}</span>
          </div>
        ) : null}

        <Button type="submit" size="lg" block disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>

        <p className="auth-aside">
          By creating an account you agree to the platform rules. Students under 18 need a guardian
          on file.
        </p>

        <p className="auth-switch">
          Already have an account? <a href={href("/login")}>Sign in</a>
        </p>
      </div>
    </form>
  );
}
