import { card, table, tableWrap, td, th } from "@/components/ui-classes";
import { Pill } from "@/components/order-status";
import { formatDateTime, formatEGP } from "@/lib/ofos-logic";
import type { Order, Payment } from "@/lib/ofos-types";

/** Items table and payment block shared by the customer and admin order pages. */
export function OrderItemsTable({ order }: { order: Order }) {
  return (
    <div className={tableWrap}>
      <table className={`${table} min-w-[480px]`}>
        <thead>
          <tr>
            <th className={th}>Item</th>
            <th className={`${th} text-right`}>Unit price</th>
            <th className={`${th} text-right`}>Quantity</th>
            <th className={`${th} text-right`}>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.foodId}>
              <td className={`${td} font-medium`}>{i.name}</td>
              <td className={`${td} text-right whitespace-nowrap`}>{formatEGP(i.unitPrice)}</td>
              <td className={`${td} text-right`}>{i.quantity}</td>
              <td className={`${td} text-right whitespace-nowrap`}>{formatEGP(i.unitPrice * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} className="px-4 py-3 text-right font-semibold">
              Total
            </td>
            <td className="px-4 py-3 text-right text-lg font-semibold whitespace-nowrap text-primary">
              {formatEGP(order.totalAmount)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function PaymentCard({ payment }: { payment: Payment | undefined }) {
  return (
    <div className={`${card} p-6`}>
      <h2 className="text-xl font-semibold">Payment</h2>
      {payment ? (
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Status">
            <Pill tone={payment.paymentStatus === "Paid" ? "success" : "muted"}>{payment.paymentStatus}</Pill>
          </Row>
          <Row label="Method">{payment.paymentMethod}</Row>
          <Row label="Amount">{formatEGP(payment.amount)}</Row>
          <Row label="Date">{formatDateTime(payment.paymentDate)}</Row>
          <Row label="Reference">{payment.transactionRef}</Row>
        </dl>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">No payment recorded.</p>
      )}
    </div>
  );
}

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words font-medium">{children}</dd>
    </div>
  );
}
