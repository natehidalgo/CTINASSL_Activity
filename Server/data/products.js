const inDays = (n) =>
  new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

const products = [
  { id: 1, name: "Jasmine Rice 5kg", category: "Grocery", unitPrice: 285, reorderLevel: 20,
    batches: [
      { batchNo: "B-2411-01", qty: 5, expiry: inDays(180) },
      { batchNo: "B-2412-03", qty: 3, expiry: inDays(240) },
    ] },
  { id: 2, name: "Fresh Milk 1L", category: "Dairy", unitPrice: 98, reorderLevel: 30,
    batches: [
      { batchNo: "B-2411-02", qty: 10, expiry: inDays(2) },
      { batchNo: "B-2412-05", qty: 22, expiry: inDays(9) },
    ] },
  { id: 3, name: "Cooking Oil 1L", category: "Grocery", unitPrice: 142, reorderLevel: 25,
    batches: [{ batchNo: "B-2410-08", qty: 5, expiry: inDays(300) }] },
  { id: 4, name: "Canned Sardines", category: "Canned Goods", unitPrice: 28, reorderLevel: 40,
    batches: [{ batchNo: "B-2409-04", qty: 14, expiry: inDays(400) }] },
  { id: 5, name: "Bottled Water 500ml", category: "Beverages", unitPrice: 18, reorderLevel: 100,
    batches: [{ batchNo: "B-2411-20", qty: 260, expiry: inDays(365) }] },
];

module.exports = products;
