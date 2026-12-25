import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiProblem, translateProblem, type Locale, type SessionUser } from "@techbridge/core";

import { useApi } from "./ApiProvider";
import { useLocale } from "../i18n/LocaleProvider";

export type SessionStatus = "checking" | "anonymous" | "authenticated" | "error";

export interface SessionValue {
  status: SessionStatus;
  user: SessionUser | null;
  error: string | null;
  signIn: (identifier: string, password: string) => Promise<SessionUser>;
  signOut: () => Promise<void>;
  reload: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

function describe(error: unknown, locale: Locale): string {
  if (error instanceof ApiProblem) return translateProblem(locale, error);
  if (error instanceof Error) return error.message;
  return translateProblem(locale, { messageLocaleKey: "errors.http.unexpected" });
}

/**
 * The session shell. It asks the backend who is signed in on boot (the cookies
 * are httpOnly, so the client cannot read them), and falls back to the login
 * screen the moment a refresh fails.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const api = useApi();
  const { locale } = useLocale();
  const [status, setStatus] = useState<SessionStatus>("checking");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setStatus("checking");
    setError(null);

    api.session
      .me({ signal: controller.signal })
      .then((sessionUser) => {
        if (!active) return;
        setUser(sessionUser);
        setStatus("authenticated");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setUser(null);
        // A 401 is the normal "not signed in" answer, not an error screen.
        if (cause instanceof ApiProblem && cause.isUnauthorized()) {
          setStatus("anonymous");
          return;
        }
        setError(describe(cause, locale));
        setStatus("error");
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [api, attempt, locale]);

  useEffect(() => {
    const onLost = (): void => {
      setUser(null);
      setStatus("anonymous");
    };
    window.addEventListener("techbridge:auth-lost", onLost);
    return () => window.removeEventListener("techbridge:auth-lost", onLost);
  }, []);

  const signIn = useCallback(
    async (identifier: string, password: string): Promise<SessionUser> => {
      const sessionUser = await api.session.login({ identifier, password });
      setUser(sessionUser);
      setStatus("authenticated");
      return sessionUser;
    },
    [api],
  );

  const signOut = useCallback(async (): Promise<void> => {
    try {
      await api.session.logout();
    } finally {
      setUser(null);
      setStatus("anonymous");
    }
  }, [api]);

  const reload = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  const value = useMemo<SessionValue>(
    () => ({ status, user, error, signIn, signOut, reload }),
    [status, user, error, signIn, signOut, reload],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside AuthProvider");
  return value;
}

/** The landing page for a role, used after sign-in and by the root redirect. */
export function homeForRole(role: SessionUser["role"] | undefined): string {
  switch (role) {
    case "admin":
      return "/admin/overview";
    case "personal_monitor":
      return "/monitor/dashboard";
    case "mentor":
      return "/mentor/dashboard";
    default:
      return "/student/dashboard";
  }
}
