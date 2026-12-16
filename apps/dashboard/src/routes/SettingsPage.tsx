import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  Input,
  PageHeader,
} from "@techbridge/ui";
import {
  TRACK_LABELS,
  hasErrors,
  validatePasswordChange,
  validateProfile,
  type FieldErrors,
  type PasswordChangeFields,
  type ProfileFields,
  type TrackSlug,
} from "@techbridge/core";

import { studentApi } from "../api";
import { AsyncView, SkeletonCard } from "../components/AsyncView";
import { useAsync } from "../hooks/useAsync";

export function SettingsPage() {
  const overview = useAsync(() => studentApi.overview(), []);

  return (
    <div className="tb-stack tb-stack--lg">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Your profile, the GitHub account your work is linked to, and your password."
      />

      <AsyncView
        state={overview.state}
        onRetry={overview.reload}
        skeleton={
          <div className="tb-stack">
            <SkeletonCard lines={4} />
            <SkeletonCard lines={3} />
          </div>
        }
      >
        {(data) => (
          <div className="tb-grid tb-grid--2 tb-grid--top">
            <ProfileCard
              initial={{
                firstName: data.profile.firstName,
                lastName: data.profile.lastName,
                phone: data.profile.phone,
              }}
              email={data.profile.email}
              track={data.profile.track}
            />
            <div className="tb-stack">
              <GitHubCard login={data.profile.githubLogin} />
              <PasswordCard />
            </div>
          </div>
        )}
      </AsyncView>
    </div>
  );
}

function ProfileCard({
  initial,
  email,
  track,
}: {
  initial: ProfileFields;
  email: string;
  track: TrackSlug;
}) {
  const [fields, setFields] = useState<ProfileFields>(initial);
  const [errors, setErrors] = useState<FieldErrors<ProfileFields>>({});
  const [notice, setNotice] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    const next = validateProfile(fields);
    setErrors(next);
    if (hasErrors(next)) return;

    setBusy(true);
    setNotice(null);
    try {
      await studentApi.updateProfile(fields);
      setNotice({ tone: "success", text: "Profile saved." });
    } catch (error) {
      setNotice({
        tone: "danger",
        text: error instanceof Error ? error.message : "Could not save your profile.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="tb-row tb-row--between">
        <CardTitle>Profile</CardTitle>
        <Badge tone="lilac">{TRACK_LABELS[track]}</Badge>
      </div>
      <CardMeta>Your name and phone are what mentors and admins see.</CardMeta>

      <div className="form-row tb-mt-2">
        <Input
          id="profile-first"
          label="First name"
          value={fields.firstName}
          {...(errors.firstName ? { error: errors.firstName } : {})}
          onChange={(event) => setFields({ ...fields, firstName: event.target.value })}
        />
        <Input
          id="profile-last"
          label="Last name"
          value={fields.lastName}
          {...(errors.lastName ? { error: errors.lastName } : {})}
          onChange={(event) => setFields({ ...fields, lastName: event.target.value })}
        />
      </div>

      <Input
        id="profile-phone"
        label="Phone"
        type="tel"
        className="tb-ltr"
        value={fields.phone}
        {...(errors.phone ? { error: errors.phone } : {})}
        onChange={(event) => setFields({ ...fields, phone: event.target.value })}
      />

      <Input id="profile-email" label="Email" value={email} readOnly hint="Contact an admin to change your email." />

      {notice ? (
        <div className={"notice notice--" + notice.tone} role="status">
          <Icon name="bell" size={16} />
          <span>{notice.text}</span>
        </div>
      ) : null}

      <div className="tb-row">
        <Button onClick={save} disabled={busy}>
          {busy ? "Saving..." : "Save profile"}
        </Button>
      </div>
    </Card>
  );
}

function GitHubCard({ login }: { login: string | null }) {
  const [connected, setConnected] = useState<string | null>(login);
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function link() {
    if (!username.trim()) {
      setError("Enter your GitHub username.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const profile = await studentApi.linkGithub(username);
      setConnected(profile.githubLogin);
      setUsername("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not link that account.");
    } finally {
      setBusy(false);
    }
  }

  async function unlink() {
    setBusy(true);
    setError(null);
    try {
      const profile = await studentApi.unlinkGithub();
      setConnected(profile.githubLogin);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not unlink that account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="tb-row tb-row--between">
        <CardTitle>GitHub</CardTitle>
        <Icon name="github" size={18} />
      </div>
      <CardMeta>
        {connected
          ? "Linked as " + connected + ". Pull requests from this account appear in your team workspace."
          : "Link the account you commit with so reviews attach to your work."}
      </CardMeta>

      {connected ? (
        <div className="tb-row">
          <Badge tone="success" dot>
            {connected}
          </Badge>
          <Button variant="secondary" size="sm" onClick={unlink} disabled={busy}>
            Unlink
          </Button>
        </div>
      ) : (
        <div className="tb-row">
          <Input
            id="github-username"
            label="GitHub username"
            className="tb-ltr"
            value={username}
            {...(error ? { error } : {})}
            onChange={(event) => setUsername(event.target.value)}
          />
          <Button size="sm" onClick={link} disabled={busy}>
            {busy ? "Linking..." : "Link account"}
          </Button>
        </div>
      )}
    </Card>
  );
}

function PasswordCard() {
  const empty: PasswordChangeFields = { currentPassword: "", newPassword: "", confirmPassword: "" };
  const [fields, setFields] = useState<PasswordChangeFields>(empty);
  const [errors, setErrors] = useState<FieldErrors<PasswordChangeFields>>({});
  const [notice, setNotice] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    const next = validatePasswordChange(fields);
    setErrors(next);
    if (hasErrors(next)) return;

    setBusy(true);
    setNotice(null);
    try {
      await studentApi.changePassword({
        currentPassword: fields.currentPassword,
        newPassword: fields.newPassword,
      });
      setFields(empty);
      setNotice({ tone: "success", text: "Password changed." });
    } catch (error) {
      setNotice({
        tone: "danger",
        text: error instanceof Error ? error.message : "Could not change the password.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardTitle>Password</CardTitle>
      <CardMeta>At least 8 characters, letters and numbers.</CardMeta>

      <Input
        id="current-password"
        label="Current password"
        type="password"
        autoComplete="current-password"
        value={fields.currentPassword}
        {...(errors.currentPassword ? { error: errors.currentPassword } : {})}
        onChange={(event) => setFields({ ...fields, currentPassword: event.target.value })}
      />
      <div className="form-row">
        <Input
          id="new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          value={fields.newPassword}
          {...(errors.newPassword ? { error: errors.newPassword } : {})}
          onChange={(event) => setFields({ ...fields, newPassword: event.target.value })}
        />
        <Input
          id="confirm-new-password"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={fields.confirmPassword}
          {...(errors.confirmPassword ? { error: errors.confirmPassword } : {})}
          onChange={(event) => setFields({ ...fields, confirmPassword: event.target.value })}
        />
      </div>

      {notice ? (
        <div className={"notice notice--" + notice.tone} role="status">
          <Icon name="bell" size={16} />
          <span>{notice.text}</span>
        </div>
      ) : null}

      <div className="tb-row">
        <Button variant="secondary" onClick={save} disabled={busy}>
          {busy ? "Updating..." : "Change password"}
        </Button>
      </div>
    </Card>
  );
}
