/**
 * Pure validation rules shared by both apps.
 * No React, no side effects: the same functions can run on the server later.
 */

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9\s-]{7,15}$/;
const NAME = /^[\p{L}][\p{L}\s'-]{1,49}$/u;

export const PASSWORD_MIN_LENGTH = 8;

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

export function isPhone(value: string): boolean {
  return PHONE.test(value.trim());
}

export function isName(value: string): boolean {
  return NAME.test(value.trim());
}

export function passwordProblem(value: string): string | null {
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    return "Mix letters and numbers.";
  }
  return null;
}

export interface LoginFields {
  identifier: string;
  password: string;
}

export function validateLogin(fields: LoginFields): FieldErrors<LoginFields> {
  const errors: FieldErrors<LoginFields> = {};

  if (!fields.identifier.trim()) {
    errors.identifier = "Enter your email or username.";
  }
  if (!fields.password) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export type RegistrationRole = "student" | "mentor" | "monitor";

export interface RegistrationFields {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  track: string;
  cvFileName: string;
}

export function validateRegistration(
  fields: RegistrationFields,
  role: RegistrationRole,
): FieldErrors<RegistrationFields> {
  const errors: FieldErrors<RegistrationFields> = {};

  if (!isName(fields.firstName)) {
    errors.firstName = "Enter your first name.";
  }
  if (!isName(fields.lastName)) {
    errors.lastName = "Enter your last name.";
  }
  if (!isEmail(fields.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!isPhone(fields.phone)) {
    errors.phone = "Enter a valid phone number, for example +20 100 000 0000.";
  }

  const passwordError = passwordProblem(fields.password);
  if (passwordError) {
    errors.password = passwordError;
  }
  if (fields.confirmPassword !== fields.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (role === "student" && !fields.track) {
    errors.track = "Choose a track to continue.";
  }
  if (role !== "student" && !fields.cvFileName) {
    errors.cvFileName = "Upload your CV so an admin can review your application.";
  }

  return errors;
}

export interface ProfileFields {
  firstName: string;
  lastName: string;
  phone: string;
}

export function validateProfile(fields: ProfileFields): FieldErrors<ProfileFields> {
  const errors: FieldErrors<ProfileFields> = {};

  if (!isName(fields.firstName)) errors.firstName = "Enter your first name.";
  if (!isName(fields.lastName)) errors.lastName = "Enter your last name.";
  if (!isPhone(fields.phone)) errors.phone = "Enter a valid phone number.";

  return errors;
}

export interface PasswordChangeFields {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export function validatePasswordChange(
  fields: PasswordChangeFields,
): FieldErrors<PasswordChangeFields> {
  const errors: FieldErrors<PasswordChangeFields> = {};

  if (!fields.currentPassword) errors.currentPassword = "Enter your current password.";

  const problem = passwordProblem(fields.newPassword);
  if (problem) errors.newPassword = problem;

  if (fields.confirmPassword !== fields.newPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
