import type { Metadata } from "next";

import { RegisterForm } from "../../../components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Register as a student, mentor or personal monitor and apply to one of the TechBridge tracks.",
  robots: { index: false, follow: true },
};

export default function RegisterPage() {
  return <RegisterForm />;
}
