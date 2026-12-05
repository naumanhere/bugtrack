import { AuthForm } from "@/components/auth/auth-form";
import { hasRecoverySession } from "@/lib/auth/recovery";

export default async function ResetPasswordPage() {
  const recoveryAllowed = await hasRecoverySession();
  return <AuthForm kind="reset" recoveryAllowed={recoveryAllowed} />;
}
