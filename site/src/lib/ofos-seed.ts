import { foodImages } from "./food-images";
import { hashPassword, linesTotal } from "./ofos-logic";
import type { Account, FoodItem, OfosState, Order, OrderStatus, Payment } from "./ofos-types";

// Demo data from Appendix A of the SRS. Built on first visit in the browser.
export function createSeed(now: Date): OfosState {
  const ago = (days: number, minutes = 0) =>
    new Date(now.getTime() - days * 86_400_000 - minutes * 60_000).toISOString();

  const accounts: Account[] = [
    {
      id: 1,
      fullName: "OFOS Admin",
      email: "admin@ofos.com",
      passwordHash: hashPassword("Admin@123", "a1f4"),
      role: "admin",
      phone: "",
      address: "",
      registeredAt: ago(30),
    },
    {
      id: 2,
      fullName: "Sara Ali",
      email: "customer@ofos.com",
      passwordHash: hashPassword("Customer@123", "c7d2"),
      role: "customer",
      phone: "01012345678",
      address: "12 El-Tahrir St, Dokki, Giza",
      registeredAt: ago(21),
    },
    {
      id: 3,
      fullName: "Omar Hassan",
      email: "omar.hassan@example.com",
      passwordHash: hashPassword("Omar@1234", "9be0"),
      role: "customer",
      phone: "01198765432",
      address: "45 Abbas El-Akkad St, Nasr City, Cairo",
      registeredAt: ago(14),
    },
    {
      id: 4,
      fullName: "Mona Adel",
      email: "mona.adel@example.com",
      passwordHash: hashPassword("Mona@1234", "3c55"),
      role: "customer",
      phone: "01234567890",
      address: "8 Road 9, Maadi, Cairo",
      registeredAt: ago(6),
    },
  ];

  const categories = [
    { id: 1, name: "Pizza" },
    { id: 2, name: "Burgers" },
    { id: 3, name: "Pasta" },
    { id: 4, name: "Drinks" },
    { id: 5, name: "Desserts" },
  ];

  const food = (
    id: number,
    categoryId: number,
    name: string,
    price: number,
    photo: string,
    description: string,
    isAvailable = true,
  ): FoodItem => ({
    id,
    categoryId,
    name,
    price,
    photo: foodImages[photo] ?? "",
    description,
    isAvailable,
    isDeleted: false,
  });

  const foods: FoodItem[] = [
    food(1, 1, "Margherita Pizza", 120, "margherita-pizza", "Classic thin-crust pizza with tomato sauce, fresh mozzarella, basil and olive oil."),
    food(2, 1, "Pepperoni Pizza", 145, "pepperoni-pizza", "Tomato sauce, mozzarella and a generous layer of beef pepperoni."),
    food(3, 1, "BBQ Chicken Pizza", 160, "bbq-chicken-pizza", "Grilled chicken, smoky BBQ sauce, red onion, sweet corn and mozzarella."),
    food(4, 2, "Classic Beef Burger", 110, "beef-burger", "Grilled beef patty, cheddar, lettuce, tomato, pickles and house sauce in a toasted bun."),
    food(5, 2, "Crispy Chicken Burger", 95, "chicken-burger", "Crispy fried chicken fillet, coleslaw, pickles and garlic mayo."),
    food(6, 3, "Fettuccine Alfredo", 105, "fettuccine-alfredo", "Fettuccine in a creamy parmesan sauce with grilled chicken and mushrooms."),
    food(7, 3, "Spaghetti Bolognese", 100, "spaghetti-bolognese", "Spaghetti with slow-cooked minced beef and tomato sauce, topped with parmesan."),
    food(8, 4, "Fresh Orange Juice", 35, "orange-juice", "Freshly squeezed oranges, no added sugar."),
    food(9, 4, "Mango Smoothie", 45, "mango-smoothie", "Egyptian mango blended with milk and ice."),
    food(10, 4, "Cola", 20, "cola", "Chilled 330 ml can."),
    food(11, 5, "Chocolate Lava Cake", 60, "lava-cake", "Warm chocolate cake with a molten centre, served with vanilla ice cream."),
    food(12, 5, "Om Ali", 50, "om-ali", "Traditional Egyptian bread pudding with milk, cream, nuts and raisins."),
    food(13, 4, "Strawberry Juice (Seasonal)", 40, "strawberry-juice", "Fresh strawberries blended with ice. Available in strawberry season only.", false),
  ];

  const orders: Order[] = [];
  const payments: Payment[] = [];
  const addOrder = (
    customerId: number,
    orderDate: string,
    status: OrderStatus,
    lines: [foodId: number, quantity: number][],
  ) => {
    const id = 1001 + orders.length;
    const customer = accounts.find((a) => a.id === customerId);
    const items = lines.flatMap(([foodId, quantity]) => {
      const f = foods.find((x) => x.id === foodId);
      return f ? [{ foodId, name: f.name, quantity, unitPrice: f.price }] : [];
    });
    const totalAmount = linesTotal(items);
    orders.push({
      id,
      orderDate,
      totalAmount,
      status,
      deliveryAddress: customer?.address ?? "",
      customerId,
      items,
    });
    payments.push({
      id: payments.length + 1,
      amount: totalAmount,
      paymentMethod: "Credit / debit card",
      paymentStatus: "Paid",
      paymentDate: orderDate,
      transactionRef: `TXN-SEED-${id}`,
      orderId: id,
    });
  };

  addOrder(2, ago(4, 95), "Delivered", [[1, 2]]);
  addOrder(3, ago(3, 20), "Delivered", [[2, 1]]);
  addOrder(4, ago(1, 150), "On the way", [[4, 1], [10, 2]]);
  addOrder(2, ago(0, 40), "Preparing", [[6, 1], [8, 1], [11, 1]]);
  addOrder(3, ago(0, 12), "Received", [[3, 1], [9, 1]]);

  return { accounts, categories, foods, carts: {}, orders, payments, sessionAccountId: null };
}
