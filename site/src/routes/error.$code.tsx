import { createFileRoute } from "@tanstack/react-router";

import { ERROR_PAGES, ErrorPage, type ErrorCode } from "@/components/error-page";
import { pageMeta } from "@/lib/seo";

// Shows each error page of the system on its own address: /error/400, /error/403, /error/404, /error/413.
export const Route = createFileRoute("/error/$code")({
  head: () => ({
    ...pageMeta("Error", "OFOS error page."),
    meta: [...pageMeta("Error", "OFOS error page.").meta, { name: "robots", content: "noindex" }],
  }),
  component: ErrorRoutePage,
});

function ErrorRoutePage() {
  const { code } = Route.useParams();
  const known = Number(code) in ERROR_PAGES ? (Number(code) as ErrorCode) : 404;
  return <ErrorPage code={known} />;
}
