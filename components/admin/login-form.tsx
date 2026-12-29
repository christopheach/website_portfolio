"use client";

import { useActionState, useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { login, type FormState } from "@/app/admin/actions";
import { FieldError } from "@/components/admin/form";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(login, {});
  const [visible, setVisible] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2.5">
        <Label htmlFor="password">Mot de passe</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            autoFocus
            className="h-12 pr-12"
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? "password-error" : undefined}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            className="absolute top-0.5 right-0.5"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {visible ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
          </Button>
        </div>
        <FieldError id="password-error" message={state.error} />
      </div>
      <Button type="submit" size="lg" className="h-12 w-full" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
