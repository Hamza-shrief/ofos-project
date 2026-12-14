import { createFileRoute, Link } from "@tanstack/react-router";

import { ErrorPage } from "@/components/error-page";
import { OrderItemsTable, PaymentCard, Row } from "@/components/order-details";
import { OrderTracker, StatusBadge } from "@/components/order-status";
import { card, pageTitle, textLink } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { flash } from "@/lib/flash";
import { formatDateTime, nextStatus } from "@/lib/ofos-logic";
import { updateOrderStatus, useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin/orders/$id")({
  head: () => pageMeta("Order details", "Order details and delivery status update for the OFOS Admin."),
  component: AdminOrderPage,
});

function AdminOrderPage() {
  const { id } = Route.useParams();
  const s = useOfos();
  const order = s.orders.find((o) => String(o.id) === id);
  if (!order) return <ErrorPage code={404} />;
  const customer = s.accounts.find((a) => a.id === order.customerId);
  const payment = s.payments.find((p) => p.orderId === order.id);
  const next = nextStatus(order.status);

  function advance() {
    if (!order || !next) return;
    const result = updateOrderStatus(order.id, next);
    if (result.ok) flash("success", `Order #${order.id} is now “${next}”. The customer can see the new status.`);
    else flash("error", result.message);
  }

  return (
    <div>
      <Link to="/admin/orders" className={textLink}>
        ← Back to orders
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className={pageTitle}>Order #{order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Placed on {formatDateTime(order.orderDate)}</p>

      <section className={`${card} mt-6 p-6`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold">Delivery status</h2>
          {next ? (
            <Button size="lg" onClick={advance}>
              Mark as “{next}”
            </Button>
          ) : (
            <p className="text-sm font-medium text-success">Delivered — no further status change.</p>
          )}
        </div>
        <div className="mt-6">
          <OrderTracker status={order.status} />
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <OrderItemsTable order={order} />
        <div className="space-y-6">
          <div className={`${card} p-6`}>
            <h2 className="text-xl font-semibold">Customer</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Name">{customer?.fullName ?? "—"}</Row>
              <Row label="Email">{customer?.email ?? "—"}</Row>
              <Row label="Phone">{customer?.phone ?? "—"}</Row>
              <Row label="Address">{order.deliveryAddress}</Row>
            </dl>
          </div>
          <PaymentCard payment={payment} />
        </div>
      </div>
    </div>
  );
}
