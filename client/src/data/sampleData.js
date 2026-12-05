const inDays = (n) =>
  new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

export const lowStock = [
  { id: 1, name: "Jasmine Rice 5kg", category: "Grocery", stock: 8, reorderLevel: 20, supplier: "Golden Grains Trading" },
  { id: 2, name: "Fresh Milk 1L", category: "Dairy", stock: 12, reorderLevel: 30, supplier: "Farmfresh Dairy" },
  { id: 3, name: "Cooking Oil 1L", category: "Grocery", stock: 5, reorderLevel: 25, supplier: "Golden Grains Trading" },
  { id: 4, name: "Canned Sardines", category: "Canned Goods", stock: 14, reorderLevel: 40, supplier: "Pacific Foods" },
];

export const expiringSoon = [
  { id: 1, product: "Fresh Milk 1L", batch: "B-2411-02", qty: 18, expiry: inDays(2) },
  { id: 2, product: "Yogurt Cup 100g", batch: "B-2411-07", qty: 24, expiry: inDays(3) },
  { id: 3, product: "Sliced Bread", batch: "B-2412-01", qty: 15, expiry: inDays(5) },
  { id: 4, product: "Fresh Eggs (tray)", batch: "B-2411-11", qty: 20, expiry: inDays(9) },
  { id: 5, product: "Cheddar Cheese 200g", batch: "B-2411-15", qty: 10, expiry: inDays(12) },
];

export const recentMovements = [
  { id: 1, type: "IN", product: "Jasmine Rice 5kg", qty: 50, by: "Inventory Staff", time: "Today, 9:15 AM" },
  { id: 2, type: "OUT", product: "Fresh Milk 1L", qty: 24, by: "Inventory Staff", time: "Today, 8:40 AM" },
  { id: 3, type: "IN", product: "Canned Sardines", qty: 120, by: "Supplier Delivery", time: "Yesterday, 4:20 PM" },
  { id: 4, type: "OUT", product: "Cooking Oil 1L", qty: 18, by: "Inventory Staff", time: "Yesterday, 1:05 PM" },
];

export const topProducts = [
  { name: "Jasmine Rice 5kg", sold: 320 },
  { name: "Fresh Milk 1L", sold: 280 },
  { name: "Cooking Oil 1L", sold: 210 },
  { name: "Canned Sardines", sold: 190 },
  { name: "Sliced Bread", sold: 150 },
];

export const stockByCategory = [
  { name: "Grocery", units: 4200 },
  { name: "Canned Goods", units: 3100 },
  { name: "Dairy", units: 1250 },
  { name: "Beverages", units: 2800 },
  { name: "Personal Care", units: 900 },
];

export const totals = {
  totalProducts: 1248,
  inventoryValue: 482350,
  pendingOrders: 3,
};
