import { Fragment, useEffect, useMemo, useState } from "react";
import "../styles/inventory.css";
import { api } from "../../api";

const CATEGORIES = ["Grocery", "Dairy", "Canned Goods", "Beverages", "Personal Care"];

const peso = (n) => "\u20B1" + Number(n).toLocaleString();

const totalStock = (p) => p.batches.reduce((sum, b) => sum + b.qty, 0);

const getStatus = (p) => {
  const stock = totalStock(p);
  if (stock === 0) return "out";
  if (stock <= p.reorderLevel) return "low";
  return "in";
};

const STATUS_LABEL = { in: "In Stock", low: "Low Stock", out: "Out of Stock" };
const STATUS_CLASS = { in: "badge ok", low: "badge warn", out: "badge danger" };

const daysLeft = (dateStr) =>
  Math.ceil((new Date(dateStr) - new Date()) / 86400000);

const expiryClass = (days) =>
  days <= 3 ? "badge danger" : days <= 7 ? "badge warn" : "badge ok";

// FEFO: earliest expiry first, batches without expiry last
const sortFefo = (batches) =>
  [...batches].sort((a, b) => {
    if (!a.expiry && !b.expiry) return 0;
    if (!a.expiry) return 1;
    if (!b.expiry) return -1;
    return new Date(a.expiry) - new Date(b.expiry);
  });

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ProductForm({ product, onSave, onCancel }) {
  const editing = Boolean(product);
  const [form, setForm] = useState({
    name: product ? product.name : "",
    category: product ? product.category : CATEGORIES[0],
    unitPrice: product ? product.unitPrice : "",
    reorderLevel: product ? product.reorderLevel : "",
    qty: "",
    batchNo: "",
    expiry: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const message = await onSave(form);
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Product name
        <input value={form.name} onChange={set("name")} required />
      </label>
      <label>
        Category
        <select value={form.category} onChange={set("category")}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <div className="form-row">
        <label>
          Unit price
          <input type="number" min="0" step="0.01" value={form.unitPrice} onChange={set("unitPrice")} required />
        </label>
        <label>
          Reorder level
          <input type="number" min="0" value={form.reorderLevel} onChange={set("reorderLevel")} required />
        </label>
      </div>

      {!editing && (
        <>
          <p className="muted small">Optional: add the first batch</p>
          <div className="form-row">
            <label>
              Quantity
              <input type="number" min="0" value={form.qty} onChange={set("qty")} />
            </label>
            <label>
              Batch no.
              <input value={form.batchNo} onChange={set("batchNo")} />
            </label>
          </div>
          <label>
            Expiry date
            <input type="date" value={form.expiry} onChange={set("expiry")} />
          </label>
        </>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? "Saving..." : editing ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}

function StockForm({ product, mode, onSave, onCancel }) {
  const [qty, setQty] = useState("");
  const [batchNo, setBatchNo] = useState("");
  const [expiry, setExpiry] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const available = totalStock(product);

  const submit = async (e) => {
    e.preventDefault();
    const amount = Number(qty);
    if (mode === "out" && amount > available) {
      setError(`Only ${available} in stock.`);
      return;
    }
    setBusy(true);
    setError("");
    const message = await onSave({ qty: amount, batchNo: batchNo.trim(), expiry });
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <p className="muted">
        {product.name} - current stock: <strong>{available}</strong>
      </p>
      <label>
        Quantity
        <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} required />
      </label>

      {mode === "in" && (
        <>
          <label>
            Batch no.
            <input value={batchNo} onChange={(e) => setBatchNo(e.target.value)} required />
          </label>
          <label>
            Expiry date (optional)
            <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
          </label>
        </>
      )}

      {mode === "out" && (
        <p className="muted small">
          Stock is taken from the earliest-expiring batches first (FEFO).
        </p>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? "Saving..." : mode === "in" ? "Add stock" : "Remove stock"}
        </button>
      </div>
    </form>
  );
}

function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [expandedId, setExpandedId] = useState(null);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getProducts()
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
          setLoadError("");
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Could not load products. Is the server running on port 5000?");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((k) => k + 1);
  };

  const closeModal = () => setModal(null);

  const replaceProduct = (updated) =>
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        const matchSearch = p.name.toLowerCase().includes(search.trim().toLowerCase());
        const matchCategory = category === "All" || p.category === category;
        const matchStatus = status === "All" || getStatus(p) === status;
        return matchSearch && matchCategory && matchStatus;
      }),
    [products, search, category, status]
  );

  const saveProduct = async (form) => {
    const base = {
      name: form.name.trim(),
      category: form.category,
      unitPrice: Number(form.unitPrice),
      reorderLevel: Number(form.reorderLevel),
    };

    try {
      if (modal.product) {
        const updated = await api.updateProduct(modal.product.id, base);
        replaceProduct(updated);
      } else {
        const created = await api.createProduct(base);
        setProducts((prev) => [created, ...prev]);
        if (Number(form.qty) > 0) {
          const withStock = await api.stockIn(created.id, {
            batchNo: form.batchNo.trim() || "B-NEW",
            qty: Number(form.qty),
            expiry: form.expiry,
          });
          replaceProduct(withStock);
        }
      }
      closeModal();
      return null;
    } catch (err) {
      return err.message;
    }
  };

  const stockIn = async ({ qty, batchNo, expiry }) => {
    try {
      const updated = await api.stockIn(modal.product.id, { batchNo, qty, expiry });
      replaceProduct(updated);
      closeModal();
      return null;
    } catch (err) {
      return err.message;
    }
  };

  const stockOut = async ({ qty }) => {
    try {
      const updated = await api.stockOut(modal.product.id, { qty });
      replaceProduct(updated);
      closeModal();
      return null;
    } catch (err) {
      return err.message;
    }
  };

  const deleteProduct = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await api.deleteProduct(p.id);
      setProducts((prev) => prev.filter((x) => x.id !== p.id));
      setActionError("");
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <div className="inventory">
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p className="muted">Manage products and stock batches</p>
        </div>
        <button
          className="btn primary"
          disabled={loading || Boolean(loadError)}
          onClick={() => setModal({ type: "product" })}
        >
          + Add Product
        </button>
      </div>

      {actionError && (
        <div className="notice error">
          <span>{actionError}</span>
          <button onClick={() => setActionError("")} aria-label="Dismiss">
            &times;
          </button>
        </div>
      )}

      {loading && <p className="muted">Loading products...</p>}

      {!loading && loadError && (
        <div className="notice error">
          <span>{loadError}</span>
          <button className="btn small" onClick={retry}>Retry</button>
        </div>
      )}

      {!loading && !loadError && (
        <>
          <div className="toolbar">
            <input
              className="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="All">All statuses</option>
              <option value="in">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>

          <p className="muted small">
            Showing {filtered.length} of {products.length} products
          </p>

          <div className="panel">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Reorder Level</th>
                  <th>Unit Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty">No products match your filters.</td>
                  </tr>
                )}

                {filtered.map((p) => {
                  const open = expandedId === p.id;
                  const st = getStatus(p);
                  return (
                    <Fragment key={p.id}>
                      <tr
                        className="product-row"
                        onClick={() => setExpandedId(open ? null : p.id)}
                      >
                        <td>
                          <span className="chevron">{open ? "\u25BE" : "\u25B8"}</span>{" "}
                          <strong>{p.name}</strong>
                        </td>
                        <td>{p.category}</td>
                        <td>{totalStock(p)}</td>
                        <td>{p.reorderLevel}</td>
                        <td>{peso(p.unitPrice)}</td>
                        <td>
                          <span className={STATUS_CLASS[st]}>{STATUS_LABEL[st]}</span>
                        </td>
                        <td className="actions" onClick={(e) => e.stopPropagation()}>
                          <button className="btn small" onClick={() => setModal({ type: "in", product: p })}>
                            Stock In
                          </button>
                          <button
                            className="btn small"
                            disabled={totalStock(p) === 0}
                            onClick={() => setModal({ type: "out", product: p })}
                          >
                            Stock Out
                          </button>
                          <button className="btn small" onClick={() => setModal({ type: "product", product: p })}>
                            Edit
                          </button>
                          <button className="btn small danger" onClick={() => deleteProduct(p)}>
                            Delete
                          </button>
                        </td>
                      </tr>

                      {open && (
                        <tr className="batch-row">
                          <td colSpan={7}>
                            <strong>Batches (FEFO order)</strong>
                            {p.batches.length === 0 ? (
                              <p className="muted small">No stock on hand.</p>
                            ) : (
                              <table className="batch-table">
                                <thead>
                                  <tr>
                                    <th>Batch no.</th>
                                    <th>Quantity</th>
                                    <th>Expiry</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {sortFefo(p.batches).map((b) => {
                                    const days = b.expiry ? daysLeft(b.expiry) : null;
                                    return (
                                      <tr key={b.batchNo}>
                                        <td>{b.batchNo}</td>
                                        <td>{b.qty}</td>
                                        <td>
                                          {b.expiry ? (
                                            <>
                                              {b.expiry}{" "}
                                              <span className={expiryClass(days)}>
                                                {days} day{days === 1 ? "" : "s"}
                                              </span>
                                            </>
                                          ) : (
                                            <span className="muted">No expiry</span>
                                          )}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {modal && modal.type === "product" && (
        <Modal title={modal.product ? "Edit Product" : "Add Product"} onClose={closeModal}>
          <ProductForm product={modal.product} onSave={saveProduct} onCancel={closeModal} />
        </Modal>
      )}

      {modal && modal.type === "in" && (
        <Modal title="Stock In" onClose={closeModal}>
          <StockForm product={modal.product} mode="in" onSave={stockIn} onCancel={closeModal} />
        </Modal>
      )}

      {modal && modal.type === "out" && (
        <Modal title="Stock Out" onClose={closeModal}>
          <StockForm product={modal.product} mode="out" onSave={stockOut} onCancel={closeModal} />
        </Modal>
      )}
    </div>
  );
}

export default Inventory;