import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { isAuthenticated } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";
import { LineLink } from "@/components/site/links";
import { FitTitle } from "@/components/site/type";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/admin");

  return (
    <main id="main" className="gutter flex min-h-dvh flex-col justify-between gap-12 py-6">
      <LineLink href="/" className="self-start">
        Retour au site
      </LineLink>
      <div className="w-full max-w-110 space-y-8 self-center">
        <p className="story">Connectez-vous pour gérer vos projets, votre journal et les textes du site.</p>
        <LoginForm />
      </div>
      <FitTitle as="h1" text="Backoffice" />
    </main>
  );
}
