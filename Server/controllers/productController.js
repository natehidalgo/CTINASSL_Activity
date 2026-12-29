const products = require("../data/products");

const getProducts = (request, response) => {
  response.status(200).json(products);
};

const getProductById = (request, response) => {
  const product = products.find((p) => p.id === Number(request.params.id));
  if (!product) {
    return response.status(404).json({ message: "Product not found" });
  }
  response.status(200).json(product);
};

const createProduct = (request, response) => {
  const { name, category, unitPrice, reorderLevel } = request.body || {};

  if (!name || !category || unitPrice === undefined || reorderLevel === undefined) {
    return response.status(400).json({
      message: "name, category, unitPrice and reorderLevel are required",
    });
  }

  const nextId = products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  const product = {
    id: nextId,
    name,
    category,
    unitPrice: Number(unitPrice),
    reorderLevel: Number(reorderLevel),
    batches: [],
  };

  products.push(product);
  response.status(201).json(product);
};

const updateProduct = (request, response) => {
  const product = products.find((p) => p.id === Number(request.params.id));
  if (!product) {
    return response.status(404).json({ message: "Product not found" });
  }

  const { name, category, unitPrice, reorderLevel } = request.body || {};
  if (name !== undefined) product.name = name;
  if (category !== undefined) product.category = category;
  if (unitPrice !== undefined) product.unitPrice = Number(unitPrice);
  if (reorderLevel !== undefined) product.reorderLevel = Number(reorderLevel);

  response.status(200).json(product);
};

const deleteProduct = (request, response) => {
  const index = products.findIndex((p) => p.id === Number(request.params.id));
  if (index === -1) {
    return response.status(404).json({ message: "Product not found" });
  }

  const [removed] = products.splice(index, 1);
  response.status(200).json({ message: "Product deleted", product: removed });
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
