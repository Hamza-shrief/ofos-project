import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export const ERROR_PAGES = {
  400: { title: "Bad Request", text: "The request could not be understood or was missing required data." },
  403: { title: "Forbidden", text: "You do not have permission to open this page." },
  404: { title: "Page Not Found", text: "The page or item you are looking for does not exist." },
  413: {
    title: "File Too Large",
    text: "The uploaded file is too large. Photos must be 2 MB or smaller.",
  },
} as const;

export type ErrorCode = keyof typeof ERROR_PAGES;

export function ErrorPage({ code }: { code: ErrorCode }) {
  const page = ERROR_PAGES[code];
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center py-16 text-center">
      <p className="font-display text-8xl font-semibold leading-none text-primary sm:text-9xl">{code}</p>
      <h1 className="mt-4 text-3xl font-semibold">{page.title}</h1>
      <p className="mt-3 text-muted-foreground">{page.text}</p>
      <Button asChild className="mt-8">
        <Link to="/menu">Back to the menu</Link>
      </Button>
    </div>
  );
}
