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

export const inventoryProducts = [
  { id: 1, name: "Jasmine Rice 5kg", category: "Grocery", unitPrice: 285, reorderLevel: 20,
    batches: [
      { id: "b1", batchNo: "B-2411-01", qty: 5, expiry: inDays(180) },
      { id: "b2", batchNo: "B-2412-03", qty: 3, expiry: inDays(240) },
    ] },
  { id: 2, name: "Fresh Milk 1L", category: "Dairy", unitPrice: 98, reorderLevel: 30,
    batches: [
      { id: "b3", batchNo: "B-2411-02", qty: 10, expiry: inDays(2) },
      { id: "b4", batchNo: "B-2412-05", qty: 22, expiry: inDays(9) },
    ] },
  { id: 3, name: "Cooking Oil 1L", category: "Grocery", unitPrice: 142, reorderLevel: 25,
    batches: [{ id: "b5", batchNo: "B-2410-08", qty: 5, expiry: inDays(300) }] },
  { id: 4, name: "Canned Sardines", category: "Canned Goods", unitPrice: 28, reorderLevel: 40,
    batches: [{ id: "b6", batchNo: "B-2409-04", qty: 14, expiry: inDays(400) }] },
  { id: 5, name: "Sliced Bread", category: "Grocery", unitPrice: 65, reorderLevel: 15,
    batches: [{ id: "b7", batchNo: "B-2412-01", qty: 30, expiry: inDays(5) }] },
  { id: 6, name: "Yogurt Cup 100g", category: "Dairy", unitPrice: 35, reorderLevel: 20,
    batches: [
      { id: "b8", batchNo: "B-2411-07", qty: 24, expiry: inDays(3) },
      { id: "b9", batchNo: "B-2412-09", qty: 40, expiry: inDays(14) },
    ] },
  { id: 7, name: "Bottled Water 500ml", category: "Beverages", unitPrice: 18, reorderLevel: 100,
    batches: [{ id: "b10", batchNo: "B-2411-20", qty: 260, expiry: inDays(365) }] },
  { id: 8, name: "Shampoo 180ml", category: "Personal Care", unitPrice: 119, reorderLevel: 15,
    batches: [] },
  { id: 9, name: "Cheddar Cheese 200g", category: "Dairy", unitPrice: 112, reorderLevel: 12,
    batches: [
      { id: "b11", batchNo: "B-2411-15", qty: 10, expiry: inDays(12) },
      { id: "b12", batchNo: "B-2412-11", qty: 8, expiry: inDays(30) },
    ] },
  { id: 10, name: "Orange Juice 1L", category: "Beverages", unitPrice: 88, reorderLevel: 30,
    batches: [{ id: "b13", batchNo: "B-2412-14", qty: 45, expiry: inDays(60) }] },
];

export const suppliers = [
  { id: 1, name: "Golden Grains Trading", contact: "Maria Santos", phone: "0917 123 4567", email: "orders@goldengrains.example", products: "Jasmine Rice, Cooking Oil", active: true },
  { id: 2, name: "Farmfresh Dairy", contact: "Jose Reyes", phone: "0918 234 5678", email: "sales@farmfresh.example", products: "Milk, Yogurt, Cheese", active: true },
  { id: 3, name: "Pacific Foods", contact: "Ana Cruz", phone: "0919 345 6789", email: "hello@pacificfoods.example", products: "Canned Sardines, Canned Goods", active: true },
  { id: 4, name: "Sunrise Beverages", contact: "Paolo Lim", phone: "0920 456 7890", email: "orders@sunrisebev.example", products: "Bottled Water, Orange Juice", active: true },
  { id: 5, name: "CleanCare Distributors", contact: "Liza Tan", phone: "0921 567 8901", email: "sales@cleancare.example", products: "Shampoo, Soap", active: false },
];

export const purchaseOrders = [
  { id: "o3", poNo: "PO-0003", supplierName: "Pacific Foods", date: inDays(-1), status: "Pending",
    lines: [{ id: "l5", product: "Canned Sardines", qty: 120, unitCost: 20 }] },
  { id: "o2", poNo: "PO-0002", supplierName: "Farmfresh Dairy", date: inDays(-3), status: "Approved",
    lines: [
      { id: "l3", product: "Fresh Milk 1L", qty: 60, unitCost: 70 },
      { id: "l4", product: "Yogurt Cup 100g", qty: 40, unitCost: 25 },
    ] },
  { id: "o1", poNo: "PO-0001", supplierName: "Golden Grains Trading", date: inDays(-10), status: "Delivered",
    lines: [
      { id: "l1", product: "Jasmine Rice 5kg", qty: 50, unitCost: 200 },
      { id: "l2", product: "Cooking Oil 1L", qty: 30, unitCost: 100 },
    ] },
  { id: "o4", poNo: "PO-0004", supplierName: "Sunrise Beverages", date: inDays(-20), status: "Cancelled",
    lines: [{ id: "l6", product: "Bottled Water 500ml", qty: 200, unitCost: 12 }] },
];

export const productInsights = {
  "Jasmine Rice 5kg": { supplier: "Golden Grains Trading", leadTimeDays: 3, avgDailySales: 6, unitCost: 200 },
  "Fresh Milk 1L": { supplier: "Farmfresh Dairy", leadTimeDays: 2, avgDailySales: 9, unitCost: 70 },
  "Cooking Oil 1L": { supplier: "Golden Grains Trading", leadTimeDays: 3, avgDailySales: 7, unitCost: 100 },
  "Canned Sardines": { supplier: "Pacific Foods", leadTimeDays: 5, avgDailySales: 6, unitCost: 20 },
  "Sliced Bread": { supplier: "Golden Grains Trading", leadTimeDays: 2, avgDailySales: 10, unitCost: 45 },
  "Yogurt Cup 100g": { supplier: "Farmfresh Dairy", leadTimeDays: 2, avgDailySales: 5, unitCost: 25 },
  "Bottled Water 500ml": { supplier: "Sunrise Beverages", leadTimeDays: 3, avgDailySales: 40, unitCost: 12 },
  "Shampoo 180ml": { supplier: "CleanCare Distributors", leadTimeDays: 7, avgDailySales: 2, unitCost: 85 },
  "Cheddar Cheese 200g": { supplier: "Farmfresh Dairy", leadTimeDays: 2, avgDailySales: 0.5, unitCost: 80 },
  "Orange Juice 1L": { supplier: "Sunrise Beverages", leadTimeDays: 3, avgDailySales: 6, unitCost: 60 },
};

export const salesHistory = (() => {
  const records = [];
  for (let i = 0; i < 90; i++) {
    const date = inDays(-i);
    inventoryProducts.forEach((p) => {
      const info = productInsights[p.name];
      if (!info) return;
      const factor = 0.7 + ((i * 3 + p.id * 5) % 7) / 10;
      const units = Math.round(info.avgDailySales * factor);
      records.push({
        date,
        product: p.name,
        category: p.category,
        units,
        revenue: units * p.unitPrice,
      });
    });
  }
  return records;
})();

export const users = [
  { id: 1, name: "Rafael Mendoza", email: "admin@store.example", role: "Admin", active: true, supplier: "", lastLogin: inDays(0) },
  { id: 2, name: "Carla Dizon", email: "carla.dizon@store.example", role: "Store Manager", active: true, supplier: "", lastLogin: inDays(0) },
  { id: 3, name: "Miguel Ramos", email: "miguel.ramos@store.example", role: "Store Manager", active: true, supplier: "", lastLogin: inDays(-1) },
  { id: 4, name: "Joy Villanueva", email: "joy.villanueva@store.example", role: "Inventory Staff", active: true, supplier: "", lastLogin: inDays(0) },
  { id: 5, name: "Ken Bautista", email: "ken.bautista@store.example", role: "Inventory Staff", active: true, supplier: "", lastLogin: inDays(-2) },
  { id: 6, name: "Nina Flores", email: "nina.flores@store.example", role: "Inventory Staff", active: false, supplier: "", lastLogin: inDays(-45) },
  { id: 7, name: "Maria Santos", email: "orders@goldengrains.example", role: "Supplier", active: true, supplier: "Golden Grains Trading", lastLogin: inDays(-3) },
  { id: 8, name: "Jose Reyes", email: "sales@farmfresh.example", role: "Supplier", active: true, supplier: "Farmfresh Dairy", lastLogin: inDays(-5) },
  { id: 9, name: "Ana Cruz", email: "hello@pacificfoods.example", role: "Supplier", active: true, supplier: "Pacific Foods", lastLogin: "" },
];
