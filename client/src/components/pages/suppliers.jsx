import { Fragment, useMemo, useState } from "react";
import "../styles/suppliers.css";
import {
  suppliers as initialSuppliers,
  purchaseOrders as initialOrders,
  inventoryProducts,
} from "../../data/sampleData";

const peso = (n) => "\u20B1" + Number(n).toLocaleString();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => new Date().toISOString().slice(0, 10);
const poTotal = (po) => po.lines.reduce((sum, l) => sum + l.qty * l.unitCost, 0);

const STATUS_CLASS = {
  Pending: "badge warn",
  Approved: "badge info",
  Delivered: "badge ok",
  Cancelled: "badge danger",
};

function Modal({ title, onClose, wide, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={"modal" + (wide ? " wide" : "")} onClick={(e) => e.stopPropagation()}>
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

function SupplierForm({ supplier, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: supplier ? supplier.name : "",
    contact: supplier ? supplier.contact : "",
    phone: supplier ? supplier.phone : "",
    email: supplier ? supplier.email : "",
    products: supplier ? supplier.products : "",
    active: supplier ? supplier.active : true,
  });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Supplier name
        <input value={form.name} onChange={set("name")} required />
      </label>
      <div className="form-row">
        <label>
          Contact person
          <input value={form.contact} onChange={set("contact")} required />
        </label>
        <label>
          Phone
          <input value={form.phone} onChange={set("phone")} required />
        </label>
      </div>
      <label>
        Email
        <input type="email" value={form.email} onChange={set("email")} required />
      </label>
      <label>
        Products supplied (comma separated)
        <input value={form.products} onChange={set("products")} />
      </label>
      <label>
        Status
        <select
          value={form.active ? "active" : "inactive"}
          onChange={(e) => setForm({ ...form, active: e.target.value === "active" })}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </label>
      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn primary">
          {supplier ? "Save changes" : "Add supplier"}
        </button>
      </div>
    </form>
  );
}

function OrderForm({ suppliers, onSave, onCancel }) {
  const activeSuppliers = suppliers.filter((s) => s.active);
  const first = inventoryProducts[0];

  const [supplierId, setSupplierId] = useState(
    activeSuppliers[0] ? String(activeSuppliers[0].id) : ""
  );
  const [lines, setLines] = useState([]);
  const [product, setProduct] = useState(first.name);
  const [qty, setQty] = useState("");
  const [unitCost, setUnitCost] = useState(String(Math.round(first.unitPrice * 0.7)));
  const [error, setError] = useState("");

  const pickProduct = (name) => {
    setProduct(name);
    const p = inventoryProducts.find((x) => x.name === name);
    if (p) setUnitCost(String(Math.round(p.unitPrice * 0.7)));
  };

  const addLine = () => {
    if (!(Number(qty) > 0) || unitCost === "" || Number(unitCost) < 0) {
      setError("Enter a quantity and a unit cost.");
      return;
    }
    setLines([...lines, { id: uid(), product, qty: Number(qty), unitCost: Number(unitCost) }]);
    setQty("");
    setError("");
  };

  const removeLine = (id) => setLines(lines.filter((l) => l.id !== id));

  const total = lines.reduce((sum, l) => sum + l.qty * l.unitCost, 0);

  const submit = (e) => {
    e.preventDefault();
    if (!supplierId) {
      setError("Choose a supplier.");
      return;
    }
    if (lines.length === 0) {
      setError("Add at least one product line.");
      return;
    }
    onSave({ supplierId, lines });
  };

  const enterToAdd = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addLine();
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Supplier
        <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
          {activeSuppliers.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>

      <p className="muted small">Add product lines</p>
      <div className="line-editor">
        <select value={product} onChange={(e) => pickProduct(e.target.value)}>
          {inventoryProducts.map((p) => (
            <option key={p.id}>{p.name}</option>
          ))}
        </select>
        <input
          type="number"
          min="1"
          placeholder="Qty"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          onKeyDown={enterToAdd}
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Unit cost"
          value={unitCost}
          onChange={(e) => setUnitCost(e.target.value)}
          onKeyDown={enterToAdd}
        />
        <button type="button" className="btn" onClick={addLine}>Add</button>
      </div>

      {lines.length > 0 && (
        <table className="batch-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Unit cost</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id}>
                <td>{l.product}</td>
                <td>{l.qty}</td>
                <td>{peso(l.unitCost)}</td>
                <td>{peso(l.qty * l.unitCost)}</td>
                <td>
                  <button type="button" className="icon-btn" onClick={() => removeLine(l.id)} aria-label="Remove line">
                    &times;
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="total-row">
        Total: <strong>{peso(total)}</strong>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn primary">Create order</button>
      </div>
    </form>
  );
}

function Suppliers() {
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("All");
  const [expandedId, setExpandedId] = useState(null);
  const [modal, setModal] = useState(null);

  const closeModal = () => setModal(null);

  const filteredSuppliers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.contact.toLowerCase().includes(q) ||
        s.products.toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const filteredOrders = orders.filter(
    (o) => orderStatus === "All" || o.status === orderStatus
  );

  const saveSupplier = (form) => {
    const data = {
      name: form.name.trim(),
      contact: form.contact.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      products: form.products.trim(),
      active: form.active,
    };
    if (modal.supplier) {
      setSuppliers((prev) =>
        prev.map((s) => (s.id === modal.supplier.id ? { ...s, ...data } : s))
      );
    } else {
      setSuppliers((prev) => [{ id: uid(), ...data }, ...prev]);
    }
    closeModal();
  };

  const deleteSupplier = (s) => {
    if (window.confirm(`Delete "${s.name}"?`)) {
      setSuppliers((prev) => prev.filter((x) => x.id !== s.id));
    }
  };

  const saveOrder = ({ supplierId, lines }) => {
    const supplier = suppliers.find((s) => String(s.id) === supplierId);
    const next =
      orders.reduce((max, o) => Math.max(max, parseInt(o.poNo.slice(3), 10) || 0), 0) + 1;
    const order = {
      id: uid(),
      poNo: "PO-" + String(next).padStart(4, "0"),
      supplierName: supplier.name,
      date: today(),
      status: "Pending",
      lines,
    };
    setOrders((prev) => [order, ...prev]);
    closeModal();
  };

  const setStatus = (order, status) => {
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
  };

  return (
    <div className="suppliers">
      <div className="page-header">
        <div>
          <h1>Suppliers</h1>
          <p className="muted">Manage suppliers and purchase orders</p>
        </div>
        <div className="quick-actions">
          <button className="btn" onClick={() => setModal({ type: "supplier" })}>
            + Add Supplier
          </button>
          <button className="btn primary" onClick={() => setModal({ type: "order" })}>
            + New Purchase Order
          </button>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search suppliers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>Supplier</th>
              <th>Contact</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Products</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSuppliers.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">No suppliers found.</td>
              </tr>
            )}
            {filteredSuppliers.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.name}</strong></td>
                <td>{s.contact}</td>
                <td>{s.phone}</td>
                <td>{s.email}</td>
                <td>{s.products}</td>
                <td>
                  <span className={s.active ? "badge ok" : "badge danger"}>
                    {s.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="actions">
                  <button className="btn small" onClick={() => setModal({ type: "supplier", supplier: s })}>
                    Edit
                  </button>
                  <button className="btn small danger" onClick={() => deleteSupplier(s)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-head">
        <h2>Purchase Orders</h2>
        <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)}>
          <option value="All">All statuses</option>
          <option>Pending</option>
          <option>Approved</option>
          <option>Delivered</option>
          <option>Cancelled</option>
        </select>
      </div>

      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>PO No.</th>
              <th>Supplier</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">No purchase orders found.</td>
              </tr>
            )}
            {filteredOrders.map((o) => {
              const open = expandedId === o.id;
              return (
                <Fragment key={o.id}>
                  <tr className="product-row" onClick={() => setExpandedId(open ? null : o.id)}>
                    <td>
                      <span className="chevron">{open ? "\u25BE" : "\u25B8"}</span>{" "}
                      <strong>{o.poNo}</strong>
                    </td>
                    <td>{o.supplierName}</td>
                    <td>{o.date}</td>
                    <td>{o.lines.length}</td>
                    <td>{peso(poTotal(o))}</td>
                    <td><span className={STATUS_CLASS[o.status]}>{o.status}</span></td>
                    <td className="actions" onClick={(e) => e.stopPropagation()}>
                      {o.status === "Pending" && (
                        <button className="btn small" onClick={() => setStatus(o, "Approved")}>
                          Approve
                        </button>
                      )}
                      {o.status === "Approved" && (
                        <button className="btn small" onClick={() => setStatus(o, "Delivered")}>
                          Mark Delivered
                        </button>
                      )}
                      {(o.status === "Pending" || o.status === "Approved") && (
                        <button className="btn small danger" onClick={() => setStatus(o, "Cancelled")}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                  {open && (
                    <tr className="batch-row">
                      <td colSpan={7}>
                        <strong>Order lines</strong>
                        <table className="batch-table">
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Qty</th>
                              <th>Unit cost</th>
                              <th>Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {o.lines.map((l) => (
                              <tr key={l.id}>
                                <td>{l.product}</td>
                                <td>{l.qty}</td>
                                <td>{peso(l.unitCost)}</td>
                                <td>{peso(l.qty * l.unitCost)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {modal && modal.type === "supplier" && (
        <Modal title={modal.supplier ? "Edit Supplier" : "Add Supplier"} onClose={closeModal}>
          <SupplierForm supplier={modal.supplier} onSave={saveSupplier} onCancel={closeModal} />
        </Modal>
      )}

      {modal && modal.type === "order" && (
        <Modal title="New Purchase Order" wide onClose={closeModal}>
          <OrderForm suppliers={suppliers} onSave={saveOrder} onCancel={closeModal} />
        </Modal>
      )}
    </div>
  );
}

export default Suppliers;