import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/ofos-types";

const STATUS_STYLE: Record<OrderStatus, string> = {
  Received: "bg-info/12 text-info",
  Preparing: "bg-warning/15 text-warning",
  "On the way": "bg-primary/12 text-primary",
  Delivered: "bg-success/14 text-success",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        STATUS_STYLE[status],
      )}
    >
      {status}
    </span>
  );
}

export function Pill({ tone, children }: { tone: "success" | "muted" | "warning"; children: string }) {
  const tones = {
    success: "bg-success/14 text-success",
    muted: "bg-muted text-muted-foreground",
    warning: "bg-warning/15 text-warning",
  };
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", tones[tone])}>
      {children}
    </span>
  );
}

/** Received → Preparing → On the way → Delivered */
export function OrderTracker({ status }: { status: OrderStatus }) {
  const current = ORDER_STATUSES.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Delivery status">
      {ORDER_STATUSES.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step} className="flex flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span className={cn("h-1 flex-1 rounded-full", i === 0 ? "opacity-0" : done ? "bg-primary" : "bg-border")} />
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
                )}
              >
                {i < current || status === "Delivered" ? <Check className="size-4" /> : i + 1}
              </span>
              <span
                className={cn(
                  "h-1 flex-1 rounded-full",
                  i === ORDER_STATUSES.length - 1 ? "opacity-0" : i < current ? "bg-primary" : "bg-border",
                )}
              />
            </div>
            <span
              className={cn("mt-2 text-xs font-medium sm:text-sm", i === current ? "text-foreground" : "text-muted-foreground")}
              {...(i === current ? { "aria-current": "step" as const } : {})}
            >
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
