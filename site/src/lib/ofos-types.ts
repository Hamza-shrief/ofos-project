export type Role = "admin" | "customer";

export interface Account {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
  phone: string;
  address: string;
  registeredAt: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface FoodItem {
  id: number;
  name: string;
  description: string;
  photo: string;
  price: number;
  isAvailable: boolean;
  isDeleted: boolean;
  categoryId: number;
}

export interface CartItem {
  foodId: number;
  quantity: number;
}

export const ORDER_STATUSES = ["Received", "Preparing", "On the way", "Delivered"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  foodId: number;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: number;
  orderDate: string;
  totalAmount: number;
  status: OrderStatus;
  deliveryAddress: string;
  customerId: number;
  items: OrderItem[];
}

export interface Payment {
  id: number;
  amount: number;
  paymentMethod: string;
  paymentStatus: "Paid" | "Failed";
  paymentDate: string;
  transactionRef: string;
  orderId: number;
}

export interface OfosState {
  accounts: Account[];
  categories: Category[];
  foods: FoodItem[];
  carts: Record<string, CartItem[]>;
  orders: Order[];
  payments: Payment[];
  sessionAccountId: number | null;
}

export type FieldErrors = Record<string, string>;
