// Pure business rules of OFOS (no storage, no React), so they can be unit-tested.
import {
  ORDER_STATUSES,
  type FieldErrors,
  type OrderStatus,
  type Payment,
} from "./ofos-types";

export const MAX_QUANTITY = 50;
export const APPROVED_TEST_CARD = "4242424242424242";
export const DECLINED_TEST_CARD = "4000000000000002";

export function formatEGP(amount: number): string {
  return `${amount.toFixed(2)} EGP`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Local calendar day of a timestamp as YYYY-MM-DD (what a date input produces). */
export function toDateKey(iso: string): string {
  const d = new Date(iso);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// Demo-only salted hash so the browser copy never keeps a plain-text password.
// A real deployment hashes on the server (the SRS uses Werkzeug).
export function hashPassword(password: string, salt: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const s = `${salt}:${password}`;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 + c, 0x5bd1e995) ^ (h2 >>> 13);
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return `demo$${salt}$${hex(h1)}${hex(h2)}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const salt = stored.split("$")[1];
  if (!salt) return false;
  return hashPassword(password, salt) === stored;
}

export interface RegistrationInput {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  password: string;
  confirmPassword: string;
}

export function validateRegistration(
  input: RegistrationInput,
  existingEmails: string[],
): FieldErrors {
  const errors: FieldErrors = {};
  const email = input.email.trim().toLowerCase();
  if (input.fullName.trim().length < 3) errors["fullName"] = "Enter your full name (at least 3 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors["email"] = "Enter a valid email address.";
  else if (existingEmails.some((e) => e.toLowerCase() === email))
    errors["email"] = "This email is already registered.";
  if (!/^\+?\d{10,15}$/.test(input.phone.replace(/[\s-]/g, "")))
    errors["phone"] = "Enter a valid phone number (10 to 15 digits).";
  if (input.address.trim().length < 5) errors["address"] = "Enter your delivery address.";
  const pw = input.password;
  if (pw.length < 8 || !/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw) || !/[^A-Za-z0-9]/.test(pw))
    errors["password"] =
      "Password needs at least 8 characters with an upper-case letter, a lower-case letter, a number and a symbol.";
  if (input.confirmPassword !== pw) errors["confirmPassword"] = "Passwords do not match.";
  return errors;
}

/** Quantity must be a whole number from 1 to 50; anything else is rejected. */
export function parseQuantity(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(String(value).trim());
  if (String(value).trim() === "" || !Number.isInteger(n) || n < 1 || n > MAX_QUANTITY) return null;
  return n;
}

export function linesTotal(lines: { quantity: number; unitPrice: number }[]): number {
  return Math.round(lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0) * 100) / 100;
}

/** BR-5: Received → Preparing → On the way → Delivered, one step at a time. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = ORDER_STATUSES.indexOf(status);
  return ORDER_STATUSES[i + 1] ?? null;
}

export function canChangeStatus(from: OrderStatus, to: string): boolean {
  return nextStatus(from) === to;
}

export interface CardInput {
  holder: string;
  number: string;
  expiry: string;
  cvv: string;
}

export function cardDigits(number: string): string {
  return number.replace(/[\s-]/g, "");
}

export function validateCard(card: CardInput, now: Date): FieldErrors {
  const errors: FieldErrors = {};
  if (card.holder.trim().length < 2) errors["holder"] = "Enter the name on the card.";
  if (!/^\d{16}$/.test(cardDigits(card.number))) errors["number"] = "Card number must have 16 digits.";
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(card.expiry.trim());
  if (!m) errors["expiry"] = "Use the format MM/YY.";
  else {
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1))
      errors["expiry"] = "This card has expired.";
  }
  if (!/^\d{3}$/.test(card.cvv.trim())) errors["cvv"] = "CVV must have 3 digits.";
  return errors;
}

/** Simulated gateway: only the approved test card is accepted. */
export function isCardApproved(number: string): boolean {
  return cardDigits(number) === APPROVED_TEST_CARD;
}

export interface FoodInput {
  name: string;
  description: string;
  price: string;
  categoryId: number | null;
  /** New photo chosen in the form, or null to keep the current one. */
  photo: string | null;
  isAvailable: boolean;
}

export function validateFood(input: FoodInput, hasCurrentPhoto: boolean): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.trim() === "") errors["name"] = "Name is required.";
  if (input.description.trim() === "") errors["description"] = "Description / ingredients is required.";
  const price = Number(input.price);
  if (input.price.trim() === "" || !Number.isFinite(price)) errors["price"] = "Enter a price.";
  else if (price <= 0) errors["price"] = "Price must be greater than zero.";
  if (input.categoryId === null) errors["categoryId"] = "Choose a category.";
  if (!input.photo && !hasCurrentPhoto) errors["photo"] = "A photo is required.";
  return errors;
}

export type TransactionSearch =
  | { ok: true; payments: Payment[]; total: number }
  | { ok: false; error: string };

/** One date finds that day; two dates find the range (both days included). */
export function searchTransactions(payments: Payment[], from?: string, to?: string): TransactionSearch {
  const valid = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
  if ((from && !valid(from)) || (to && !valid(to)))
    return { ok: false, error: "Enter dates in the format YYYY-MM-DD." };
  if (from && to && from > to)
    return { ok: false, error: "The start date must not be after the end date." };
  const start = from ?? to;
  const end = to ?? from;
  const list = payments
    .filter((p) => p.paymentStatus === "Paid")
    .filter((p) => {
      if (!start || !end) return true;
      const key = toDateKey(p.paymentDate);
      return key >= start && key <= end;
    })
    .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
  const total = Math.round(list.reduce((s, p) => s + p.amount, 0) * 100) / 100;
  return { ok: true, payments: list, total };
}
