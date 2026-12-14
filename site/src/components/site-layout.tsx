import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Menu as MenuIcon, ShoppingCart, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { clearFlash, expireFlash, flash, flashNext, useFlash, type FlashKind } from "@/lib/flash";
import { cartLines, currentUser, logout, resetDemoData, useOfos } from "@/lib/ofos-store";
import { cn } from "@/lib/utils";

const navLink =
  "rounded-md px-3 py-2 text-sm font-medium text-nav-foreground/80 transition-colors hover:bg-nav-foreground/10 hover:text-nav-foreground";
const navActive = { className: "bg-nav-foreground/15 text-nav-foreground" };

const FLASH_STYLE: Record<FlashKind, string> = {
  success: "border-success/30 bg-success/12 text-success",
  error: "border-destructive/30 bg-destructive/10 text-destructive",
  warning: "border-warning/30 bg-warning/15 text-warning",
  info: "border-info/30 bg-info/12 text-info",
};

export function SiteLayout({ children }: { children: ReactNode }) {
  const state = useOfos();
  const user = currentUser(state);
  const message = useFlash();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [open, setOpen] = useState(false);

  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    expireFlash();
    setOpen(false);
  }, [pathname]);

  const cartCount =
    user?.role === "customer" ? cartLines(state, user.id).reduce((n, l) => n + l.quantity, 0) : 0;

  async function handleLogout() {
    // Leave the page first, so a protected page does not ask the user to log in again.
    if (pathname === "/login") flash("success", "You have been logged out.");
    else flashNext("success", "You have been logged out.");
    await navigate({ to: "/login" });
    logout();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-nav text-nav-foreground">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-4 py-3 sm:px-6"
        >
          <Link to="/menu" className="mr-4 flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary">
              <span className="size-4 rounded-full border-[3px] border-primary-foreground" />
            </span>
            <span className="font-display text-2xl font-semibold tracking-tight">OFOS</span>
          </Link>

          <button
            type="button"
            className="ml-auto rounded-md p-2 text-nav-foreground hover:bg-nav-foreground/10 lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" /> : <MenuIcon className="size-6" />}
          </button>

          <div
            className={cn(
              "w-full flex-col gap-1 pt-3 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:pt-0",
              open ? "flex" : "hidden",
            )}
          >
            <Link to="/menu" className={navLink} activeProps={navActive}>
              Menu
            </Link>
            {user?.role === "customer" ? (
              <Link to="/orders" className={navLink} activeProps={navActive}>
                My Orders
              </Link>
            ) : null}
            {user?.role === "admin" ? (
              <>
                <Link to="/admin" className={navLink} activeProps={navActive} activeOptions={{ exact: true }}>
                  Dashboard
                </Link>
                <Link to="/admin/foods" className={navLink} activeProps={navActive}>
                  Food Items
                </Link>
                <Link to="/admin/orders" className={navLink} activeProps={navActive}>
                  Orders
                </Link>
                <Link to="/admin/transactions" className={navLink} activeProps={navActive}>
                  Transactions
                </Link>
                <Link to="/admin/users" className={navLink} activeProps={navActive}>
                  Users
                </Link>
              </>
            ) : null}

            <div className="flex flex-col gap-1 lg:ml-auto lg:flex-row lg:items-center">
              {user ? (
                <>
                  {user.role === "customer" ? (
                    <Link to="/cart" className={cn(navLink, "flex items-center gap-2")} activeProps={navActive}>
                      <ShoppingCart className="size-4" />
                      Cart
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                        {cartCount}
                      </span>
                    </Link>
                  ) : null}
                  <span className="px-3 py-2 text-sm text-nav-foreground/70">
                    Hello, <span className="font-semibold text-nav-foreground">{user.fullName}</span>
                    {user.role === "admin" ? " (Admin)" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="rounded-md border border-nav-foreground/30 px-3 py-2 text-left text-sm font-medium text-nav-foreground hover:bg-nav-foreground/10"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className={navLink} activeProps={navActive}>
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {message ? (
          <div
            role="alert"
            className={cn(
              "mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-lg border px-4 py-3 text-sm font-medium",
              FLASH_STYLE[message.kind],
            )}
          >
            <span className="min-w-0">{message.text}</span>
            <button type="button" aria-label="Dismiss message" onClick={clearFlash} className="shrink-0">
              <X className="size-4" />
            </button>
          </div>
        ) : null}
        {children}
      </main>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>OFOS — Online Food Ordering System · Software Engineering term project</p>
          <button
            type="button"
            className="text-left underline underline-offset-4 hover:text-foreground"
            onClick={() => {
              resetDemoData();
              flash("info", "Demo data has been reset.");
            }}
          >
            Reset demo data
          </button>
        </div>
      </footer>
    </div>
  );
}
