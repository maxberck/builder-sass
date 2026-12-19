"use client";

import { useRef } from "react";
import { field, Input } from "@/components/ui/input";
import { LEGAL_FORMS, type Profile } from "@/lib/people";
import { cn } from "@/lib/utils";
import { Field } from "./AuthShell";

/** The seven profile inputs, shared by the signup and the profile page. */
export function ProfileFields({ values }: { values?: Partial<Profile> }) {
  const v = values ?? {};
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Prénom" name="firstName" defaultValue={v.firstName} maxLength={60} autoComplete="given-name" required />
        <Field label="Nom" name="lastName" defaultValue={v.lastName} maxLength={60} autoComplete="family-name" required />
      </div>
      <Field label="Nom du restaurant" name="restaurantName" defaultValue={v.restaurantName} maxLength={80} autoComplete="organization" required />
      <Field label="Société (facultatif)" name="companyName" defaultValue={v.companyName} maxLength={80} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          <span>Forme juridique</span>
          <select name="legalForm" defaultValue={v.legalForm ?? ""} className={cn(field, "h-10")}>
            <option value="">Non renseignée</option>
            {LEGAL_FORMS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </label>
        <Field label="N° BCE / TVA" name="vatNumber" defaultValue={v.vatNumber} placeholder="BE0123456789" maxLength={20} />
      </div>
      <Field label="Téléphone" name="phone" type="tel" defaultValue={v.phone} maxLength={30} autoComplete="tel" />
    </>
  );
}

/** New password + confirmation: the browser blocks the submit with a French message while they differ. */
export function PasswordFields() {
  const pw = useRef<HTMLInputElement>(null);
  const confirm = useRef<HTMLInputElement>(null);
  const check = () => confirm.current?.setCustomValidity(confirm.current.value === pw.current?.value ? "" : "Les mots de passe ne correspondent pas.");
  return (
    <>
      <Field ref={pw} label="Mot de passe" name="password" type="password" autoComplete="new-password" minLength={10} required aria-describedby="pw-hint" onChange={check} />
      <p id="pw-hint" className="-mt-3 text-sm text-muted-foreground">10 caractères minimum.</p>
      <label className="grid gap-1.5 text-sm font-medium">
        <span>Confirmer le mot de passe</span>
        <Input ref={confirm} name="confirm" type="password" autoComplete="new-password" required onChange={check} />
      </label>
    </>
  );
}
