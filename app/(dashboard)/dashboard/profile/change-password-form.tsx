"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { changePasswordAction } from "./actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ChangePasswordActionState } from "@/lib/validation/profile";

const initialState: ChangePasswordActionState = {};

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(
    changePasswordAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-4">
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <PasswordField
        id="currentPassword"
        label="Old Password"
        errors={state.fieldErrors?.currentPassword}
        autoComplete="current-password"
      />
      <PasswordField
        id="newPassword"
        label="New Password"
        errors={state.fieldErrors?.newPassword}
        autoComplete="new-password"
      />
      <PasswordField
        id="confirmPassword"
        label="Confirm New Password"
        errors={state.fieldErrors?.confirmPassword}
        autoComplete="new-password"
      />

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          <KeyRound className="h-4 w-4" />
          {pending ? "Changing..." : "Change Password"}
        </Button>
      </div>
    </form>
  );
}

function PasswordField({
  id,
  label,
  errors,
  autoComplete,
}: {
  id: "currentPassword" | "newPassword" | "confirmPassword";
  label: string;
  errors?: string[];
  autoComplete: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        type="password"
        autoComplete={autoComplete}
        required
      />
      {errors?.[0] ? (
        <p className="text-xs text-destructive">{errors[0]}</p>
      ) : null}
    </div>
  );
}
