"use client";

import { loginRenterAction, type RenterLoginState } from "@/app/login/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useActionState } from "react";

const initialState: RenterLoginState = {};

export function RenterLoginForm({
  defaultBooking = "",
}: {
  defaultBooking?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    loginRenterAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <Input
        name="booking"
        label="Buchungsnummer"
        placeholder="CW-2026-101"
        defaultValue={defaultBooking}
        autoComplete="username"
        autoCapitalize="characters"
        spellCheck={false}
        required
        disabled={isPending}
      />
      <Input
        name="accessCode"
        label="Freischaltcode"
        placeholder="6-stelliger Code"
        inputMode="text"
        autoComplete="current-password"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={12}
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
