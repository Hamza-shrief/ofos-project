import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Field } from "@/components/form-field";
import { card, textLink } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { flash, flashNext } from "@/lib/flash";
import { registerCustomer } from "@/lib/ofos-store";
import type { FieldErrors } from "@/lib/ofos-types";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/register")({
  head: () => pageMeta("Register", "Create your OFOS customer account to order food online."),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const result = registerCustomer(form);
    if (!result.ok) {
      setErrors(result.errors);
      flash("error", "Please correct the highlighted fields.");
      return;
    }
    flashNext("success", "Account created successfully. You can now log in.");
    void navigate({ to: "/login" });
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className={`${card} p-6 sm:p-8`}>
        <h1 className="text-3xl font-semibold">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Register to add food to your cart and order online.</p>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <Field id="fullName" label="Full name" error={errors["fullName"]}>
            <Input id="fullName" value={form.fullName} onChange={set("fullName")} autoComplete="name" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="email" label="Email" error={errors["email"]}>
              <Input id="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
            </Field>
            <Field id="phone" label="Phone" error={errors["phone"]}>
              <Input id="phone" type="tel" value={form.phone} onChange={set("phone")} placeholder="01012345678" autoComplete="tel" />
            </Field>
          </div>
          <Field id="address" label="Delivery address" error={errors["address"]}>
            <Textarea id="address" rows={2} value={form.address} onChange={set("address")} autoComplete="street-address" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="password" label="Password" error={errors["password"]} hint="At least 8 characters, with upper and lower case, a number and a symbol.">
              <Input id="password" type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
            </Field>
            <Field id="confirmPassword" label="Confirm password" error={errors["confirmPassword"]}>
              <Input id="confirmPassword" type="password" value={form.confirmPassword} onChange={set("confirmPassword")} autoComplete="new-password" />
            </Field>
          </div>
          <Button type="submit" className="w-full">
            Register
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className={textLink}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
