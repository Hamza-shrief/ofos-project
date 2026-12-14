import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Field } from "@/components/form-field";
import { card, textLink } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { flashNext } from "@/lib/flash";
import { login } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => pageMeta("Login", "Log in to OFOS to order food, pay online and track your orders."),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const result = login(email, password);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    flashNext("success", `Welcome back, ${result.fullName}!`);
    // Always an in-app page: the login never redirects to an outside address.
    void navigate({ to: result.role === "admin" ? "/admin" : "/menu" });
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className={`${card} p-6 sm:p-8`}>
        <h1 className="text-3xl font-semibold">Log in</h1>
        <p className="mt-1 text-sm text-muted-foreground">Customers and the Admin use the same login page.</p>
        {error ? (
          <p role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {error}
          </p>
        ) : null}
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <Field id="email" label="Email">
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          <Field id="password" label="Password">
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          <Button type="submit" className="w-full">
            Log in
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/register" className={textLink}>
            Create an account
          </Link>
        </p>
      </div>

      <aside className="rounded-xl border border-dashed bg-secondary/60 p-5 text-sm">
        <h2 className="text-lg font-semibold">Demo accounts</h2>
        <dl className="mt-3 space-y-3">
          <div>
            <dt className="font-semibold">Admin</dt>
            <dd className="text-muted-foreground">admin@ofos.com</dd>
            <dd className="text-muted-foreground">Admin@123</dd>
          </div>
          <div>
            <dt className="font-semibold">Customer</dt>
            <dd className="text-muted-foreground">customer@ofos.com</dd>
            <dd className="text-muted-foreground">Customer@123</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
