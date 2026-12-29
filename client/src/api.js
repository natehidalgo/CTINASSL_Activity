const API_URL = "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(API_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export const api = {
  getProducts: () => request("/products"),
  createProduct: (body) =>
    request("/products", { method: "POST", body: JSON.stringify(body) }),
  updateProduct: (id, body) =>
    request(`/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE" }),
  stockIn: (id, body) =>
    request(`/products/${id}/stock-in`, { method: "POST", body: JSON.stringify(body) }),
  stockOut: (id, body) =>
    request(`/products/${id}/stock-out`, { method: "POST", body: JSON.stringify(body) }),
};
