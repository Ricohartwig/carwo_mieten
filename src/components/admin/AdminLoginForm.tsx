"use client";

import { loginAdminAction, type AdminLoginState } from "@/app/admin/login/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useActionState } from "react";

const initialState: AdminLoginState = {};

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <Input
        name="email"
        type="email"
        label="E-Mail"
        placeholder="service@carwo.de"
        autoComplete="username"
        inputMode="email"
        required
        disabled={isPending}
      />
      <Input
        name="password"
        type="password"
        label="Passwort"
        placeholder="••••••••"
        autoComplete="current-password"
        required
        disabled={isPending}
      />

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Anmelden…" : "Anmelden"}
      </Button>
    </form>
  );
}
