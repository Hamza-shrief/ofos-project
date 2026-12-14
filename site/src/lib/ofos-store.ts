// Front-end only data layer: everything lives in the browser's localStorage,
// standing in for the Flask + SQLite back end described in the SRS.
import { useSyncExternalStore } from "react";

import {
  canChangeStatus,
  isCardApproved,
  linesTotal,
  hashPassword,
  parseQuantity,
  validateCard,
  validateFood,
  validateRegistration,
  verifyPassword,
  MAX_QUANTITY,
  type CardInput,
  type FoodInput,
  type RegistrationInput,
} from "./ofos-logic";
import { createSeed } from "./ofos-seed";
import type { Account, CartItem, FieldErrors, FoodItem, OfosState, Role } from "./ofos-types";

const STORAGE_KEY = "ofos-state-v1";

const EMPTY_STATE: OfosState = {
  accounts: [],
  categories: [],
  foods: [],
  carts: {},
  orders: [],
  payments: [],
  sessionAccountId: null,
};

let state: OfosState | null = null;
const listeners = new Set<() => void>();

function persist(s: OfosState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // Storage full or blocked: keep working from memory.
  }
}

export function getState(): OfosState {
  if (state) return state;
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = JSON.parse(raw) as OfosState;
  } catch {
    state = null;
  }
  if (!state) {
    state = createSeed(new Date());
    persist(state);
  }
  return state;
}

function commit(next: OfosState) {
  state = next;
  persist(next);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useOfos(): OfosState {
  return useSyncExternalStore(subscribe, getState, () => EMPTY_STATE);
}

export function currentUser(s: OfosState): Account | null {
  return s.accounts.find((a) => a.id === s.sessionAccountId) ?? null;
}

export function useCurrentUser(): Account | null {
  return currentUser(useOfos());
}

export interface CartLine {
  food: FoodItem;
  quantity: number;
  subtotal: number;
}

export function cartLines(s: OfosState, accountId: number): CartLine[] {
  return (s.carts[String(accountId)] ?? []).flatMap((item) => {
    const food = s.foods.find((f) => f.id === item.foodId && f.isAvailable && !f.isDeleted);
    return food ? [{ food, quantity: item.quantity, subtotal: food.price * item.quantity }] : [];
  });
}

export function cartTotal(lines: CartLine[]): number {
  return linesTotal(lines.map((l) => ({ quantity: l.quantity, unitPrice: l.food.price })));
}

const nextId = (rows: { id: number }[], start = 1) =>
  rows.reduce((max, r) => Math.max(max, r.id), start - 1) + 1;

type Ok<T = object> = { ok: true } & T;
type Fail = { ok: false; message: string };

// ---------- Accounts ----------

export function registerCustomer(input: RegistrationInput): Ok | { ok: false; errors: FieldErrors } {
  const s = getState();
  const errors = validateRegistration(
    input,
    s.accounts.map((a) => a.email),
  );
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const id = nextId(s.accounts);
  const salt = Math.random().toString(16).slice(2, 6).padEnd(4, "0");
  const account: Account = {
    id,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: hashPassword(input.password, salt),
    role: "customer",
    phone: input.phone.trim(),
    address: input.address.trim(),
    registeredAt: new Date().toISOString(),
  };
  commit({ ...s, accounts: [...s.accounts, account], carts: { ...s.carts, [String(id)]: [] } });
  return { ok: true };
}

export function login(email: string, password: string): Ok<{ role: Role; fullName: string }> | Fail {
  const s = getState();
  const account = s.accounts.find((a) => a.email === email.trim().toLowerCase());
  if (!account || !verifyPassword(password, account.passwordHash))
    return { ok: false, message: "Invalid email or password." };
  commit({ ...s, sessionAccountId: account.id });
  return { ok: true, role: account.role, fullName: account.fullName };
}

export function logout() {
  commit({ ...getState(), sessionAccountId: null });
}

// ---------- Cart ----------

function customerOrFail(s: OfosState): Account | Fail {
  const user = currentUser(s);
  if (!user) return { ok: false, message: "Please log in to continue." };
  if (user.role !== "customer") return { ok: false, message: "Only customers can use the cart." };
  return user;
}

function writeCart(s: OfosState, accountId: number, items: CartItem[]) {
  commit({ ...s, carts: { ...s.carts, [String(accountId)]: items } });
}

export function addToCart(foodId: number, quantity: unknown): Ok<{ message: string }> | Fail {
  const s = getState();
  const user = customerOrFail(s);
  if ("ok" in user) return user;
  const qty = parseQuantity(quantity);
  if (qty === null)
    return { ok: false, message: `Quantity must be a whole number from 1 to ${MAX_QUANTITY}.` };
  const food = s.foods.find((f) => f.id === foodId);
  if (!food || !food.isAvailable || food.isDeleted)
    return { ok: false, message: "This item is not available." };
  const items = s.carts[String(user.id)] ?? [];
  const existing = items.find((i) => i.foodId === foodId);
  const total = (existing?.quantity ?? 0) + qty;
  if (total > MAX_QUANTITY)
    return { ok: false, message: `You can order at most ${MAX_QUANTITY} of one item.` };
  writeCart(
    s,
    user.id,
    existing
      ? items.map((i) => (i.foodId === foodId ? { ...i, quantity: total } : i))
      : [...items, { foodId, quantity: qty }],
  );
  return { ok: true, message: `${food.name} × ${qty} added to your cart.` };
}

export function setCartQuantity(foodId: number, quantity: unknown): Ok | Fail {
  const s = getState();
  const user = customerOrFail(s);
  if ("ok" in user) return user;
  const qty = parseQuantity(quantity);
  if (qty === null)
    return { ok: false, message: `Quantity must be a whole number from 1 to ${MAX_QUANTITY}.` };
  const items = s.carts[String(user.id)] ?? [];
  writeCart(
    s,
    user.id,
    items.map((i) => (i.foodId === foodId ? { ...i, quantity: qty } : i)),
  );
  return { ok: true };
}

export function removeFromCart(foodId: number): Ok | Fail {
  const s = getState();
  const user = customerOrFail(s);
  if ("ok" in user) return user;
  writeCart(
    s,
    user.id,
    (s.carts[String(user.id)] ?? []).filter((i) => i.foodId !== foodId),
  );
  return { ok: true };
}

// ---------- Orders and payment ----------

export type PlaceOrderResult =
  | Ok<{ orderId: number }>
  | { ok: false; reason: "validation"; errors: FieldErrors }
  | { ok: false; reason: "declined" | "empty" | "auth"; message: string };

/** BR-3: the order and its payment are saved together, only after the gateway approves. */
export function placeOrder(deliveryAddress: string, card: CardInput): PlaceOrderResult {
  const s = getState();
  const user = customerOrFail(s);
  if ("ok" in user) return { ok: false, reason: "auth", message: user.message };
  const lines = cartLines(s, user.id);
  if (lines.length === 0) return { ok: false, reason: "empty", message: "Your cart is empty." };

  const errors = validateCard(card, new Date());
  if (deliveryAddress.trim().length < 5) errors["address"] = "Enter the delivery address.";
  if (Object.keys(errors).length > 0) return { ok: false, reason: "validation", errors };

  // Card details go to the (simulated) gateway only and are never saved.
  if (!isCardApproved(card.number))
    return {
      ok: false,
      reason: "declined",
      message: "Payment declined by the gateway. No order was created — check the card and try again.",
    };

  const now = new Date().toISOString();
  const orderId = nextId(s.orders, 1001);
  const totalAmount = cartTotal(lines);
  commit({
    ...s,
    orders: [
      ...s.orders,
      {
        id: orderId,
        orderDate: now,
        totalAmount,
        status: "Received",
        deliveryAddress: deliveryAddress.trim(),
        customerId: user.id,
        items: lines.map((l) => ({
          foodId: l.food.id,
          name: l.food.name,
          quantity: l.quantity,
          unitPrice: l.food.price,
        })),
      },
    ],
    payments: [
      ...s.payments,
      {
        id: nextId(s.payments),
        amount: totalAmount,
        paymentMethod: "Credit / debit card",
        paymentStatus: "Paid",
        paymentDate: now,
        transactionRef: `TXN-${Date.now().toString(36).toUpperCase()}-${orderId}`,
        orderId,
      },
    ],
    carts: { ...s.carts, [String(user.id)]: [] },
  });
  return { ok: true, orderId };
}

// ---------- Admin ----------

function adminOrFail(s: OfosState): Fail | null {
  return currentUser(s)?.role === "admin"
    ? null
    : { ok: false, message: "Only the Admin can do this." };
}

export function saveFood(
  id: number | null,
  input: FoodInput,
): Ok<{ id: number }> | { ok: false; errors: FieldErrors } {
  const s = getState();
  const denied = adminOrFail(s);
  if (denied) return { ok: false, errors: { form: denied.message } };
  const current = id === null ? undefined : s.foods.find((f) => f.id === id);
  if (id !== null && !current) return { ok: false, errors: { form: "This food item no longer exists." } };
  const errors = validateFood(input, Boolean(current?.photo));
  if (Object.keys(errors).length > 0 || input.categoryId === null) return { ok: false, errors };
  const fields = {
    name: input.name.trim(),
    description: input.description.trim(),
    price: Math.round(Number(input.price) * 100) / 100,
    categoryId: input.categoryId,
    isAvailable: input.isAvailable,
  };
  if (current) {
    commit({
      ...s,
      foods: s.foods.map((f) =>
        f.id === current.id ? { ...f, ...fields, photo: input.photo ?? f.photo } : f,
      ),
    });
    return { ok: true, id: current.id };
  }
  const newId = nextId(s.foods);
  commit({
    ...s,
    foods: [...s.foods, { id: newId, ...fields, photo: input.photo ?? "", isDeleted: false }],
  });
  return { ok: true, id: newId };
}

export function setFoodAvailability(id: number, isAvailable: boolean): Ok | Fail {
  const s = getState();
  const denied = adminOrFail(s);
  if (denied) return denied;
  commit({ ...s, foods: s.foods.map((f) => (f.id === id ? { ...f, isAvailable } : f)) });
  return { ok: true };
}

/** BR-6: an item that appears in past orders is only hidden, so old orders keep it. */
export function deleteFood(id: number): Ok | Fail {
  const s = getState();
  const denied = adminOrFail(s);
  if (denied) return denied;
  const wasOrdered = s.orders.some((o) => o.items.some((i) => i.foodId === id));
  const carts = Object.fromEntries(
    Object.entries(s.carts).map(([k, items]) => [k, items.filter((i) => i.foodId !== id)]),
  );
  commit({
    ...s,
    carts,
    foods: wasOrdered
      ? s.foods.map((f) => (f.id === id ? { ...f, isDeleted: true, isAvailable: false } : f))
      : s.foods.filter((f) => f.id !== id),
  });
  return { ok: true };
}

export function updateOrderStatus(orderId: number, to: string): Ok | Fail {
  const s = getState();
  const denied = adminOrFail(s);
  if (denied) return denied;
  const order = s.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false, message: "Order not found." };
  if (!canChangeStatus(order.status, to))
    return { ok: false, message: `An order cannot go from ${order.status} to ${to}.` };
  commit({
    ...s,
    orders: s.orders.map((o) =>
      o.id === orderId && canChangeStatus(o.status, to) ? { ...o, status: to as typeof o.status } : o,
    ),
  });
  return { ok: true };
}

export function resetDemoData() {
  commit(createSeed(new Date()));
}
