import type { Metadata } from "next";
import { AuthCard } from "@/components/AuthCard";
import { SetPasswordForm } from "./SetPasswordForm";

export const metadata: Metadata = { title: "Set password" };

export default function SetPasswordPage() {
  return (
    <AuthCard>
      <SetPasswordForm />
    </AuthCard>
  );
}
