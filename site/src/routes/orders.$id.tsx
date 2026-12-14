import { createFileRoute, Link } from "@tanstack/react-router";

import { ErrorPage } from "@/components/error-page";
import { RequireRole } from "@/components/guards";
import { OrderItemsTable, PaymentCard, Row } from "@/components/order-details";
import { OrderTracker, StatusBadge } from "@/components/order-status";
import { card, pageTitle, textLink } from "@/components/ui-classes";
import { formatDateTime } from "@/lib/ofos-logic";
import { currentUser, useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/orders/$id")({
  head: () => pageMeta("Order details", "Items, total, payment and delivery tracking of your OFOS order."),
  component: () => (
    <RequireRole role="customer">
      <OrderDetailPage />
    </RequireRole>
  ),
});

function OrderDetailPage() {
  const { id } = Route.useParams();
  const state = useOfos();
  const user = currentUser(state);
  const order = state.orders.find((o) => String(o.id) === id);
  if (!order) return <ErrorPage code={404} />;
  // BR-7: another customer's order is forbidden.
  if (order.customerId !== user?.id) return <ErrorPage code={403} />;
  const payment = state.payments.find((p) => p.orderId === order.id);

  return (
    <div>
      <Link to="/orders" className={textLink}>
        ← Back to My Orders
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className={pageTitle}>Order #{order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Placed on {formatDateTime(order.orderDate)}</p>

      <section className={`${card} mt-6 p-6`}>
        <h2 className="text-xl font-semibold">Delivery tracking</h2>
        <div className="mt-5">
          <OrderTracker status={order.status} />
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <OrderItemsTable order={order} />
        <div className="space-y-6">
          <PaymentCard payment={payment} />
          <div className={`${card} p-6`}>
            <h2 className="text-xl font-semibold">Delivery</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Address">{order.deliveryAddress}</Row>
              <Row label="Phone">{user.phone}</Row>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
