import { ServiceNotConnectedError } from "@techbridge/core";
import type { AuthApi } from "@techbridge/core";

/**
 * Placeholder implementation. Every call fails loudly with a typed error so the
 * UI shows an honest notice instead of pretending a request succeeded.
 * Replace this object with the real client when the auth service is ready:
 * the shape is fixed by `AuthApi` in @techbridge/core.
 */
export { ServiceNotConnectedError };

export const authApi: AuthApi = {
  async register() {
    throw new ServiceNotConnectedError("Registration");
  },
  async login() {
    throw new ServiceNotConnectedError("Sign in");
  },
  async resendVerification() {
    throw new ServiceNotConnectedError("Email verification");
  },
  async verifyEmail() {
    throw new ServiceNotConnectedError("Email verification");
  },
};
