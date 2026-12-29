const products = require("../data/products");

const findProduct = (id) => products.find((p) => p.id === Number(id));

const totalStock = (product) =>
  product.batches.reduce((sum, b) => sum + b.qty, 0);

const stockIn = (request, response) => {
  const product = findProduct(request.params.id);
  if (!product) {
    return response.status(404).json({ message: "Product not found" });
  }

  const { batchNo, qty, expiry } = request.body || {};
  const amount = Number(qty);

  if (!batchNo || !(amount > 0)) {
    return response
      .status(400)
      .json({ message: "batchNo and a quantity above 0 are required" });
  }

  const existing = product.batches.find((b) => b.batchNo === batchNo);
  if (existing) {
    existing.qty += amount;
  } else {
    product.batches.push({ batchNo, qty: amount, expiry: expiry || "" });
  }

  response.status(200).json(product);
};

const stockOut = (request, response) => {
  const product = findProduct(request.params.id);
  if (!product) {
    return response.status(404).json({ message: "Product not found" });
  }

  const amount = Number((request.body || {}).qty);
  if (!(amount > 0)) {
    return response
      .status(400)
      .json({ message: "A quantity above 0 is required" });
  }

  const available = totalStock(product);
  if (amount > available) {
    return response.status(400).json({ message: `Only ${available} in stock` });
  }

  // FEFO: earliest expiry first, batches without an expiry date last
  const sorted = [...product.batches].sort((a, b) => {
    if (!a.expiry && !b.expiry) return 0;
    if (!a.expiry) return 1;
    if (!b.expiry) return -1;
    return new Date(a.expiry) - new Date(b.expiry);
  });

  let remaining = amount;
  product.batches = sorted
    .map((b) => {
      const take = Math.min(b.qty, remaining);
      remaining -= take;
      return { ...b, qty: b.qty - take };
    })
    .filter((b) => b.qty > 0);

  response.status(200).json(product);
};

module.exports = { stockIn, stockOut };
