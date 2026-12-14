import { describe, expect, it } from "vitest";

import {
  canChangeStatus,
  isCardApproved,
  linesTotal,
  nextStatus,
  parseQuantity,
  searchTransactions,
  validateCard,
  validateFood,
  validateRegistration,
} from "@/lib/ofos-logic";
import type { Payment } from "@/lib/ofos-types";

describe("OFOS business rules", () => {
  it("approves only the 4242 test card and declines 4000 0000 0000 0002", () => {
    expect(isCardApproved("4242 4242 4242 4242")).toBe(true);
    expect(isCardApproved("4000 0000 0000 0002")).toBe(false);
  });

  it("rejects a wrong card number, an expired date and a bad CVV", () => {
    const errors = validateCard(
      { holder: "Sara Ali", number: "1234", expiry: "01/20", cvv: "12" },
      new Date(2026, 11, 14),
    );
    expect(Object.keys(errors).sort()).toEqual(["cvv", "expiry", "number"]);
  });

  it("moves order status one step at a time and stops at Delivered", () => {
    expect(nextStatus("Received")).toBe("Preparing");
    expect(nextStatus("Preparing")).toBe("On the way");
    expect(nextStatus("On the way")).toBe("Delivered");
    expect(nextStatus("Delivered")).toBeNull();
    expect(canChangeStatus("Received", "Delivered")).toBe(false);
    expect(canChangeStatus("Delivered", "Received")).toBe(false);
  });

  it("recalculates the cart total from quantity and unit price", () => {
    expect(linesTotal([{ quantity: 2, unitPrice: 120 }])).toBe(240);
    expect(linesTotal([{ quantity: 3, unitPrice: 120 }])).toBe(360);
  });

  it("accepts quantities 1 to 50 only", () => {
    expect(parseQuantity("1")).toBe(1);
    expect(parseQuantity(50)).toBe(50);
    for (const bad of [0, -1, 51, "abc", "", "1.5"]) expect(parseQuantity(bad)).toBeNull();
  });

  it("rejects a duplicate email in a different letter case", () => {
    const errors = validateRegistration(
      {
        fullName: "Sara Ali",
        email: "Customer@OFOS.com",
        phone: "01012345678",
        address: "12 El-Tahrir St",
        password: "Customer@123",
        confirmPassword: "Customer@123",
      },
      ["customer@ofos.com"],
    );
    expect(errors).toEqual({ email: "This email is already registered." });
  });

  it("requires a food price greater than zero, a name and a photo", () => {
    const errors = validateFood(
      { name: "", description: "x", price: "0", categoryId: 1, photo: null, isAvailable: true },
      false,
    );
    expect(Object.keys(errors).sort()).toEqual(["name", "photo", "price"]);
  });

  it("totals transactions and filters them by date or range", () => {
    const pay = (id: number, amount: number, date: string): Payment => ({
      id,
      amount,
      paymentMethod: "Card",
      paymentStatus: "Paid",
      paymentDate: new Date(`${date}T12:00:00`).toISOString(),
      transactionRef: `T${id}`,
      orderId: id,
    });
    const payments = [pay(1, 120, "2026-12-14"), pay(2, 145, "2026-12-14"), pay(3, 80, "2026-12-01")];
    expect(searchTransactions(payments)).toMatchObject({ ok: true, total: 345 });
    expect(searchTransactions(payments, "2026-12-14")).toMatchObject({ ok: true, total: 265 });
    expect(searchTransactions(payments, "2026-11-01", "2026-11-30")).toMatchObject({ ok: true, total: 0 });
    expect(searchTransactions(payments, "2026-12-14", "2026-12-01").ok).toBe(false);
  });
});
