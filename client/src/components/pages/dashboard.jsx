import { Link } from "react-router-dom";
import "../styles/dashboard.css";
import {
  lowStock,
  expiringSoon,
  recentMovements,
  topProducts,
  stockByCategory,
  totals,
} from "../../data/sampleData";

const peso = (n) => "\u20B1" + n.toLocaleString();

const daysLeft = (dateStr) =>
  Math.ceil((new Date(dateStr) - new Date()) / 86400000);

const expiryClass = (days) =>
  days <= 3 ? "badge danger" : days <= 7 ? "badge warn" : "badge ok";

const stockClass = (stock, level) =>
  stock <= level / 2 ? "badge danger" : "badge warn";

function Dashboard() {
  // FEFO: earliest expiry first
  const expiring = [...expiringSoon].sort(
    (a, b) => new Date(a.expiry) - new Date(b.expiry)
  );

  // Placeholder prescriptive logic: restock up to double the reorder level
  const suggestions = lowStock
    .map((p) => ({ ...p, suggestedQty: p.reorderLevel * 2 - p.stock }))
    .slice(0, 3);

  const maxSold = Math.max(...topProducts.map((p) => p.sold));
  const maxUnits = Math.max(...stockByCategory.map((c) => c.units));

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Overview of your store inventory</p>
        </div>
        <div className="quick-actions">
          <Link to="/inventory" className="btn primary">Add Product</Link>
          <Link to="/inventory" className="btn">Stock In / Out</Link>
          <Link to="/suppliers" className="btn">New Purchase Order</Link>
        </div>
      </div>

      <section className="cards">
        <div className="card">
          <span className="card-label">Total Products</span>
          <strong>{totals.totalProducts.toLocaleString()}</strong>
        </div>
        <div className="card">
          <span className="card-label">Inventory Value</span>
          <strong>{peso(totals.inventoryValue)}</strong>
        </div>
        <div className="card danger-card">
          <span className="card-label">Low Stock Items</span>
          <strong>{lowStock.length}</strong>
        </div>
        <div className="card warn-card">
          <span className="card-label">Expiring Soon</span>
          <strong>{expiringSoon.length}</strong>
        </div>
        <div className="card">
          <span className="card-label">Pending Orders</span>
          <strong>{totals.pendingOrders}</strong>
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <h2>Low Stock</h2>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Stock</th>
                <th>Reorder Level</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>
                    <span className={stockClass(p.stock, p.reorderLevel)}>
                      {p.stock}
                    </span>
                  </td>
                  <td>{p.reorderLevel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <h2>Expiring Soon (FEFO)</h2>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Batch</th>
                <th>Qty</th>
                <th>Expires</th>
              </tr>
            </thead>
            <tbody>
              {expiring.map((b) => {
                const days = daysLeft(b.expiry);
                return (
                  <tr key={b.id}>
                    <td>{b.product}</td>
                    <td>{b.batch}</td>
                    <td>{b.qty}</td>
                    <td>
                      <span className={expiryClass(days)}>
                        {days} day{days === 1 ? "" : "s"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h2>Suggested Reorders</h2>
            <Link to="/recommendations">View all</Link>
          </div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Supplier</th>
                <th>Order Qty</th>
              </tr>
            </thead>
            <tbody>
              {suggestions.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.supplier}</td>
                  <td><strong>{s.suggestedQty}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <h2>Recent Stock Movements</h2>
          <ul className="movements">
            {recentMovements.map((m) => (
              <li key={m.id}>
                <span className={m.type === "IN" ? "badge ok" : "badge warn"}>
                  {m.type}
                </span>
                <div>
                  <strong>{m.product}</strong> ({m.qty})
                  <div className="muted small">{m.by} - {m.time}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <h2>Top Selling Products</h2>
          {topProducts.map((p) => (
            <div className="bar-row" key={p.name}>
              <span className="bar-label">{p.name}</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: (p.sold / maxSold) * 100 + "%" }}
                />
              </div>
              <span className="bar-value">{p.sold}</span>
            </div>
          ))}
        </div>

        <div className="panel">
          <h2>Stock by Category</h2>
          {stockByCategory.map((c) => (
            <div className="bar-row" key={c.name}>
              <span className="bar-label">{c.name}</span>
              <div className="bar-track">
                <div
                  className="bar-fill alt"
                  style={{ width: (c.units / maxUnits) * 100 + "%" }}
                />
              </div>
              <span className="bar-value">{c.units.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
